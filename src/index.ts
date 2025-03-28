import "dotenv/config";
import {UserState} from "./model/user-state";
import {Environment} from "./common/environment";
import * as fs from "node:fs";
import {checkToken, getUserState, ignore, searchCallbackCommand, searchChatCommand, setUserState} from "./util/utils";
import {ChatCommand} from "./base/chat-command";
import {Api} from "./api/api";
import {Register} from "./callback_command/register";
import {Start} from "./command/start";
import {Key} from "./callback_command/key";
import {TextMenu} from "./command/menu";
import {About} from "./callback_command/about";
import {PickServers} from "./callback_command/pick-servers";
import {TokenType} from "./model/token-type";
import {CallbackCommand} from "./base/callback-command";
import {Refresh} from "./callback_command/refresh";
import {ToggleServer} from "./callback_command/toggle-server";
import {Menu} from "./callback_command/menu";
import {RefreshServers} from "./callback_command/refresh-servers";
import {TextKey} from "./command/key";
import {TextPickServers} from "./command/pick-servers";
import {Payment} from "./callback_command/payment";
import {DonePickingServers} from "./callback_command/done-picking-servers";
import {Info} from "./callback_command/info";
import {WSManager} from "./common/ws-manager";
import {CallbackQuery, InlineKeyboardMarkup, Message, TelegramBot} from "typescript-telegram-bot-api";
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
    new About(),
    new PickServers(),
    new ToggleServer(),
    new RefreshServers(),
    new DonePickingServers(),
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
    new TextPickServers()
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

bot.on("callback_query", async (query) => {
    if (Environment.LOG_NEW_MESSAGES) {
        console.log(query);
    }

    await findAndExecuteCallbackCommand(query);
});

bot.on("message:text", async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;
    const text = msg.text;

    if (await findAndExecuteChatCommand(msg)) {
        return;
    }

    const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new Menu().asButton()]]};

    const token = text.trim();

    try {
        const currentState = await getUserState(fromId);

        switch (currentState) {
            case UserState.Token:
                const tokenInfo = await checkToken(fromId, token);
                if (!tokenInfo) {
                    await bot.sendMessage({chat_id: chatId, text: "Неправильный токен.", reply_markup: homeMarkup});
                    return;
                }

                const user = await Api.getUser(fromId);
                if (!user) {
                    if (!await Api.addUser(fromId, token)) {
                        await bot.sendMessage({chat_id: chatId, text: "Произошла ошибка.", reply_markup: homeMarkup});
                        return;
                    }
                }

                await setUserState(fromId, UserState.Registered);
                const message = await bot.sendMessage({chat_id: chatId, text: "Вы успешно зарегистрированы!"});

                if (tokenInfo.type == TokenType.Simple.valueOf()) {
                    const sub = await Api.addInbound(Environment.POPULAR_SERVER_ID, token);
                    await Api.createSubscription(token, sub);
                    await setUserState(fromId, UserState.Done);
                    await chatCommands.find(e => e instanceof TextKey).execute(msg);
                } else if (tokenInfo.type == TokenType.Advanced.valueOf()) {
                    await setUserState(fromId, UserState.PickServers);
                    await chatCommands.find(e => e instanceof TextPickServers).execute(message);
                }
                break;
            case UserState.Registered:
                break;
            case UserState.PickServers:
                break;
            case UserState.ConfirmPick:
                break;
            case UserState.Done:
                break;
        }
    } catch (e) {
        console.error(e);
        await bot.sendMessage({chat_id: chatId, text: "Произошла ошибка."}).catch(ignore);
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