import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "typescript-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {Menu} from "../callback_command/menu";
import {buildSimpleQuery, ignore} from "../util/utils";
import {bot, callbackCommands} from "../index";
import {Profile} from "../callback_command/profile";
import {Cancel} from "../callback_command/cancel";
import {Api} from "../api/api";
import {UserStatus} from "../model/user-status";

export class TextProfile extends ChatCommand {
    regexp = /\/profile/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const menu = new Menu();
        const cancelButton: InlineKeyboardButton = Cancel.withData(menu.data).asButton();
        const cancelMarkup: InlineKeyboardMarkup = {inline_keyboard: [[cancelButton]]};
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[menu.asButton()]]};

        try {
            const user = await Api.getUserByTelegramId(fromId);
            if (!user || user.status != UserStatus.ACTIVE) {
                console.error(`User with id ${fromId} tried to get key, but his status is ${user.status ?? "UNKNOWN"}`);
                return;
            }

            const waitMessage = await bot.sendMessage({
                    chat_id: chatId,
                    text: "Секунду...",
                    reply_markup: cancelMarkup
                }
            );
            await callbackCommands.find(e => e instanceof Profile).execute(buildSimpleQuery(waitMessage, null, null, msg.from));
        } catch (e) {
            console.error(e);
            await bot.sendMessage({
                    chat_id: chatId,
                    text: "Произошла ошибка.",
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}