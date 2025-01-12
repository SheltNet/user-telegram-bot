import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {State} from "../state";
import {bot} from "../index";
import {getUserState} from "../utils";

export class Register extends ChatCommand {
    regexp = /\/register/;

    async execute(msg: Message | CallbackQuery): Promise<void> {
        const chatId = msg.from.id;
        const fromId = msg.from.id;

        const homeButton: InlineKeyboardButton = {text: "🏠 Главная", callback_data: "/menu"};
        const homeMarkup: InlineKeyboardMarkup = {
            inline_keyboard: [[homeButton]]
        };

        const currentState = await getUserState(fromId);
        if (currentState.valueOf() > State.Token.valueOf()) {
            await bot.sendMessage(chatId, "Вы уже зарегистрированы в SheltNet!",
                {reply_markup: homeMarkup});
            return;
        }

        if ("message" in msg) {
            await bot.editMessageText(
                "Для регистрации отправьте мне свой код доступа.",
                {
                    chat_id: chatId,
                    message_id: msg.message.message_id,
                    reply_markup: homeMarkup
                }
            );
        } else {
            await bot.sendMessage(chatId, "Для регистрации отправьте мне свой код доступа.",
                {reply_markup: homeMarkup});
        }
    }
}