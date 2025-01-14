import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {UserState} from "../model/user-state";
import {bot} from "../index";
import {getUserState} from "../util/utils";

export class Register extends ChatCommand {
    regexp = /\/register/;

    async execute(msg?: Message, callback?: CallbackQuery): Promise<void> {
        const chatId = msg ? msg.chat.id : callback.message.chat.id;
        const fromId = msg ? msg.from.id : callback.from.id;

        const homeButton: InlineKeyboardButton = {text: "🏠 Главная", callback_data: "/menu"};
        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };

        const currentState = await getUserState(fromId);
        if (currentState.valueOf() > UserState.Token.valueOf()) {
            await bot.sendMessage(chatId, "Вы уже зарегистрированы в SheltNet!",
                {reply_markup: homeMarkup});
            return;
        }

        if (callback) {
            await bot.editMessageText(
                "Для регистрации отправьте мне свой код доступа.",
                {
                    chat_id: chatId,
                    message_id: callback.message.message_id,
                    reply_markup: homeMarkup
                }
            );
        } else {
            await bot.sendMessage(chatId, "Для регистрации отправьте мне свой код доступа.",
                {reply_markup: homeMarkup});
        }
    }
}