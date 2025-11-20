import {CallbackCommand} from "../base/callback-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {Api} from "../api/api";
import {Menu} from "./menu";
import {bot} from "../index";
import {formatMonthsFull, ignore} from "../util/utils";
import {UserStatus} from "../model/user-status";
import {Environment} from "../common/environment";

export class Prices extends CallbackCommand {
    data = "/prices";
    text = "💸 Оплата";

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
            Environment.MONTHS_TO_STARS.forEach((ms) => {
                buttons.push([{
                    text: `${formatMonthsFull(ms.months)} - ${ms.stars} ⭐`,
                    callback_data: `/invoice${ms.stars}`
                }]);
            });

            buttons.push([homeButton]);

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
