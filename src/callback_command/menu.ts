import {CallbackQuery, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {bot} from "../index";
import {generateMenuMarkup, getUserState, ignore} from "../util/utils";

export class CallbackMenu extends CallbackCommand {

    text = "🏠 Главная";
    data = "/menu";

    async execute(callback: CallbackQuery): Promise<void> {
        const chatId = callback.message.chat.id;
        const fromId = callback.from.id;
        const state = await getUserState(fromId);
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};
        const replyMarkup = generateMenuMarkup(fromId, state);

        try {
            if ("text" in callback.message) {
                await bot.editMessageText("Главное меню",
                    {
                        reply_markup: replyMarkup,
                        chat_id: chatId,
                        message_id: callback.message.message_id
                    }
                ).catch(ignore);
            } else {
                await bot.deleteMessage(chatId, callback.message.message_id);
                await bot.sendMessage(chatId, "Главное меню", {reply_markup: replyMarkup});
            }
        } catch (e) {
            console.error(e);
            await bot.editMessageText("Произошла ошибка.",
                {
                    chat_id: chatId,
                    message_id: callback.message.message_id,
                    reply_markup: homeMarkup
                }).catch(ignore);
        }
    }
}