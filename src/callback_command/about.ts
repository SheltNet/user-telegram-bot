import {bot} from "../index";
import {CallbackCommand} from "../base/callback-command";
import {ignore} from "../util/utils";
import {CallbackQuery} from "typescript-telegram-bot-api";

export class About extends CallbackCommand {

    text = "About";
    data = "/about";

    async execute(query: CallbackQuery) {
        const chatId = query.message.chat.id;
        await bot.sendMessage({chat_id: chatId, text: "Заглушка для информации о сервисе."}).catch(ignore);
    }
}