import {Message} from "typescript-telegram-bot-api";
import {Api} from "../api/api";
import {addMonthsClampedUTC, diffCalendarDays, formatDays, getExpireTimeFull, isBefore} from "../util/utils";
import {bot, chatCommands} from "../index";
import {TextMenu} from "./menu";
import {UserDto} from "../model/dto/user";

export class PaymentSuccessful {
    regexp = null;

    monthsToExtend: number;

    constructor(monthsToExtend: number) {
        this.monthsToExtend = monthsToExtend;
    }

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        let user: UserDto;

        try {
            try {
                user = await Api.getUserByTelegramId(fromId);
            } catch (e) {
                console.error(e);
                try {
                    await bot.sendMessage({
                        chat_id: chatId,
                        text: "Произошла ошибка при обновлении Ваших данных. Не переживайте, мы уже занимаемся этим.",
                    });
                } catch (e) {
                    console.error(e);
                }
                return;
            }

            const currentDate = new Date();
            const oldExpiredDate = user.expiredAt ?
                isBefore(user.expiredAt, currentDate) ? currentDate : user.expiredAt
                : null;

            const clamped = addMonthsClampedUTC(new Date(oldExpiredDate), this.monthsToExtend);
            const clampedIso = clamped.toISOString();

            let isSuccessfulUpdated = false;
            try {
                isSuccessfulUpdated = await Api.updateUserExpiredAt(user.id, clampedIso);
            } catch (e) {
            }

            if (!isSuccessfulUpdated) {
                try {
                    await bot.sendMessage({
                        chat_id: chatId,
                        text: "Произошла ошибка при обновлении Ваших данных. Не переживайте, мы уже занимаемся этим.",
                    });
                } catch (e) {
                    console.error(e);
                }
                return;
            }

            user = await Api.getUser(user.id);

            const newExpiredDate = user.expiredAt;
            const newExpiredDateString = user.expiredAt ? getExpireTimeFull(newExpiredDate) : null;
            const extendDays = user.expiredAt ? diffCalendarDays(
                oldExpiredDate,
                newExpiredDate,
                {
                    inclusive: true,
                    useStartOfDay: false
                }
            ) : null;

            const text = `Оплата была успешно проведена!${user.expiredAt ? `\nВаша подписка была продлена на *${extendDays}* ${formatDays(extendDays)}, до *${newExpiredDateString}*` : ""}`;

            try {
                await bot.sendMessage({
                    chat_id: chatId,
                    text: text,
                    parse_mode: "Markdown"
                });
                await chatCommands.find(e => e instanceof TextMenu).execute(msg);
            } catch (e) {
                console.error(e);
            }
        } catch (e) {

        }
    }
}