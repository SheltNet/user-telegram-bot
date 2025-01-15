import {Message} from "node-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {getUserState} from "../util/utils";
import {UserState} from "../model/user-state";
import {Api} from "../api/api";
import {createCanvas} from "canvas";
import QRCode from "qrcode";
import {bot} from "../index";
import {Requirements} from "../base/requirements";
import {Requirement} from "../base/requirement";

export class Config extends ChatCommand {

    regexp = /\/config/;
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const currentState = await getUserState(fromId);
        if (currentState.valueOf() < UserState.Registered.valueOf()) {
            await bot.sendMessage(chatId, "Сначала завершите регистрацию.");
            return;
        }

        const waitMessage = await bot.sendMessage(chatId, "Секунду...");

        let configs: string;

        try {
            configs = await Api.getConfig(fromId);
        } catch (e) {
            await bot.editMessageText("Что-то пошло не так. Попробуйте позже.",
                {
                    chat_id: chatId,
                    message_id: waitMessage.message_id
                });
            return;
        }

        if (!configs) {
            await bot.editMessageText("У Вас пока что нет конфигов.",
                {
                    chat_id: chatId,
                    message_id: waitMessage.message_id
                });
            return;
        }

        const decodedConfigs = Buffer.from(configs, "base64").toString("ascii").split("\n");
        const encodedConfigs = decodedConfigs.map(e => Buffer.from(e).toString("base64"));

        await bot.deleteMessage(chatId, waitMessage.message_id);

        for (let i = 0; i < decodedConfigs.length; i++) {
            const decoded = decodedConfigs[i];
            const encoded = encodedConfigs[i];

            const canvas = createCanvas(100, 100);
            await QRCode.toCanvas(canvas, encoded, {errorCorrectionLevel: "M"});
            await bot.sendPhoto(chatId, canvas.toBuffer(), {
                caption: `\`${decoded}\``,
                parse_mode: "MarkdownV2"
            }, {
                filename: "qrcode.png",
                contentType: "image/png"
            });
        }
    }
}