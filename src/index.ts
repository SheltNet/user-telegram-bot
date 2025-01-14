import TelegramBot, {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import "dotenv/config";
import {UserState} from "./model/user-state";
import {Environment} from "./common/environment";
import * as fs from "node:fs";
import {UserModel} from "./model/responde-models";
import {checkToken, getUserState, searchCommand, setUserState} from "./util/utils";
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
import {PickServers, servers} from "./command/pick-servers";
import {TokenType} from "./model/token-type";

Environment.load();

export const bot = new TelegramBot(Environment.BOT_TOKEN, {polling: true});
export const commands: ChatCommand[] = [
    new Start(),
    new Register(),
    new Key(),
    new Config(),
    new Menu(),
    new About(),
    new PickServers(),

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

    const promises = [
        bot.answerCallbackQuery(query.id, {}).catch(console.error)
    ];

    if (query.data === "/pickservers") {
        promises.splice(0, promises.length);
        promises.push(
            bot.answerCallbackQuery(
                query.id,
                {
                    callback_query_id: query.id,
                    cache_time: 0
                }
            ).catch(console.error)
        );
        promises.push(commands.find(e => e instanceof PickServers).execute(null, query));
    } else if (query.data === "/refreshservers") {
        const newServers = servers.map(e =>
            ({...e, picked: false})
        );
        servers.splice(0, servers.length);
        servers.push(...newServers);
        promises.push(commands.find(e => e instanceof PickServers).execute(null, query));
    } else if (query.data.startsWith("/toggle_server_")) {
        const server = query.data.split("/toggle_server_")[1];
        const pickedServersLength = servers.filter(e => e.picked).length;
        if (pickedServersLength >= 2 && !servers.filter(e => e.name === server)[0].picked) {
            promises.splice(0, promises.length);
            promises.push(
                bot.answerCallbackQuery(
                    query.id,
                    {
                        show_alert: true,
                        text: "Вы выбрали максимальное количество серверов!",
                        callback_query_id: query.id,
                        cache_time: 0
                    }
                ).catch(console.error)
            );
        } else {
            const newServers = servers.map(e =>
                ({...e, picked: e.name === server ? !e.picked : e.picked})
            );
            servers.splice(0, servers.length);
            servers.push(...newServers);
            promises.push(commands.find(e => e instanceof PickServers).execute(null, query));
        }
    } else if (query.data === "/newadvancedtoken") {
        const command = commands.find(e => e instanceof NewToken);
        promises.push(command.execute(null, query, /\/newtoken (.+)/.exec("/newtoken 1")));
    } else {
        promises.push(findAndExecuteCommand(null, query, query.data));
    }

    await Promise.all(promises);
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
        case UserState.Token:
            const tokenInfo = await checkToken(fromId, token);
            if (!tokenInfo) {
                await bot.sendMessage(chatId, "Неправильный токен.", {reply_markup: homeMarkup});
                return;
            }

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

            await setUserState(fromId, UserState.Registered);
            const message = await bot.sendMessage(chatId, "Вы успешно зарегистрированы!");

            if (tokenInfo.type == TokenType.Simple.valueOf()) {
                const sub = await Api.addInbound(Environment.POPULAR_SERVER_ID, token);
                await Api.createSubscription(token, sub);
                await setUserState(fromId, UserState.Done);
                await commands.find(e => e instanceof Key).execute(msg);
            } else if (tokenInfo.type == TokenType.Advanced.valueOf()) {
                await setUserState(fromId, UserState.PickServers);
                await commands.find(e => e instanceof PickServers).execute(message);
            }
            break;
        case UserState.Registered:
            await bot.sendMessage(chatId, "Неизвестная команда.", {reply_markup: homeMarkup});
            break;
        case UserState.PickServers:
            await bot.sendMessage(chatId, "Неизвестная команда.", {reply_markup: homeMarkup});
            break;
        case UserState.ConfirmPick:
            await bot.sendMessage(chatId, "Неизвестная команда.", {reply_markup: homeMarkup});
            break;
        case UserState.Done:
            await bot.sendMessage(chatId, "Неизвестная команда.", {reply_markup: homeMarkup});
            break;
    }
});

async function findAndExecuteCommand(msg?: Message, callback?: CallbackQuery, text?: string): Promise<boolean> {
    const fromId = msg ? msg.from.id : callback.from.id;
    const cmdText = text ?? (msg as Message).text;

    const command = searchCommand(commands, cmdText);
    if (command) {
        const requirements = command.requirements;

        if (requirements.isRequiresBotAdmin() && !Environment.ADMIN_IDS.includes(fromId)) {
            console.log(`${command.regexp}: adminId is bad: ${fromId}`);
            return;
        }

        await command.execute(msg, callback, command.regexp.exec(cmdText));
        return true;
    }

    return false;
}