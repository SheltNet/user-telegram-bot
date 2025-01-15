import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {CallbackMenu} from "../callback_command/menu";
import {getUserState, ignore} from "../util/utils";
import {UserState} from "../model/user-state";
import {bot} from "../index";
import {Register} from "../callback_command/register";
import {Api} from "../api/api";
import {Refresh} from "../callback_command/refresh";
import {createCanvas} from "canvas";
import QRCode from "qrcode";
import {CallbackKey} from "../callback_command/key";

export class Key extends ChatCommand {
    regexp = /\/key/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const callbackMenu = new CallbackMenu();

        const cancelButton: InlineKeyboardButton = {text: "❌ Отменить", callback_data: callbackMenu.data};
        const cancelMarkup: InlineKeyboardMarkup = {inline_keyboard: [[cancelButton]]};
        const homeButton: InlineKeyboardButton = callbackMenu.asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};

        try {
            const currentState = await getUserState(fromId);
            if (currentState.valueOf() < UserState.Registered.valueOf()) {
                await bot.sendMessage(chatId, "Сначала завершите регистрацию.",
                    {reply_markup: {inline_keyboard: [[new Register().asButton()]]}});
                return;
            }

            const waitMessage = await bot.sendMessage(chatId, "Секунду...", {reply_markup: cancelMarkup});

            const sub = await Api.getSub(fromId);
            if (!sub) {
                await bot.editMessageText("У Вас пока что нет ключа.",
                    {
                        chat_id: chatId,
                        message_id: waitMessage.message_id,
                        reply_markup: {inline_keyboard: [[homeButton, new Refresh(null, new CallbackKey().data).asButton()]]}
                    });
                return;
            }

            const startText = "Ваш ключ: ";
            const fullMessage = `${startText}${sub}`;

            const canvas = createCanvas(100, 100);
            await QRCode.toCanvas(canvas, sub, {errorCorrectionLevel: "M"});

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
                            type: "code",
                            offset: startText.length,
                            length: sub.length,
                        }
                    ],
                    reply_markup: homeMarkup
                }
            );
        } catch (e) {
            console.error(e);
            await bot.sendMessage(chatId, "Произошла ошибка.", {reply_markup: homeMarkup}).catch(ignore);
        }
    }
}