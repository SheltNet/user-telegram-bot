/* eslint-disable no-unused-vars */
import TelegramBot, {CallbackQuery, InlineKeyboardButton} from "node-telegram-bot-api";
import {Requirements} from "./requirements";
import {bot} from "../index";

export abstract class CallbackCommand {

    abstract text: string;
    abstract data: string;
    requirements?: Requirements = null;

    abstract execute(query: CallbackQuery): Promise<void>;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected getOptions(query: CallbackQuery): Partial<TelegramBot.AnswerCallbackQueryOptions> {
        return {};
    }

    async answerCallbackQuery(query: CallbackQuery): Promise<void> {
        bot.answerCallbackQuery(query.id, this.getOptions(query))
            .catch(console.error);
    }

    asButton(): InlineKeyboardButton {
        return {
            text: this.text,
            callback_data: this.data
        };
    }
}