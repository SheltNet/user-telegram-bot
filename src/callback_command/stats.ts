import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {Menu} from "./menu";
import {bot} from "../index";
import {ignore} from "../util/utils";
import {Api} from "../api/api";
import {Refresh} from "./refresh";

export class Stats extends CallbackCommand {

    text = "📊 Статистика";
    data = "/stats";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};
        const fullMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton, new Refresh(null, this.data).asButton()]]};

        try {
            const user = await Api.getUser(fromId);
            const info = await Api.getUserInfo(user.token);

            const downGb = info.totalDownloadedBytes / 1024.0 / 1024.0 / 1024.0;
            const upGb = info.totalUploadedBytes / 1024.0 / 1024.0 / 1024.0;

            const message = "Ваша статистика:\n\n" +
                `⏬ Всего скачано: *${(downGb).toFixed(2)} ГБ *\n\n` +
                `⬆️ Всего выгружено: *${(upGb).toFixed(2)} ГБ*\n\n\n` +
                `Всего потрачено *${(downGb + upGb).toFixed(2)} ГБ* трафика`;

            await bot.editMessageText(message,
                {
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: fullMarkup,
                    parse_mode: "Markdown",
                }).catch(ignore);
        } catch (e) {
            console.error(e);
            await bot.editMessageText("Произошла ошибка.",
                {
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }).catch(ignore);
        }
    }
}