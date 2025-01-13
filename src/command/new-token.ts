import {ChatCommand, Requirement, Requirements} from "../model/chat-command";
import {CallbackQuery, Message} from "node-telegram-bot-api";
import {generateRandomString} from "../utils";
import {bot} from "../index";
import {Api} from "../api/api";

export class NewToken extends ChatCommand {
    regexp = /\/newtoken/;
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg: Message | CallbackQuery, match?: RegExpExecArray): Promise<void> {
        const chatId = msg.from.id;

        const textSplit = "text" in msg ? msg.text.split(" ") : ["", ""];
        const simple = (match ? match[1] : textSplit[1]) == "1";

        const startText = "Добавлен новый токен: ";
        const generatedToken = generateRandomString(24, null, simple);
        const spaceText = "\n";
        const linkText = `https://t.me/sheltnetbot?start=${generatedToken}`;
        const fullMessage = startText + generatedToken + spaceText + linkText;

        if (await Api.addToken(generatedToken)) {
            await bot.sendMessage(
                chatId,
                fullMessage,
                {
                    entities: [
                        {
                            type: "text_link",
                            offset: startText.length,
                            length: generatedToken.length,
                            url: linkText
                        },
                        {
                            type: "code",
                            offset: fullMessage.indexOf(linkText),
                            length: linkText.length
                        }
                    ]
                }
            );
        } else {
            await bot.sendMessage(chatId, "Произошла ошибка.");
        }
    }
}