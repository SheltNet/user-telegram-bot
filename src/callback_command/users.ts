import {CallbackQuery, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {Api} from "../api/api";
import {bot} from "../index";
import {CallbackCommand} from "../base/callback-command";
import {Requirements} from "../base/requirements";
import {Requirement} from "../base/requirement";
import {CallbackMenu} from "./menu";
import {ignore} from "../util/utils";

export class Users extends CallbackCommand {

    text = "Users";
    data = "/users";
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(callback: CallbackQuery): Promise<void> {
        const chatId = callback.message.chat.id;
        const messageId = callback.message.message_id;

        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};

        try {
            const usersResponse = await Api.getUsers();

            await bot.editMessageText(JSON.stringify(usersResponse, null, 2),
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