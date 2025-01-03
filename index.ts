import TelegramBot from "node-telegram-bot-api";
import "dotenv/config";

const token = process.env["BOT_TOKEN"];

const bot = new TelegramBot(token, {polling: true});

bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, "Приветствую!\nПожалуйста, отправь мне токен доступа.");
});

bot.onText(/\/start (.+)/, (msg, match) => {
    const chatId = msg.chat.id;
    const token = match[1];

    bot.sendMessage(chatId,
        `Приветствую!\nТвой токен доступа ${token}?`,
        {
            "reply_markup": {
                "keyboard": [[{text: "A"}, {text: "B"}], [{text: "C"}]],
            }
        }
    );
});

bot.onText(/\/ae (.+)/, (msg, match) => {
    const chatId = msg.chat.id;
    const resp = eval(match[1]);

    bot.sendMessage(chatId, resp);
});

bot.onText(/\/register/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, "Register message");
});

bot.on("message", (msg) => {
    console.log(msg);
});