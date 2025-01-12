import TelegramBot, {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import "dotenv/config";
import {State} from "./state";
import {Environment} from "./environment";
import * as fs from "node:fs";
import {UserModel} from "./model/responde-models";
import {checkToken, getUserState, searchCommand, setUserState} from "./utils";
import {ChatCommand} from "./model/chat-command";
import {Eval} from "./command/eval";
import {Api} from "./api/api";
import {Register} from "./command/register";
import {Start} from "./command/start";
import {Key} from "./command/key";
import {Config} from "./command/config";
import {Menu} from "./command/menu";
import {Users} from "./command/users";
import {Chats} from "./command/chats";
import {NewToken} from "./command/new-token";
import {About} from "./command/about";

Environment.load();

export const bot = new TelegramBot(Environment.BOT_TOKEN, {polling: true});
export const commands: ChatCommand[] = [
    new Start(),
    new Register(),
    new Key(),
    new Config(),
    new Menu(),
    new About(),

    new Users(),
    new Chats(),
    new NewToken(),
    new Eval(),
];

const dataFile = Environment.DATA_PATH;
if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(dataFile);
}

bot.on("message", async (msg) => {
    if (Environment.LOG_NEW_MESSAGES) {
        console.log(msg);
    }
});

bot.on("callback_query", async (query) => {
    console.log(query);

    await Promise.all([
        bot.answerCallbackQuery(query.id, {}).catch(console.error),
        findAndExecuteCommand(query, query.data)
    ]);
});

bot.on("text", async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;
    const text = msg.text;

    if (await findAndExecuteCommand(msg)) {
        return;
    }

    const homeButton: InlineKeyboardButton = {text: "🏠 Главная", callback_data: "/menu"};
    const homeMarkup: InlineKeyboardMarkup = {
        inline_keyboard: [[homeButton]]
    };

    const token = text.trim();

    const currentState = await getUserState(fromId);
    switch (currentState) {
        case State.Token:
            if (await checkToken(fromId, token)) {
                let user: UserModel;

                try {
                    user = await Api.getUser(fromId);
                } catch (e) {
                    await bot.sendMessage(chatId, "Произошла ошибка.", {reply_markup: homeMarkup});
                    return;
                }

                if (!user) {
                    if (!await Api.addUser(fromId, token)) {
                        await bot.sendMessage(chatId, "Произошла ошибка.", {reply_markup: homeMarkup});
                        return;
                    }
                }

                await setUserState(fromId, State.Registered);
                await bot.sendMessage(chatId, "Вы успешно зарегистрированы!");
                await commands.find(e => e instanceof Menu).execute(msg);
            } else {
                await bot.sendMessage(chatId, "Неправильный токен.", {reply_markup: homeMarkup});
            }
            break;
        case State.Registered:
            // TODO: show pick servers message
            await bot.sendMessage(chatId, "Неизвестная команда.", {reply_markup: homeMarkup});
            break;
        case State.Done:
            await bot.sendMessage(chatId, "Неизвестная команда.", {reply_markup: homeMarkup});
            break;

    }
});

async function findAndExecuteCommand(msg: Message | CallbackQuery, text?: string): Promise<boolean> {
    const fromId = msg.from.id;
    const cmdText = text ?? (msg as Message).text;

    const command = searchCommand(commands, cmdText);
    if (command) {
        const requirements = command.requirements;

        if (requirements.isRequiresBotAdmin() && !Environment.ADMIN_IDS.includes(fromId)) {
            console.log(`${command.regexp}: adminId is bad: ${fromId}`);
            return;
        }

        await command.execute(msg, command.regexp.exec(cmdText));
        return true;
    }

    return false;
}