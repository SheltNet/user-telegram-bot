import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "typescript-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {Menu} from "../callback_command/menu";
import {bot, callbackCommands} from "../index";
import {buildSimpleQuery, ignore} from "../util/utils";
import {PickServers} from "../callback_command/pick-servers";
import {Cancel} from "../callback_command/cancel";

export class TextPickServers extends ChatCommand {
    regexp = /\/pickservers/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;

        const menu = new Menu();
        const cancelButton: InlineKeyboardButton = Cancel.withData(menu.data);
        const cancelMarkup: InlineKeyboardMarkup = {inline_keyboard: [[cancelButton]]};
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[menu.asButton()]]};

        try {
            const waitMessage = await bot.sendMessage({
                chat_id: chatId,
                text: "Секунду...",
                reply_markup: cancelMarkup
            });
            await callbackCommands.find(e => e instanceof PickServers).execute(buildSimpleQuery(waitMessage));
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