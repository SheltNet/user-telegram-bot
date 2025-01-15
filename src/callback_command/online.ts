import {CallbackQuery, Chat, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {Api} from "../api/api";
import {Requirements} from "../base/requirements";
import {Requirement} from "../base/requirement";
import {CallbackCommand} from "../base/callback-command";
import {bot} from "../index";
import {SimpleChat} from "../model/models";
import {CallbackMenu} from "./menu";
import {Refresh} from "./refresh";
import {ignore} from "../util/utils";

export class Online extends CallbackCommand {

    text = "Online";
    data = "/online";
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(callback: CallbackQuery): Promise<void> {
        const chatId = callback.message.chat.id;
        const messageId = callback.message.message_id;
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};
        const replyMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [
                [new Refresh(null, this.data).asButton()],
                [new CallbackMenu().asButton()]
            ]
        };

        try {
            const onlineUsers = await Api.getOnlineUsers();
            if (onlineUsers.length == 0) {
                await bot.editMessageText("Никто не онлайн",
                    {
                        chat_id: chatId,
                        message_id: messageId,
                        reply_markup: replyMarkup
                    }).catch(ignore);
                return;
            }
            const userTelegramIds = onlineUsers.map(u => u.telegramId);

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
                        token: onlineUsers.find(e => e.telegramId === chat.id).token,
                        firstName: chat.first_name,
                        lastName: chat.last_name,
                        userName: `${chat.username ? `@${chat.username}` : "null"}`
                    }
                );
            }

            await bot.editMessageText(JSON.stringify(simpleChats, null, 2),
                {
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: replyMarkup
                }).catch(ignore);
        } catch (e) {
            console.error(e);
            await bot.editMessageText("Произошла ошибка",
                {
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}