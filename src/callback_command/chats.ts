import {CallbackQuery, Chat, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {Api} from "../api/api";
import {bot} from "../index";
import {SimpleChat} from "../model/models";
import {CallbackCommand} from "../base/callback-command";
import {Requirements} from "../base/requirements";
import {Requirement} from "../base/requirement";
import {CallbackMenu} from "./menu";
import {ignore} from "../util/utils";

export class Chats extends CallbackCommand {

    text = "Chats";
    data = "/chats";
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(callback: CallbackQuery): Promise<void> {
        const chatId = callback.message.chat.id;
        const messageId = callback.message.message_id;
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};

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
                    await promise.then(r => chats.push(r)).catch(ignore);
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

            await bot.editMessageText(JSON.stringify(simpleChats, null, 2),
                {
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                });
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