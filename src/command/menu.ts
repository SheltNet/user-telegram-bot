import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {getUserState} from "../utils";
import {State} from "../state";
import {bot} from "../index";

export class Menu extends ChatCommand {
    regexp = /\/menu/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const state = await getUserState(fromId);

        const inlineKeyboard: InlineKeyboardButton[][] = [];

        if (state.valueOf() > State.Token.valueOf()) {
            inlineKeyboard.push(
                [{
                    text: "Подписка",
                    callback_data: "/sub"
                }, {
                    text: "Конфиги",
                    callback_data: "/config"
                }]
            );
        }

        inlineKeyboard.push([{text: "О нас", callback_data: "/about"}]);

        if (state.valueOf() == State.Token.valueOf()) {
            inlineKeyboard.push(
                [{text: "Регистрация", callback_data: "/register"}]
            );
        }

        const replyMarkup: InlineKeyboardMarkup = {
            inline_keyboard: inlineKeyboard
        };

        await bot.sendMessage(chatId, "Главное меню",
            {reply_markup: replyMarkup}
        );
    }
}