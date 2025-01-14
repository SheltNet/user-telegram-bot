import {ChatCommand, Requirement, Requirements} from "../model/chat-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {Api} from "../api/api";
import {bot} from "../index";

export class Users extends ChatCommand {
    regexp = /\/users/;
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg?: Message, callback?: CallbackQuery): Promise<void> {
        const chatId = msg ? msg.chat.id : callback.message.chat.id;
        const messageId = msg ? msg.message_id : callback.message.message_id;

        const homeButton: InlineKeyboardButton = {text: "🏠 Главная", callback_data: "/menu"};
        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };

        try {
            const usersResponse = await Api.getUsers();
            if (callback) {
                await bot.editMessageText(JSON.stringify(usersResponse, null, 2),
                    {
                        chat_id: chatId,
                        message_id: messageId,
                        reply_markup: homeMarkup
                    });
            } else {
                await bot.sendMessage(chatId, JSON.stringify(usersResponse, null, 2));
            }
        } catch (e) {
            if (callback) {
                await bot.editMessageText("Произошла ошибка",
                    {
                        chat_id: chatId,
                        message_id: messageId,
                        reply_markup: homeMarkup
                    }
                );
            } else {
                await bot.sendMessage(chatId, "Произошла ошибка", {reply_markup: homeMarkup});
            }
        }
    }
}