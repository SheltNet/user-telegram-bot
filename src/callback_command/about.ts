import {CallbackQuery} from "node-telegram-bot-api";
import {bot} from "../index";
import {CallbackCommand} from "../base/callback-command";
import {ignore} from "../util/utils";

export class About extends CallbackCommand {

    text = "About";
    data = "/about";

    async execute(callback: CallbackQuery) {
        const chatId = callback.message.chat.id;
        await bot.sendMessage(chatId, "Заглушка для информации о сервисе.").catch(ignore);
    }
}