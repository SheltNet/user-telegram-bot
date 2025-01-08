import {Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {State} from "../state";
import {bot} from "../index";
import {getUserState} from "../utils";

export class Register extends ChatCommand {
    regexp = /\/register/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const currentState = await getUserState(fromId);
        if (currentState.valueOf() > State.Token.valueOf()) {
            await bot.sendMessage(chatId, "Вы уже зарегистрированы в SheltNet.");
            return;
        }

        await bot.sendMessage(
            chatId,
            "Для регистрации отправьте мне свой токен доступа."
        );
    }
}