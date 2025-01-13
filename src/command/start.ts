import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {checkToken, getUserState, setUserState} from "../utils";
import {State} from "../state";
import {UserModel} from "../model/responde-models";
import {Api} from "../api/api";
import {bot, commands} from "../index";
import {Menu} from "./menu";
import {Environment} from "../environment";
import {Key} from "./key";

export class Start extends ChatCommand {
    regexp = /\/start/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const homeButton: InlineKeyboardButton = {text: "🏠 Главная", callback_data: "/menu"};
        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };

        const currentState = await getUserState(fromId);
        if (currentState.valueOf() >= State.Registered.valueOf()) {
            await bot.sendMessage(chatId, "Здравствуйте!");
            await commands.find(e => e instanceof Menu).execute(msg);
            return;
        }

        await bot.sendMessage(chatId, "Здравствуйте!");

        const textSplit = msg.text.split(" ");
        const token = textSplit.length == 1 ? null : textSplit[1];
        const isSimple = token ? token.includes("4") : false;

        if (token) {
            const tokenIsValid = await checkToken(fromId, token);
            if (tokenIsValid) {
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

                if (isSimple) {
                    const sub = await Api.addInbound(Environment.POPULAR_SERVER_ID, token);
                    const subId = await Api.createSubscription(token, sub);
                    await setUserState(fromId, State.Done);
                    await commands.find(e => e instanceof Key).execute(msg);
                } else {
                    await commands.find(e => e instanceof Menu).execute(msg);
                }
            } else {
                await bot.sendMessage(chatId, "Неправильный токен.", {reply_markup: homeMarkup});
            }
        } else {
            await bot.sendMessage(
                chatId,
                "Для регистрации отправьте мне свой токен доступа.",
                {reply_markup: homeMarkup}
            );
        }
    }
}