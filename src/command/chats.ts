import {ChatCommand, Requirement, Requirements} from "../model/chat-command";
import {CallbackQuery, Chat, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {Api} from "../api/api";
import {bot} from "../index";
import {SimpleChat} from "../model/models";

export class Chats extends ChatCommand {
    regexp = /\/chats/;
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg?: Message, callback?: CallbackQuery): Promise<void> {
        const chatId = msg ? msg.chat.id : callback.message.chat.id;
        const messageId = callback ? callback.message.message_id : null;

        const homeButton: InlineKeyboardButton = {text: "🏠 Главная", callback_data: "/menu"};
        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };

        try {
            const usersResponse = await Api.getUsers();
            const userTelegramIds = usersResponse.map(u => u.telegramId);

            const promises: Promise<Chat>[] = [];

            for (const id of userTelegramIds) {
                promises.push(bot.getChat(id));
            }

            const chats: Chat[] = [];
            for (const promise of promises) {
                try {
                    const loadedChat = await promise;
                    chats.push(loadedChat);
                } catch (e) {
                    console.error(e);
                }
            }

            const simpleChats: SimpleChat[] = [];
            for (const chat of chats) {
                simpleChats.push(
                    {
                        id: chat.id,
                        token: usersResponse.find(e => e.telegramId === chat.id).token,
                        firstName: chat.first_name,
                        lastName: chat.last_name,
                        userName: `${chat.username ? `@${chat.username}` : "null"}`
                    }
                );
            }
            if (callback) {
                await bot.editMessageText(JSON.stringify(simpleChats, null, 2),
                    {
                        chat_id: chatId,
                        message_id: messageId,
                        reply_markup: homeMarkup
                    });
            } else {
                await bot.sendMessage(chatId, JSON.stringify(simpleChats, null, 2));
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