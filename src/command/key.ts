import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {Menu} from "../callback_command/menu";
import {buildSimpleQuery} from "../util/utils";
import {bot, callbackCommands} from "../index";
import {Key} from "../callback_command/key";

export class TextKey extends ChatCommand {
    regexp = /\/key/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const cancelButton: InlineKeyboardButton = {text: "❌ Отменить", callback_data: new Menu().data};
        const cancelMarkup: InlineKeyboardMarkup = {inline_keyboard: [[cancelButton]]};
        const waitMessage = await bot.sendMessage(chatId, "Секунду...", {reply_markup: cancelMarkup});
        await callbackCommands.find(e => e instanceof Key).execute(buildSimpleQuery(waitMessage, null, null, msg.from));
    }
}