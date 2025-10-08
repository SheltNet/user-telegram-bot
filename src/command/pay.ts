import {ChatCommand} from "../base/chat-command";
import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "typescript-telegram-bot-api";
import {Cancel} from "../callback_command/cancel";
import {Api} from "../api/api";
import {UserStatus} from "../model/user-status";
import {bot, callbackCommands} from "../index";
import {buildSimpleQuery, ignore} from "../util/utils";
import {Prices} from "../callback_command/prices";

export class TextPay extends ChatCommand {
    regexp = /\/payment/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const pay = new Prices();
        const cancelButton: InlineKeyboardButton = Cancel.withData(pay.data).asButton();
        const cancelMarkup: InlineKeyboardMarkup = {inline_keyboard: [[cancelButton]]};
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[pay.asButton()]]};

        try {
            const user = await Api.getUserByTelegramId(fromId);
            if (!user || [UserStatus.NOT_REGISTERED, UserStatus.DISABLED].includes(user.status)) {
                console.error(`User with id ${fromId} tried to invoice payment, but his status is ${user.status ?? "UNKNOWN"}`);
                return;
            }

            const waitMessage = await bot.sendMessage({
                    chat_id: chatId,
                    text: "Секунду...",
                    reply_markup: cancelMarkup
                }
            );
            await callbackCommands.find(e => e instanceof Prices).execute(buildSimpleQuery(waitMessage, null, null, msg.from));
        } catch (e) {
            console.error(e);
            await bot.sendMessage({
                    chat_id: chatId,
                    text: "Произошла ошибка.",
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}