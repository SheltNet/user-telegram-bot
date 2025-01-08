import {ChatCommand, Requirement, Requirements} from "../model/chat-command";
import {Message} from "node-telegram-bot-api";
import {generateRandomString} from "../utils";
import {Api} from "../api/api";
import {bot} from "../index";

export class NewToken extends ChatCommand {
    regexp = /\/newtoken/;

    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;

        const textSplit = msg.text.split(" ");
        const length = (textSplit.length > 1 ? parseInt(textSplit[1], 10) : null) ?? 24;

        const generatedToken = generateRandomString(length);
        if (await Api.addToken(generatedToken)) {
            await bot.sendMessage(chatId,
                `Добавлен новый токен: \`${generatedToken}\`\n\n\`https://t.me/sheltnetbot?start=\``,
                {parse_mode: "MarkdownV2"});
        } else {
            await bot.sendMessage(chatId, "Произошла ошибка.");
        }
    }
}