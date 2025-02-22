import {CallbackQuery, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {bot} from "../index";
import {generateMenuMarkup, ignore} from "../util/utils";

export class Menu extends CallbackCommand {

    text = "🏠 Главная";
    data = "/menu";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new Menu().asButton()]]};
        const replyMarkup = await generateMenuMarkup(fromId);

        try {
            if ("text" in query.message) {
                await bot.editMessageText(
                    {
                        text: "Главное меню.",
                        reply_markup: replyMarkup,
                        chat_id: chatId,
                        message_id: query.message.message_id
                    }
                ).catch(ignore);
            } else {
                await bot.deleteMessage({chat_id: chatId, message_id: query.message.message_id}).catch(ignore);
                await bot.sendMessage({chat_id: chatId, text: "Главное меню", reply_markup: replyMarkup});
            }
        } catch (e) {
            console.error(e);
            await bot.editMessageText(
                {
                    text: "Произошла ошибка.",
                    chat_id: chatId,
                    message_id: query.message.message_id,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}