import {CallbackQuery, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {getUserState} from "../utils";
import {State} from "../state";
import {Api} from "../api/api";
import {createCanvas} from "canvas";
import QRCode from "qrcode";
import {bot} from "../index";

export class Sub extends ChatCommand {
    regexp = /\/sub/;

    async execute(msg: Message | CallbackQuery): Promise<void> {
        const chatId = "chat" in msg ? msg.chat.id : msg.message.chat.id;
        const fromId = msg.from.id;

        const currentState = await getUserState(fromId);
        if (currentState.valueOf() < State.Registered.valueOf()) {
            await bot.sendMessage(chatId, "Сначала завершите регистрацию.");
            return;
        }

        let sub: string;

        try {
            sub = await Api.getSub(fromId);
        } catch (e) {
            await bot.sendMessage(chatId, "Что-то пошло не так. Попробуйте позже.");
            return;
        }

        if (!sub) {
            await bot.sendMessage(chatId, "У Вас пока что нет подписок.");
            return;
        }

        const message = `Ваша подписка:\n\n\`${sub}\``;

        const canvas = createCanvas(100, 100);
        await QRCode.toCanvas(canvas, sub, {errorCorrectionLevel: "M"});

        await bot.sendPhoto(chatId, canvas.toBuffer(), {
            caption: message,
            parse_mode: "MarkdownV2"
        }, {
            filename: "qrcode.png",
            contentType: "image/png"
        });
    }
}