import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {
    diffCalendarDays,
    formatDays,
    getExpireTimeFull,
    humanReadable,
    ignore,
    ignoreIfNotChanged
} from "../util/utils";
import {Api} from "../api/api";
import {createCanvas} from "canvas";
import QRCode from "qrcode";
import {bot} from "../index";
import {CallbackCommand} from "../base/callback-command";
import {Menu} from "./menu";
import {Cancel} from "./cancel";
import {Environment} from "../common/environment";
import {UserStatus} from "../model/user-status";
import {Refresh} from "./refresh";

type KeyToHide = [number, number, number];

export class Profile extends CallbackCommand {

    text = "👤 Профиль";
    data = "/profile";

    keysToHide: KeyToHide[] = [];

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;

        const callbackMenu = new Menu();

        const cancelButton: InlineKeyboardButton = Cancel.withData(callbackMenu.data);
        const cancelMarkup: InlineKeyboardMarkup = {inline_keyboard: [[cancelButton]]};
        const homeButton: InlineKeyboardButton = callbackMenu.asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};
        const refreshButton: InlineKeyboardButton = Refresh.withData(this.data).asButton();

        const fullMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [
                [refreshButton],
                [homeButton]
            ]
        };

        try {
            const user = await Api.getUserByTelegramId(fromId);
            if (user.status != UserStatus.ACTIVE) {
                console.error(`User with id ${fromId} tried to get key, but his status is ${user.status ?? "UNKNOWN"}`);
                return;
            }

            await bot.editMessageText(
                {
                    text: "Секунду...",
                    chat_id: chatId,
                    message_id: query.message.message_id,
                    reply_markup: cancelMarkup
                }
            ).catch(ignore);

            const expireTimeText = user.expiredAt ? `${getExpireTimeFull(user.expiredAt)}` : null;
            const daysLeft = user.expiredAt ?
                diffCalendarDays(
                    new Date(),
                    user.expiredAt,
                    {
                        inclusive: true,
                        useStartOfDay: false
                    }
                ) : null;

            const down = humanReadable(user.download);
            const up = humanReadable(user.upload);
            const total = humanReadable(user.download + user.upload);

            const startText = "*Ваш профиль.*\n\n";

            const subPrefix = "🔑 Подписка: ";
            const sub = `\`${Environment.BASE_URL}/sub/${user.id}\``;

            const infoText = "\n\n" +
                `${expireTimeText ? `🕛 Подписка будет действовать ещё *${daysLeft}* ${formatDays(daysLeft)}, до *${expireTimeText}*\n\n` : ""}` +
                `⏬ Всего скачано: *${down}*\n` +
                `⬆️ Всего выгружено: *${up}*\n\n` +
                `Всего потрачено *${total}* трафика.`;

            const fullMessage = `${startText}${subPrefix}${sub}${infoText}`;

            if (user.showQrCode) {
                const canvas = createCanvas(100, 100);
                await QRCode.toCanvas(canvas, sub, {errorCorrectionLevel: "M"});

                await bot.editMessageMedia(
                    {
                        media: {
                            type: "photo",
                            media: canvas.toBuffer(),
                            has_spoiler: true,
                            parse_mode: "Markdown",
                            caption: fullMessage,
                            caption_entities: [
                                {
                                    type: "spoiler",
                                    offset: startText.length + subPrefix.length,
                                    length: sub.length,
                                }
                            ],

                        },
                        reply_markup: fullMarkup,
                        chat_id: chatId,
                        message_id: query.message.message_id,
                    }
                );

                // this.keysToHide.push([fromId, chatId, query.message.message_id]);
                //
                // setTimeout(async () => {
                //     if (!this.keysToHide.find(e => e[0] === fromId && e[1] === chatId && e[2] === query.message.message_id)) {
                //         return;
                //     }
                //
                //     const keyHiddenPhoto = getKeyHiddenPhoto();
                //     if (keyHiddenPhoto) {
                //         await bot.editMessageMedia({
                //             chat_id: chatId,
                //             message_id: query.message.message_id,
                //             media: {
                //                 type: "photo",
                //                 media: keyHiddenPhoto,
                //                 caption: "Подписка была скрыта."
                //             },
                //             reply_markup: {
                //                 inline_keyboard: [
                //                     [new KeyShow().asButton()],
                //                     [homeButton],
                //                 ]
                //             }
                //         }).catch(ignore);
                //     } else {
                //         await bot.editMessageCaption({
                //             chat_id: chatId,
                //             message_id: query.message.message_id,
                //             caption: "Подписка была скрыта.",
                //             reply_markup: {
                //                 inline_keyboard: [
                //                     [new KeyShow().asButton()],
                //                     [homeButton],
                //                 ]
                //             }
                //         }).catch(ignore);
                //     }
                // }, Environment.KEY_VISIBLE_TIME_SECONDS * 1000);
            } else {
                await bot.editMessageText(
                    {
                        text: fullMessage,
                        reply_markup: fullMarkup,
                        chat_id: chatId,
                        message_id: query.message.message_id,
                        parse_mode: "Markdown"
                    }
                ).catch(ignoreIfNotChanged);

                // this.keysToHide.push([fromId, chatId, query.message.message_id]);
                //
                // setTimeout(async () => {
                //     if (!this.keysToHide.find(e => e[0] === fromId && e[1] === chatId && e[2] === query.message.message_id)) {
                //         return;
                //     }
                //
                //     await bot.editMessageText({
                //         chat_id: chatId,
                //         message_id: query.message.message_id,
                //         text: "Подписка была скрыта.",
                //         reply_markup: {
                //             inline_keyboard: [
                //                 [new KeyShow().asButton()],
                //                 [homeButton],
                //             ]
                //         }
                //     }).catch(ignore);
                // }, Environment.KEY_VISIBLE_TIME_SECONDS * 1000);
            }
        } catch (e) {
            console.error(e);
            await bot.editMessageText(
                {
                    text: "Произошла ошибка.",
                    chat_id: chatId,
                    message_id: query.message.message_id,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }

    checkForListeners(query: CallbackQuery) {
        const fromId = query.from.id;
        const chatId = query.message.chat.id;
        const messageId = query.message.message_id;
        const index = this.keysToHide.findIndex(e => e[0] === fromId && e[1] === chatId && e[2] === messageId);
        if (index !== -1) {
            this.keysToHide.splice(index, 1);
        }
    }
}