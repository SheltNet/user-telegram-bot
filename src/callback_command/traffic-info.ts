import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {Menu} from "./menu";
import {bot, getInfoPhoto} from "../index";
import {diffCalendarDays, formatDays, getExpireTimeFull, humanReadable, ignore} from "../util/utils";
import {Api} from "../api/api";
import {Refresh} from "./refresh";

export class TrafficInfo extends CallbackCommand {

    text = "📊 Трафик";
    data = "/traffic";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};
        const fullMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton, Refresh.withData(this.data).asButton()]]};

        try {
            const user = await Api.getUserByTelegramId(fromId);

            const expireTimeText = user.expiredAt ? `${getExpireTimeFull(user.expiredAt)}` : null;
            const daysLeft = user.expiredAt ?
                diffCalendarDays(
                    new Date(),
                    user.expiredAt,
                    {
                        inclusive: true,
                        useStartOfDay: false
                    }
                ) : null;

            const down = humanReadable(user.download);
            const up = humanReadable(user.upload);
            const total = humanReadable(user.download + user.upload);

            const message = "Информация:\n\n" +
                `${expireTimeText ? `🕛 Ваша подписка будет действовать ещё *${daysLeft}* ${formatDays(daysLeft)} до *${expireTimeText}*\n\n\n` : ""}` +
                `⏬ Всего скачано: *${down}*\n\n` +
                `⬆️ Всего выгружено: *${up}*\n\n\n` +
                `Всего потрачено *${total}* трафика.`;

            const infoPhoto = getInfoPhoto();
            if (infoPhoto && "caption" in query.message && "photo" in query.message) {
                await bot.editMessageMedia({
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: fullMarkup,
                    media: {
                        type: "photo",
                        media: infoPhoto,
                        caption: message,
                        parse_mode: "Markdown"
                    }
                });
                return;
            }

            await bot.editMessageText(
                {
                    text: message,
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: fullMarkup,
                    parse_mode: "Markdown",
                }
            ).catch(ignore);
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