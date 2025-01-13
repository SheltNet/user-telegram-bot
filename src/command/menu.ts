import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {getUserState} from "../utils";
import {State} from "../state";
import {bot} from "../index";
import {Environment} from "../environment";

export class Menu extends ChatCommand {
    regexp = /\/menu/;

    async execute(msg: Message | CallbackQuery): Promise<void> {
        const chatId = msg.from.id;
        const fromId = msg.from.id;

        const state = await getUserState(fromId);

        const inlineKeyboard: InlineKeyboardButton[][] = [];

        if (state.valueOf() == State.Done.valueOf()) {
            inlineKeyboard.push(
                [
                    {
                        text: "🔑 Ключ",
                        callback_data: "/key"
                    }
                ]
            );
        }

        if (state.valueOf() == State.PickServers.valueOf()) {
            inlineKeyboard.push(
                [
                    {
                        text: "♻️ Выбрать серверы",
                        callback_data: "/pickservers"
                    }
                ]
            );
        }

        // inlineKeyboard.push([{text: "О нас", callback_data: "/about"}]);

        if (state.valueOf() == State.Token.valueOf()) {
            inlineKeyboard.push(
                [{text: "Регистрация", callback_data: "/register"}]
            );
        }

        if (Environment.ADMIN_IDS.includes(fromId)) {
            inlineKeyboard.push(
                [{text: "______________________________", callback_data: "..."}],
                [{text: "New token", callback_data: "/newtoken"}],
                [{text: "New simple token", callback_data: "/newsimpletoken"}],
                [{text: "Users", callback_data: "/users"}, {text: "Chats", callback_data: "/chats"}],
            );
        }

        const replyMarkup: InlineKeyboardMarkup = {
            inline_keyboard: inlineKeyboard
        };

        if ("message" in msg) {
            if ("text" in msg.message) {
                await bot.editMessageText("Главное меню",
                    {
                        reply_markup: replyMarkup,
                        chat_id: chatId,
                        message_id: msg.message.message_id
                    }
                );
            } else {
                await bot.deleteMessage(chatId, msg.message.message_id);
                await bot.sendMessage(chatId, "Главное меню",
                    {reply_markup: replyMarkup}
                );
            }
        } else {
            await bot.sendMessage(chatId, "Главное меню",
                {reply_markup: replyMarkup}
            );
        }
    }
}