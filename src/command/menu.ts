import {InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {generateMenuMarkup, getUserState, ignore} from "../util/utils";
import {bot} from "../index";
import {CallbackMenu} from "../callback_command/menu";

export class Menu extends ChatCommand {
    regexp = /\/menu/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;
        const state = await getUserState(fromId);
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};
        const replyMarkup = generateMenuMarkup(fromId, state);

        try {
            await bot.sendMessage(chatId, "Главное меню", {reply_markup: replyMarkup});
        } catch (e) {
            console.error(e);
            await bot.sendMessage(chatId, "Произошла ошибка.", {reply_markup: homeMarkup}).catch(ignore);
        }
    }
}