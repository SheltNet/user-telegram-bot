import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {Menu} from "../callback_command/menu";
import {bot, callbackCommands} from "../index";
import {buildSimpleQuery, ignore} from "../util/utils";
import {PickServers} from "../callback_command/pick-servers";

export class TextPickServers extends ChatCommand {
    regexp = /\/pickservers/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const cancelButton: InlineKeyboardButton = {text: "❌ Отменить", callback_data: new Menu().data};
        const cancelMarkup: InlineKeyboardMarkup = {inline_keyboard: [[cancelButton]]};
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new Menu().asButton()]]};

        try {
            const waitMessage = await bot.sendMessage(chatId, "Секунду...", {reply_markup: cancelMarkup});
            await callbackCommands.find(e => e instanceof PickServers).execute(buildSimpleQuery(waitMessage));
        } catch (e) {
            console.error(e);
            await bot.sendMessage(chatId, "Произошла ошибка.", {reply_markup: homeMarkup}).catch(ignore);
        }
    }
}