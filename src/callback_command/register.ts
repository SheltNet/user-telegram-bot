import {CallbackQuery, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {UserState} from "../model/user-state";
import {bot} from "../index";
import {getUserState, ignore} from "../util/utils";
import {CallbackCommand} from "../base/callback-command";
import {CallbackMenu} from "./menu";

export class Register extends CallbackCommand {

    text = "🔐 Регистрация";
    data = "/register";

    async execute(callback: CallbackQuery): Promise<void> {
        const chatId = callback.message.chat.id;
        const fromId = callback.from.id;
        const messageId = callback.message.message_id;
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};

        try {
            const currentState = await getUserState(fromId);
            if (currentState.valueOf() > UserState.Token.valueOf()) {
                await bot.sendMessage(chatId, "Вы уже зарегистрированы в SheltNet!", {reply_markup: homeMarkup});
                return;
            }

            await bot.editMessageText(
                "Для регистрации отправьте мне свой код доступа.",
                {
                    chat_id: chatId,
                    message_id: callback.message.message_id,
                    reply_markup: homeMarkup
                }
            );
        } catch (e) {
            console.error(e);
            await bot.editMessageText("Произошла ошибка",
                {
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}