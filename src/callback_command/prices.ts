import {CallbackCommand} from "../base/callback-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {Api} from "../api/api";
import {Menu} from "./menu";
import {bot, getPaymentPhoto, monthToStars} from "../index";
import {formatMonthsFull, ignore} from "../util/utils";
import {UserStatus} from "../model/user-status";

export class Prices extends CallbackCommand {
    data = "/prices";
    text = "💸 Оплатить";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const messageId = query.message.message_id;
        const fromId = query.from.id;

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };

        try {
            const user = await Api.getUserByTelegramId(fromId);
            if (!user || [UserStatus.NOT_REGISTERED, UserStatus.DISABLED].includes(user.status)) {
                console.error(`User with id ${fromId} tried to invoice payment, but his status is ${user.status ?? "UNKNOWN"}`);
                return;
            }

            const buttons: InlineKeyboardButton[][] = [];
            monthToStars.forEach((price) => {
                buttons.push([{
                    text: `${formatMonthsFull(price[0])} - ${price[1]} ⭐`,
                    callback_data: `/invoice${price[1]}`
                }]);
            });

            buttons.push([homeButton]);

            const paymentPhoto = getPaymentPhoto();
            if (paymentPhoto && "caption" in query.message && "photo" in query.message) {
                await bot.editMessageMedia({
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: {inline_keyboard: buttons},
                    media: {
                        type: "photo",
                        media: paymentPhoto,
                        caption: "Выберите количество месяцев для оплаты.",
                        parse_mode: "Markdown"
                    }
                });
                return;
            }

            await bot.editMessageText({
                message_id: messageId,
                chat_id: chatId,
                text: "Выберите количество месяцев для оплаты.",
                reply_markup: {inline_keyboard: buttons},
                parse_mode: "Markdown",
            });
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
