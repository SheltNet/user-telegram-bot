import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {bot} from "../index";
import {ignore} from "../util/utils";
import {Menu} from "./menu";
import {Api} from "../api/api";
import {Prices} from "./prices";

export class Payment extends CallbackCommand {

    text = "💰 Оплата";
    data = "/payment";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const messageId = query.message.message_id;
        const fromId = query.from.id;

        const user = await Api.getUserByTelegramId(fromId);

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };
        const replyMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [
                [new Prices().asButton()],
                [homeButton]
            ]
        };

        const paymentMessage = "Раздел оплаты.\nЗдесь вы можете произвести оплату и посмотреть историю платежей.";

        try {
            await bot.editMessageText(
                {
                    text: paymentMessage,
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: replyMarkup,
                    parse_mode: "Markdown",
                    link_preview_options: {
                        is_disabled: true
                    }
                }
            );
        } catch (e) {
            console.error(e);
            await bot.editMessageText(
                {
                    text: "Произошла ошибка.",
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}