import {InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {bot} from "../index";
import {Requirements} from "../base/requirements";
import {Requirement} from "../base/requirement";
import {ignore} from "../util/utils";
import {CallbackMenu} from "../callback_command/menu";

export class Eval extends ChatCommand {

    regexp = /\/ae (.+)/;
    requirements = Requirements.Build(Requirement.BOT_ADMIN);

    async execute(msg: Message, match?: RegExpExecArray): Promise<void> {
        const chatId = msg.chat.id;
        const resp = eval(match[1]);
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};

        try {
            await bot.sendMessage(chatId, resp);
        } catch (e) {
            console.error(e);
            await bot.sendMessage(chatId, "Произошла ошибка.", {reply_markup: homeMarkup}).catch(ignore);
        }
    }
}