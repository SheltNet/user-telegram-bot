import {ChatCommand} from "../model/chat-command";
import {CallbackQuery, Message} from "node-telegram-bot-api";
import {bot} from "../index";

export class About extends ChatCommand {
    regexp = /\/about/;

    async execute(msg: Message | CallbackQuery) {
        const chatId = "chat" in msg ? msg.chat.id : msg.message.chat.id;

        await bot.sendMessage(chatId, "Заглушка для информации о сервисе.");
    }
}