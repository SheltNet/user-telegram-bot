import {CallbackQuery, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {generateRandomString, ignore} from "../util/utils";
import {bot} from "../index";
import {Api} from "../api/api";
import {TokenType} from "../model/token-type";
import {CallbackCommand} from "../base/callback-command";
import {Requirements} from "../base/requirements";
import {Requirement} from "../base/requirement";
import {CallbackMenu} from "./menu";

export class NewToken extends CallbackCommand {

    text = "New token";
    data = "/new_token";
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(callback: CallbackQuery): Promise<void> {
        const chatId = callback.message.chat.id;
        const messageId = callback.message.message_id;

        const tokenType = callback.data.includes("1") ? TokenType.Advanced : TokenType.Simple;

        const startText = `Добавлен новый ${tokenType.toString()} токен: `;
        const generatedToken = generateRandomString(24);
        const spaceText = "\n";
        const linkText = `https://t.me/sheltnetbot?start=${generatedToken}`;
        const fullMessage = startText + generatedToken + spaceText + linkText;

        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};

        try {
            const isAdded = await Api.addToken(generatedToken, tokenType.valueOf());
            if (!isAdded) {
                await bot.sendMessage(chatId, "Произошла ошибка при добавлении токена.", {reply_markup: homeMarkup});
                return;
            }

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

        } catch (e) {
            console.error(e);
            await bot.editMessageText("Произошла ошибка",
                {
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}