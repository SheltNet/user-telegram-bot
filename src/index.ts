import "dotenv/config";
import {Environment} from "./common/environment";
import * as fs from "node:fs";
import {searchCallbackCommand, searchChatCommand} from "./util/utils";
import {ChatCommand} from "./base/chat-command";
import {Register} from "./callback_command/register";
import {Start} from "./command/start";
import {Key} from "./callback_command/key";
import {TextMenu} from "./command/menu";
import {CallbackCommand} from "./base/callback-command";
import {Refresh} from "./callback_command/refresh";
import {Menu} from "./callback_command/menu";
import {TextKey} from "./command/key";
import {Payment} from "./callback_command/payment";
import {Info} from "./callback_command/info";
import {WSManager} from "./common/ws-manager";
import {CallbackQuery, Message, TelegramBot} from "typescript-telegram-bot-api";
import {NotificationsSettings} from "./callback_command/notifications-settings";
import {KeyShow} from "./callback_command/key-show";
import {ToggleNotificationDay} from "./callback_command/toggle-notification-day";
import {Settings, SettingsChange} from "./callback_command/settings";

Environment.load();

export const bot = new TelegramBot({botToken: Environment.BOT_TOKEN});
bot.startPolling().then(() => {
    console.log("Bot started!");
});

export const callbackCommands: CallbackCommand[] = [
    new Register(),
    new Refresh(),
    new Menu(),
    new Key(),
    new Payment(),
    new Info(),
    new NotificationsSettings(),
    new ToggleNotificationDay(),
    new KeyShow(),
    new Settings(),
    new SettingsChange()
];
export const chatCommands: ChatCommand[] = [
    new Start(),
    new TextMenu(),
    new TextKey(),
];

const dataFile = Environment.DATA_PATH;
if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(dataFile);
}

const wsManager = WSManager.get();
wsManager.init();

bot.on("message", async (msg) => {
    if (Environment.LOG_NEW_MESSAGES) {
        console.log(msg);
    }
});

bot.on("edited_message", async (msg) => {
    console.log(`EDITED MESSAGE: \n${msg}`);
});

bot.on("callback_query", async (query) => {
    if (Environment.LOG_NEW_MESSAGES) {
        console.log(query);
    }

    await findAndExecuteCallbackCommand(query);
});

bot.on("message:text", async (msg) => {
    if (await findAndExecuteChatCommand(msg)) {
        return;
    }
});

async function findAndExecuteChatCommand(msg: Message, text?: string): Promise<boolean> {
    const fromId = msg.from.id;
    const cmdText = text ?? (msg as Message).text;

    const command = searchChatCommand(chatCommands, cmdText);
    if (!command) return false;

    const requirements = command.requirements;
    if (requirements) {
        if (requirements.isRequiresBotAdmin() && !Environment.ADMIN_IDS.includes(fromId)) {
            console.log(`${command.regexp}: adminId is bad: ${fromId}`);
            return;
        }
    }

    await command.execute(msg, command.regexp.exec(cmdText));
    return true;
}

async function findAndExecuteCallbackCommand(query: CallbackQuery): Promise<void> {
    const fromId = query.from.id;
    const data = query.data;

    const command = searchCallbackCommand(callbackCommands, data);
    if (!command) return;

    if (command instanceof Menu) {
        callbackCommands.find(e => e instanceof Key).checkForListeners(query);
    }

    const requirements = command.requirements;
    if (requirements) {
        if (requirements.isRequiresBotAdmin() && !Environment.ADMIN_IDS.includes(fromId)) {
            console.log(`${command.data}: adminId is bad: ${fromId}`);
            return;
        }
    }

    await command.execute(query);
    await command.answerCallbackQuery(query);
    await command.afterExecute(query);
}