import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {getUserState} from "../util/utils";
import {UserState} from "../model/user-state";
import {bot} from "../index";
import {Environment} from "../common/environment";

export class Menu extends ChatCommand {
    regexp = /\/menu/;

    async execute(msg?: Message, callback?: CallbackQuery): Promise<void> {
        const chatId = msg ? msg.chat.id : callback.message.chat.id;
        const fromId = msg ? msg.from.id : callback.from.id;

        const state = await getUserState(fromId);

        const inlineKeyboard: InlineKeyboardButton[][] = [];

        if (state.valueOf() == UserState.Done.valueOf()) {
            inlineKeyboard.push(
                [
                    {
                        text: "🔑 Ключ",
                        callback_data: "/key"
                    }
                ]
            );
        }

        if (state.valueOf() == UserState.PickServers.valueOf()) {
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

        if (state.valueOf() == UserState.Token.valueOf()) {
            inlineKeyboard.push(
                [{text: "Регистрация", callback_data: "/register"}]
            );
        }

        inlineKeyboard.push([{text: "🔁 Обновить", callback_data: "/menu"}]);

        if (Environment.ADMIN_IDS.includes(fromId)) {
            inlineKeyboard.push(
                [{text: "______________________________", callback_data: "..."}],
                [{text: "New token", callback_data: "/newtoken"}],
                [{text: "New advanced token", callback_data: "/newadvancedtoken"}],
                [{text: "Users", callback_data: "/users"}, {text: "Chats", callback_data: "/chats"}],
            );
        }

        const replyMarkup: InlineKeyboardMarkup = {
            inline_keyboard: inlineKeyboard
        };

        try {
            if (callback) {
                if ("text" in callback.message) {
                    await bot.editMessageText("Главное меню",
                        {
                            reply_markup: replyMarkup,
                            chat_id: chatId,
                            message_id: callback.message.message_id
                        }
                    );
                } else {
                    await bot.deleteMessage(chatId, callback.message.message_id);
                    await bot.sendMessage(chatId, "Главное меню",
                        {reply_markup: replyMarkup}
                    );
                }
            } else {
                await bot.sendMessage(chatId, "Главное меню",
                    {reply_markup: replyMarkup}
                );
            }
        } catch (e) {
            console.error(e);
        }
    }
}