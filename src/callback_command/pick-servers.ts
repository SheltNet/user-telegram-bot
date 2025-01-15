import TelegramBot, {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "node-telegram-bot-api";
import {bot} from "../index";
import {CallbackCommand} from "../base/callback-command";
import {ignore} from "../util/utils";
import {ToggleServer} from "./toggle-server";
import {CallbackMenu} from "./menu";
import {Refresh} from "./refresh";
import {RefreshServers} from "./refresh-servers";

export const servers = [
    {name: "deu1", flag: "🇩🇪", picked: false},
    {name: "fin1", flag: "🇫🇮", picked: false},
    {name: "tur1", flag: "🇹🇷", picked: false},
    {name: "arg1", flag: "🇦🇷", picked: false},
    {name: "rus1", flag: "🇷🇺", picked: false},
];

export class CallbackPickServers extends CallbackCommand {

    text = "♻️ Выбрать серверы";
    data = "/pick_servers";

    async execute(callback: CallbackQuery): Promise<void> {
        const chatId = callback.message.chat.id;
        const messageId = callback.message.message_id;

        const topPartMarkup: InlineKeyboardButton[] = [
            new CallbackMenu().asButton(),
            new Refresh(null, new RefreshServers().data).asButton(),
            {
                text: "📍 Ближайший",
                callback_data: "/pick_closest"
            }
        ];

        const markupServers: InlineKeyboardButton[] = [];
        servers.forEach(e => {
            markupServers.push(
                {
                    text: `${e.name} ${e.flag} ${e.picked ? "✅" : ""}`,
                    callback_data: `${new ToggleServer().data} ${e.name}`
                }
            );
        });

        const fullArray = [topPartMarkup];

        fullArray.push([markupServers[0], markupServers[1]]);
        fullArray.push([markupServers[2], markupServers[3], markupServers[4]]);

        fullArray.push([{text: "☑️ Закончить", callback_data: "/done_picking"}]);

        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};
        const fullMarkup: InlineKeyboardMarkup = {inline_keyboard: fullArray};
        const text = "Выберите подходящие Вам серверы";

        try {
            await bot.editMessageText(text,
                {
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: fullMarkup
                }
            ).catch(ignore);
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

    getOptions(query: TelegramBot.CallbackQuery): Partial<TelegramBot.AnswerCallbackQueryOptions> | null {
        return {
            callback_query_id: query.id,
            cache_time: 0
        };
    }
}