import {Message} from "node-telegram-bot-api";
import {ChatCommand, Requirement, Requirements} from "../model/chat-command";
import {bot} from "../index";

export class Eval extends ChatCommand {

    regexp = /\/ae (.+)/;
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg: Message, match: RegExpExecArray): Promise<void> {
        const chatId = msg.chat.id;
        const resp = eval(match[1]);

        await bot.sendMessage(chatId, resp);
    }
}