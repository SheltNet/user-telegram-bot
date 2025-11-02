import "dotenv/config";
import {Environment} from "./common/environment";
import * as fs from "node:fs";
import {searchCallbackCommand, searchChatCommand} from "./util/utils";
import {ChatCommand} from "./base/chat-command";
import {Register} from "./callback_command/register";
import {Start} from "./command/start";
import {Profile} from "./callback_command/profile";
import {TextMenu} from "./command/menu";
import {CallbackCommand} from "./base/callback-command";
import {Refresh} from "./callback_command/refresh";
import {Menu} from "./callback_command/menu";
import {TextProfile} from "./command/profile";
import {WSManager} from "./common/ws-manager";
import {CallbackQuery, Message, TelegramBot} from "typescript-telegram-bot-api";
import {NotificationsSettings} from "./callback_command/notifications-settings";
import {ToggleNotificationDay} from "./callback_command/toggle-notification-day";
import {Settings, SettingsChange} from "./callback_command/settings";
import {Prices} from "./callback_command/prices";
import {TextPay} from "./command/pay";
import {Api} from "./api/api";
import {UserStatus} from "./model/user-status";
import {Invoice} from "./callback_command/invoice";
import {PaymentSuccessful} from "./command/payment-successful";
import {PaySupport} from "./command/pay-support";
import * as path from "node:path";
import {Information} from "./callback_command/information";

Environment.load();

export const bot = new TelegramBot({botToken: Environment.BOT_TOKEN, testEnvironment: Environment.TEST_ENVIRONMENT});
bot.startPolling().then(() => {
    console.log(`Bot started! testEnvironment: ${Environment.TEST_ENVIRONMENT}`);
});

export const monthToStars: [number, number][] = [
    // [1, 1],
    [1, 150],
    // [3, 450],
    // [6, 900],
    // [12, 1800]
];

export const callbackCommands: CallbackCommand[] = [
    new Register(),
    new Refresh(),
    new Menu(),
    new Profile(),
    new Prices(),
    new Invoice(),
    new NotificationsSettings(),
    new ToggleNotificationDay(),
    new Settings(),
    new SettingsChange(),
    new Information()
];
export const chatCommands: ChatCommand[] = [
    new Start(),
    new TextMenu(),
    new TextProfile(),
    new PaySupport(),
    new TextPay(),
];

// const dataFile = Environment.DATA_PATH;
const dataFile = "data";
console.log(`dataFile: ${dataFile}`);
if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(dataFile);
}

export const getMenuPhoto = () => readSilent(path.join(dataFile, "menu.webp"));
// export const getKeyHiddenPhoto = () => readSilent(path.join(dataFile, "key_hidden.webp"));
export const getInfoPhoto = () => readSilent(path.join(dataFile, "info.webp"));
export const getSettingsPhoto = () => readSilent(path.join(dataFile, "settings.webp"));
export const getNotificationsPhoto = () => readSilent(path.join(dataFile, "notifications.webp"));
export const getPaymentPhoto = () => readSilent(path.join(dataFile, "payment.webp"));

const readSilent = (path: string) => {
    try {
        return fs.readFileSync(path);
        // eslint-disable-next-line no-unused-vars,@typescript-eslint/no-unused-vars
    } catch (ignored) { /* empty */
    }
};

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

bot.on("pre_checkout_query", async (query) => {
    const fromId = query.from.id;

    try {
        const user = await Api.getUserByTelegramId(fromId);

        if (!user || [UserStatus.NOT_REGISTERED, UserStatus.DISABLED].includes(user.status)) {
            console.error(`User with id ${fromId} tried to invoice payment, but his status is ${user.status ?? "UNKNOWN"}`);

            let errorMessage: string;
            switch (user.status) {
                case UserStatus.NOT_REGISTERED:
                    errorMessage = "Пользователь не может осуществлять оплату.";
                    break;
                case UserStatus.DISABLED:
                    errorMessage = "Пользователь заблокирован и не может осуществлять оплату.";
                    break;
                default:
                    errorMessage = "";
                    break;
            }

            await bot.answerPreCheckoutQuery({pre_checkout_query_id: query.id, ok: false, error_message: errorMessage});
            return;
        }

        await bot.answerPreCheckoutQuery({pre_checkout_query_id: query.id, ok: true});
    } catch (e) {
        console.error(e);
    }
});

bot.on("message:successful_payment", async (msg) => {
    await new PaymentSuccessful(1).execute(msg);
});

bot.on("message:refunded_payment", async (msg) => {
    await bot.sendMessage({chat_id: msg.chat.id, text: "Возврат средств был осуществлён!"});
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
        callbackCommands.find(e => e instanceof Profile).checkForListeners(query);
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