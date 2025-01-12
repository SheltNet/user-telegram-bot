import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "node-telegram-bot-api";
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

    async execute(msg: CallbackQuery): Promise<void> {
        const chatId = msg.from.id;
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

        await bot.editMessageText("Выберите подходящие Вам серверы",
            {
                chat_id: chatId,
                message_id: msg.message.message_id,
                reply_markup: fullMarkup
            }
        ).catch(console.error);
    }
}