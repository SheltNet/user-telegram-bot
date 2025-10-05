import {ChatCommand} from "../base/chat-command";
import {Message} from "typescript-telegram-bot-api";
import {bot} from "../index";
import {Environment} from "../common/environment";
import {ignore} from "../util/utils";

export class PaySupport extends ChatCommand {
    regexp = /\/paysupport/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        await bot.sendMessage({chat_id: chatId, text: Environment.PAY_SUPPORT}).catch(ignore);
    }
}