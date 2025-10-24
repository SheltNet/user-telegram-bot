import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {bot, getNotificationsPhoto} from "../index";
import {formatDaysFull, ignore} from "../util/utils";
import {Menu} from "./menu";
import {ToggleNotificationDay} from "./toggle-notification-day";
import {Api} from "../api/api";
import {Refresh} from "./refresh";

const days = [7, 5, 3, 2, 1, 0];
export const daysMap: Map<number, DayPresentationModel> = new Map();

export interface DayPresentationModel {
    day: number;
    picked: boolean;
}

export class NotificationsSettings extends CallbackCommand {

    text = "🔔 Уведомления";
    data = "/notifications_settings";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};

        try {
            const userInfo = await Api.getUserByTelegramId(fromId);
            const pickedDays = !userInfo.notifyDays ? [] : userInfo.notifyDays.split(",").map(day => parseInt(day));

            days.forEach(day => {
                daysMap.set(day, {day: day, picked: pickedDays.includes(day)});
            });

            const daysKeys: InlineKeyboardButton[] = [];

            daysMap.forEach((value, key) => {
                if (key > 0)
                    daysKeys.push({
                        text: `${formatDaysFull(key)}  ${value.picked ? "☑️" : ""}`,
                        callback_data: `${new ToggleNotificationDay().data} ${key}`
                    });
            });

            const daysKeyboard: InlineKeyboardButton[][] = [];

            let i = 0;
            while (i < daysKeys.length) {
                const tempArray = [daysKeys[i]];
                if (i + 1 <= daysKeys.length - 1) {
                    if (i + 2 == daysKeys.length - 1) {
                        tempArray.push(daysKeys[i + 1]);
                        tempArray.push(daysKeys[i + 2]);
                        i += 1;
                    } else {
                        tempArray.push(daysKeys[i + 1]);
                    }
                }

                daysKeyboard.push(tempArray);
                i += 2;
            }

            daysKeyboard.push([{
                text: `В день оплаты  ${daysMap.get(0).picked ? "☑️" : ""}`,
                callback_data: `${new ToggleNotificationDay().data} 0`
            }]);

            daysKeyboard.push([homeButton, Refresh.withData(this.data).asButton()]);

            const daysMarkup: InlineKeyboardMarkup = {inline_keyboard: daysKeyboard};

            const notificationsPhoto = getNotificationsPhoto();
            if (notificationsPhoto && "caption" in query.message && "photo" in query.message) {
                await bot.editMessageMedia({
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: daysMarkup,
                    media: {
                        type: "photo",
                        media: notificationsPhoto,
                        caption: "Выберите, за сколько дней напоминать об оплате."
                    }
                });
                return;
            }

            await bot.editMessageText(
                {
                    text: "Выберите, за сколько дней напоминать об оплате.",
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: daysMarkup
                }
            ).catch(ignore);
        } catch (e) {
            console.error(e);
            await bot.editMessageText(
                {
                    text: "Произошла ошибка.",
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}