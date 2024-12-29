import TelegramBot from "node-telegram-bot-api";

const token = "REDACTED_TELEGRAM_BOT_TOKEN";

const bot = new TelegramBot(token, {polling: true});

bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;

    bot.sendMessage(chatId, "Start message");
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