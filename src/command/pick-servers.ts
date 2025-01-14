import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {bot} from "../index";

export const servers = [
    {name: "deu1", flag: "🇩🇪", picked: false},
    {name: "fin1", flag: "🇫🇮", picked: false},
    {name: "tur1", flag: "🇹🇷", picked: false},
    {name: "arg1", flag: "🇦🇷", picked: false},
    {name: "rus1", flag: "🇷🇺", picked: false},
];

export class PickServers extends ChatCommand {
    regexp = null;

    async execute(msg?: Message, callback?: CallbackQuery): Promise<void> {
        const chatId = msg ? msg.chat.id : callback.message.chat.id;
        const messageId = msg ? msg.message_id : callback.message.message_id;

        const topPartMarkup: InlineKeyboardButton[] = [
            {
                text: "🏠 Главная",
                callback_data: "/menu"
            },
            {
                text: "🔁 Обновить",
                callback_data: "/refreshservers"
            },
            {
                text: "📍 Ближайший",
                callback_data: "/pickclosest"
            }
        ];

        const markupServers: InlineKeyboardButton[] = [];
        servers.forEach(e => {
            markupServers.push(
                {
                    text: `${e.name} ${e.flag} ${e.picked ? "✅" : ""}`,
                    callback_data: `/toggle_server_${e.name}`
                }
            );
        });

        const fullArray = [topPartMarkup];

        fullArray.push([markupServers[0], markupServers[1]]);
        fullArray.push([markupServers[2], markupServers[3], markupServers[4]]);

        fullArray.push([{text: "☑️ Закончить", callback_data: "/donepicking"}]);

        const fullMarkup: InlineKeyboardMarkup = {inline_keyboard: fullArray};
        const text = "Выберите подходящие Вам серверы";

        await bot.editMessageText(text,
            {
                chat_id: chatId,
                message_id: messageId,
                reply_markup: fullMarkup
            }
        ).catch(console.error);
    }
}