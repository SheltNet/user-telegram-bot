import {ChatCommand, Requirement, Requirements} from "../model/chat-command";
import {CallbackQuery, Message} from "node-telegram-bot-api";
import {Api} from "../api/api";
import {bot} from "../index";

export class Users extends ChatCommand {
    regexp = /\/users/;
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg?: Message, callback?: CallbackQuery): Promise<void> {
        const chatId = msg ? msg.chat.id : callback.message.chat.id;

        try {
            const usersResponse = await Api.getUsers();
            await bot.sendMessage(chatId, JSON.stringify(usersResponse, null, 2));
        } catch (e) {
            await bot.sendMessage(chatId, "Произошла ошибка");
        }
    }
}