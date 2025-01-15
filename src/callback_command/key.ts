import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {generateRandomString, getUserState, ignore} from "../util/utils";
import {UserState} from "../model/user-state";
import {Api} from "../api/api";
import {createCanvas} from "canvas";
import QRCode from "qrcode";
import {bot} from "../index";
import {Environment} from "../common/environment";
import * as fs from "node:fs";
import {CallbackCommand} from "../base/callback-command";
import {CallbackMenu} from "./menu";
import {Refresh} from "./refresh";
import {Register} from "./register";

export class CallbackKey extends CallbackCommand {

    text = "🔑 Ключ";
    data = "/key";

    async execute(callback: CallbackQuery): Promise<void> {
        const chatId = callback.message.chat.id;
        const fromId = callback.from.id;

        const callbackMenu = new CallbackMenu();

        const cancelButton: InlineKeyboardButton = {text: "❌ Отменить", callback_data: callbackMenu.data};
        const cancelMarkup: InlineKeyboardMarkup = {inline_keyboard: [[cancelButton]]};
        const homeButton: InlineKeyboardButton = callbackMenu.asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};

        try {
            const currentState = await getUserState(fromId);
            if (currentState.valueOf() < UserState.Registered.valueOf()) {
                await bot.editMessageText("Сначала завершите регистрацию.",
                    {
                        chat_id: chatId,
                        message_id: callback.message.message_id,
                        reply_markup: {inline_keyboard: [[new Register().asButton()]]}
                    });
                return;
            }

            await bot.editMessageText("Секунду...",
                {
                    chat_id: chatId,
                    message_id: callback.message.message_id,
                    reply_markup: cancelMarkup
                }
            );

            const sub = await Api.getSub(fromId);
            if (!sub) {
                await bot.editMessageText("У Вас пока что нет ключа.",
                    {
                        chat_id: chatId,
                        message_id: callback.message.message_id,
                        reply_markup: {inline_keyboard: [[homeButton, new Refresh(null, this.data).asButton()]]}
                    });
                return;
            }

            const startText = "Ваш ключ: ";
            const fullMessage = `${startText}${sub}`;

            const canvas = createCanvas(100, 100);
            await QRCode.toCanvas(canvas, sub, {errorCorrectionLevel: "M"});

            if (callback) {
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
                        message_id: callback.message.message_id
                    }
                );

                fs.rmSync(imagePath);
            } else {
                await bot.deleteMessage(chatId, callback.message.message_id);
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
                                type: "code",
                                offset: startText.length,
                                length: sub.length,
                            }
                        ],
                        reply_markup: homeMarkup
                    }
                );
            }
        } catch (e) {
            console.error(e);
            await bot.editMessageText("Произошла ошибка.",
                {
                    chat_id: chatId,
                    message_id: callback.message.message_id,
                    reply_markup: homeMarkup
                }).catch(ignore);
        }
    }
}