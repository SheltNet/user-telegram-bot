import {CallbackQuery, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {bot} from "../index";
import {getUserState, ignore} from "../util/utils";
import {CallbackCommand} from "../base/callback-command";
import {Menu} from "./menu";
import {UserStatus} from "../model/user-status";

export class Register extends CallbackCommand {

    text = "🔐 Регистрация";
    data = "/register";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new Menu().asButton()]]};

        try {
            const currentState = await getUserState(fromId);
            /*if (currentState.valueOf() > UserStatus.Token.valueOf()) {
                await bot.sendMessage({
                    chat_id: chatId,
                    text: "Вы уже зарегистрированы в SheltNet!",
                    reply_markup: homeMarkup
                });
                return;
            }*/

            await bot.editMessageText(
                {
                    text: "Для регистрации отправьте мне свой код доступа.",
                    chat_id: chatId,
                    message_id: query.message.message_id,
                    reply_markup: homeMarkup
                }
            );
        } catch (e) {
            console.error(e);
            await bot.editMessageText(
                {
                    text: "Произошла ошибка",
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}