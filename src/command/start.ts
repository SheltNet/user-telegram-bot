import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {checkToken, getUserState, setUserState} from "../util/utils";
import {UserState} from "../model/user-state";
import {UserModel} from "../model/responde-models";
import {Api} from "../api/api";
import {bot, commands} from "../index";
import {Menu} from "./menu";
import {Environment} from "../common/environment";
import {Key} from "./key";
import {TokenType} from "../model/token-type";
import {PickServers} from "./pick-servers";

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
        if (currentState.valueOf() >= UserState.Registered.valueOf()) {
            await bot.sendMessage(chatId, "Здравствуйте!");
            await commands.find(e => e instanceof Menu).execute(msg);
            return;
        }

        await bot.sendMessage(chatId, "Здравствуйте!");

        const textSplit = msg.text.split(" ");
        const token = textSplit.length == 1 ? null : textSplit[1];

        if (token) {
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
        } else {
            await bot.sendMessage(
                chatId,
                "Для регистрации отправьте мне свой токен доступа.",
                {reply_markup: homeMarkup}
            );
        }
    }
}