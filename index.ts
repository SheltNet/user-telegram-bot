import TelegramBot, {Message} from "node-telegram-bot-api";
import "dotenv/config";
import {State} from "./src/state";

const token = process.env["BOT_TOKEN"];
const bot = new TelegramBot(token, {polling: true});

const states = new Map<number, State>();

bot.onText(/\/start/, async (msg) => {
    const textSplit = msg.text.split(" ");
    const token = textSplit.length > 2 ? null : textSplit[1];

    await onStart(msg, token);
});

bot.onText(/\/ae (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const resp = eval(match[1]);

    await bot.sendMessage(chatId, resp);
});

bot.on("message", async (msg) => {
    console.log(msg);
});

bot.onText(/\/register/, async (msg) => {
    await onRegistration(msg);
});

bot.on("text", async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;
    const text = msg.text;
    if (text.startsWith("/")) return;

    const currentState = states.get(fromId);

    if (currentState && currentState == State.Token) {
        const token = text.trim();
        if (await checkToken(token)) {
            states.set(fromId, State.Registered);
            await bot.sendMessage(chatId, "Success");
        } else {
            await bot.sendMessage(chatId, "Wrong token");
        }
    }
});

async function onStart(msg: Message, token: string | null = null) {
    const chatId = msg.chat.id;

    await bot.sendMessage(chatId, "Здравствуйте!");

    const currentState = states.get(msg.from.id);
    if (currentState) {
        // TODO: handle
    } else {
        states.set(msg.from.id, State.Token);
    }

    const tokenIsValid = await checkToken(token);

    if (tokenIsValid) {
        states.set(msg.from.id, State.Registered);

        await bot.sendMessage(chatId, "Token is here. Gut");
        // TODO: implement next stage
        return;
    }

    if (token && !tokenIsValid) {
        await bot.sendMessage(chatId, "Token is piece of shit. F off");
    } else {
        await onRegistration(msg);
    }
}

async function onRegistration(msg: Message) {
    const chatId = msg.chat.id;

    const currentState = states.get(msg.from.id);
    if (currentState && currentState.valueOf() > State.Token.valueOf()) {
        await bot.sendMessage(chatId, "Вы уже зарегистрированы в SheltNet.");
        return;
    }

    await bot.sendMessage(
        chatId,
        "Для регистрации отправьте мне свой токен доступа."
    );
}

async function checkToken(token: string | null): Promise<boolean> {
    if (!token) return false;

    // TODO: implement
    return true;
}