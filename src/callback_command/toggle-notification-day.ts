import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {daysMap, NotificationsSettings} from "./notifications-settings";
import {bot, callbackCommands} from "../index";
import {ignore} from "../util/utils";
import {Menu} from "./menu";
import {Api} from "../api/api";
import {UserStatus} from "../model/user-status";

export class ToggleNotificationDay extends CallbackCommand {

    text = "";
    data = "/toggle_notification_day";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};

        const day = parseInt(query.data.split(" ")[1]);

        const current = daysMap.get(day);
        daysMap.set(day, {...current, picked: !current?.picked});

        const pickedDays: number[] = [];
        daysMap.forEach((value, key) => {
            if (value.picked) pickedDays.push(key);
        });

        const stringDays = pickedDays.length === 0 ? null : pickedDays.join(",");

        try {
            const user = await Api.getUserByTelegramId(fromId);
            if (!user || user.status != UserStatus.ACTIVE) {
                console.error(`User with id ${fromId} tried to toggle notification day, but his status is ${user.status ?? "UNKNOWN"}`);
                return;
            }

            await Api.updateUserSettings(user.id, {notifyDays: stringDays});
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

        await callbackCommands.find(e => e instanceof NotificationsSettings).execute(query);
    }
}