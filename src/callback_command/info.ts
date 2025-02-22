import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {Menu} from "./menu";
import {bot} from "../index";
import {getExpireTimeFull, ignore} from "../util/utils";
import {Api} from "../api/api";
import {Refresh} from "./refresh";

export class Info extends CallbackCommand {

    text = "📊 Информация";
    data = "/info";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};
        const fullMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton, Refresh.withData(this.data).asButton()]]};

        try {
            const user = await Api.getUser(fromId);
            const info = await Api.getUserInfo(user.token);

            const expireTimeText = info.expireTime ? getExpireTimeFull(info.expireTime) : null;

            const downGb = info.totalDownloadedBytes / 1024.0 / 1024.0 / 1024.0;
            const upGb = info.totalUploadedBytes / 1024.0 / 1024.0 / 1024.0;

            const message = "Информация:\n\n" +
                `${expireTimeText ? `🕛 Ваш ключ действует до *${expireTimeText}*\n\n\n` : ""}` +
                `⏬ Всего скачано: *${(downGb).toFixed(2)} ГБ *\n\n` +
                `⬆️ Всего выгружено: *${(upGb).toFixed(2)} ГБ*\n\n\n` +
                `Всего потрачено *${(downGb + upGb).toFixed(2)} ГБ* трафика`;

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