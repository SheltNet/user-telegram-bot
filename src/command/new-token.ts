import {ChatCommand, Requirement, Requirements} from "../model/chat-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {generateRandomString} from "../util/utils";
import {bot} from "../index";
import {Api} from "../api/api";
import {TokenType} from "../model/token-type";

export class NewToken extends ChatCommand {
    regexp = /\/newtoken/;
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg?: Message, callback?: CallbackQuery, match?: RegExpExecArray): Promise<void> {
        const chatId = msg ? msg.chat.id : callback.message.chat.id;

        const textSplit = "text" in msg ? msg.text.split(" ") : ["", ""];
        const advanced = (match ? match[1] : textSplit[1]) == "1";
        const tokenType = advanced ? TokenType.Advanced : TokenType.Simple;

        const startText = `Добавлен новый ${tokenType.toString()} токен: `;
        const generatedToken = generateRandomString(24);
        const spaceText = "\n";
        const linkText = `https://t.me/sheltnetbot?start=${generatedToken}`;
        const fullMessage = startText + generatedToken + spaceText + linkText;

        const homeButton: InlineKeyboardButton = {text: "🏠 Главная", callback_data: "/menu"};

        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };


        try {
            const isAdded = await Api.addToken(generatedToken, tokenType.valueOf());
            if (!isAdded) {
                await bot.sendMessage(chatId, "Произошла ошибка при добавлении токена.", {reply_markup: homeMarkup});
                return;
            }

            if (callback) {
                await bot.deleteMessage(chatId, callback.message.message_id);
                await bot.sendMessage(chatId, fullMessage,
                    {
                        reply_markup: homeMarkup,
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
                await bot.sendMessage(
                    chatId,
                    fullMessage,
                    {
                        reply_markup: homeMarkup,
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
            }
        } catch (e) {
            await bot.sendMessage(chatId, "Произошла ошибка.", {reply_markup: homeMarkup});
        }
    }
}