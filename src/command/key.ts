import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {generateRandomString, getUserState} from "../utils";
import {State} from "../state";
import {Api} from "../api/api";
import {createCanvas} from "canvas";
import QRCode from "qrcode";
import {bot} from "../index";
import {Environment} from "../environment";
import * as fs from "node:fs";

export class Key extends ChatCommand {
    regexp = /\/key/;

    async execute(msg: Message | CallbackQuery): Promise<void> {
        const chatId = "chat" in msg ? msg.chat.id : msg.message.chat.id;
        const fromId = msg.from.id;

        const currentState = await getUserState(fromId);
        if (currentState.valueOf() < State.Registered.valueOf()) {
            await bot.sendMessage(chatId, "Сначала завершите регистрацию.",
                {
                    reply_markup: {
                        inline_keyboard: [[{text: "🔐 Регистрация", callback_data: "/register"}]]
                    }
                });
            return;
        }

        const cancelMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[{text: "❌ Отменить", callback_data: "/menu"}]]
        };

        if ("message" in msg) {
            await bot.editMessageText("Секунду...",
                {
                    chat_id: chatId,
                    message_id: msg.message.message_id,
                    reply_markup: cancelMarkup
                }
            );
        }

        const waitMessage = "message" in msg ? msg.message :
            await bot.sendMessage(chatId, "Секунду...", {reply_markup: cancelMarkup});

        const homeButton: InlineKeyboardButton = {text: "🏠 Главная", callback_data: "/menu"};
        const retryButton: InlineKeyboardButton = {text: "🔁 Обновить", callback_data: "/key"};

        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };

        let sub: string;

        try {
            sub = await Api.getSub(fromId);
        } catch (e) {
            await bot.editMessageText("Что-то пошло не так. Попробуйте позже.",
                {
                    chat_id: chatId,
                    message_id: waitMessage.message_id,
                    reply_markup: {
                        inline_keyboard: [[homeButton, retryButton]]
                    }
                });
            return;
        }

        if (!sub) {
            await bot.editMessageText("У Вас пока что нет ключа.",
                {
                    chat_id: chatId,
                    message_id: waitMessage.message_id,
                    reply_markup: {
                        inline_keyboard: [[homeButton, retryButton]]
                    }
                });
            return;
        }

        const startText = "Ваш ключ: ";
        const fullMessage = `${startText}${sub}`;

        const canvas = createCanvas(100, 100);
        await QRCode.toCanvas(canvas, sub, {errorCorrectionLevel: "M"});

        if ("message" in msg) {
            const randomName = generateRandomString(36);
            const imagesFolderPath = `${Environment.DATA_PATH}/images`;
            const imagePath = `${imagesFolderPath}/${randomName}.png`;

            if (!fs.existsSync(imagesFolderPath)) {
                fs.mkdirSync(imagesFolderPath);
            }

            if (fs.existsSync(imagePath)) {
                fs.rmSync(imagePath);
            }

            fs.writeFileSync(imagePath, canvas.toBuffer());

            await bot.editMessageMedia(
                {
                    type: "photo",
                    media: `attach://${imagePath}`,
                    has_spoiler: true,
                    caption: fullMessage,
                    caption_entities: [
                        {
                            type: "code",
                            offset: startText.length,
                            length: sub.length,
                        }
                    ],
                },
                {
                    reply_markup: homeMarkup,
                    chat_id: chatId,
                    message_id: waitMessage.message_id
                }
            );

            fs.rmSync(imagePath);
        } else {
            await bot.deleteMessage(chatId, waitMessage.message_id);
            const message = await bot.sendPhoto(
                chatId,
                canvas.toBuffer(),
                {
                    reply_markup: homeMarkup,
                    has_spoiler: true
                },
                {
                    filename: "qrcode.png",
                    contentType: "image/png"
                }
            );
            await bot.editMessageCaption(
                fullMessage,
                {
                    chat_id: chatId,
                    message_id: message.message_id,
                    caption_entities: [
                        {
                            type: "spoiler",
                            offset: startText.length,
                            length: sub.length,
                        }
                    ],
                    reply_markup: homeMarkup
                }
            );
        }
    }
}