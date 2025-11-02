import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {Menu} from "./menu";
import {bot, callbackCommands, getSettingsPhoto} from "../index";
import {buildSimpleQuery, ignore} from "../util/utils";
import {Api} from "../api/api";
import {UserDto} from "../model/dto/user";

export class Settings extends CallbackCommand {

    text = "⚙️ Настройки";
    data = "/settings";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};

        const settingsKeyboard: InlineKeyboardButton[][] = [];

        try {
            const user = await Api.getUserByTelegramId(fromId);

            this.getSettings(user).forEach((item) => {
                settingsKeyboard.push([{
                    text: `${item.title} ${item.enabled ? "✅" : ""}`,
                    callback_data: `${new SettingsChange().data}${item.data}`
                }]);
            });

            settingsKeyboard.push([homeButton]);

            const settingsMarkup: InlineKeyboardMarkup = {inline_keyboard: settingsKeyboard};

            const settingsPhoto = getSettingsPhoto();
            if (settingsPhoto && "caption" in query.message && "photo" in query.message) {
                await bot.editMessageMedia({
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: settingsMarkup,
                    media: {
                        type: "photo",
                        media: settingsPhoto,
                        caption: "Настройки."
                    }
                });
                return;
            }

            await bot.editMessageText(
                {
                    text: "Настройки.",
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: settingsMarkup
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

    private getSettings(user: UserDto) {
        return [
            {title: "Показывать QR-код", data: "show_qr_code", enabled: user.showQrCode}
        ];
    }
}

export class SettingsChange extends CallbackCommand {

    text = "";
    data = "/toggle_settings_";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;
        const settingsKey = query.data.replace(this.data, "");

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};

        try {
            const user = await Api.getUserByTelegramId(fromId);

            switch (settingsKey) {
                case "show_qr_code":
                    await Api.updateUserSettings(
                        user.id,
                        {showQrCode: !user.showQrCode}
                    );
                    await callbackCommands.find(e => e instanceof Settings)
                        .execute(buildSimpleQuery(query.message, null, null, query.from));
                    break;
            }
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