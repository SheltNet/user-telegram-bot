import TelegramBot, {Message} from "node-telegram-bot-api";
import "dotenv/config";
import {State} from "./state";
import {Environment} from "./environment";
import * as fs from "node:fs";
import axios from "axios";
import {ApiResponse, GetUserByTgIdResponse} from "./model/responde-models";
import QRCode from "qrcode";
import {createCanvas} from "canvas";
import {generateRandomString} from "./utils";

Environment.load();

const bot = new TelegramBot(Environment.BOT_TOKEN, {polling: true});

const states = new Map<number, State>();

const dataFile = Environment.DATA_PATH;
if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(dataFile);
}

const statesFile = `${dataFile}/states.json`;
if (!fs.existsSync(statesFile)) {
    fs.writeFileSync(statesFile, JSON.stringify({}));
} else {
    const statesMap = new Map(Object.entries(JSON.parse(fs.readFileSync(statesFile).toString())));
    statesMap.forEach((value, key) => {
        states[key] = value;
    });
}

bot.on("message", async (msg) => {
    console.log(msg);
});

bot.onText(/\/start/, async (msg) => {
    const textSplit = msg.text.split(" ");
    const token = textSplit.length > 2 ? null : textSplit[1];

    await onStart(msg, token);
});

bot.onText(/\/ae (.+)/, async (msg, match) => {
    if (!isAdmin(msg)) return;
    const chatId = msg.chat.id;
    const resp = eval(match[1]);

    await bot.sendMessage(chatId, resp);
});

bot.onText(/\/newtoken/, async (msg) => {
    if (!isAdmin(msg)) return;
    const chatId = msg.chat.id;

    const textSplit = msg.text.split(" ");
    const length = (textSplit.length > 1 ? parseInt(textSplit[1], 10) : null) ?? 24;

    const generatedToken = generateRandomString(length);
    if (await addToken(generatedToken)) {
        await bot.sendMessage(chatId, `Добавлен новый токен: \`${generatedToken}\``,
            {parse_mode: "MarkdownV2"});
    } else {
        await bot.sendMessage(chatId, "Произошла ошибка.");
    }
});

bot.onText(/\/sub/, async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;

    const currentState = getState(fromId);
    if (currentState.valueOf() < State.Registered.valueOf()) {
        await bot.sendMessage(chatId, "Сначала завершите регистрацию.");
        return;
    }

    const sub = await getSub(msg);
    if (!sub) {
        await bot.sendMessage(chatId, "Что-то пошло не так. Попробуйте позже.");
        return;
    }

    if (sub === "empty") {
        await bot.sendMessage(chatId, "У Вас пока что нет подписок.");
        return;
    }

    const message = `Ваша подписка:\n\n\`${sub}\``;

    const canvas = createCanvas(100, 100);
    await QRCode.toCanvas(canvas, sub, {errorCorrectionLevel: "M"});

    await bot.sendPhoto(chatId, canvas.toBuffer(), {
        caption: message,
        parse_mode: "MarkdownV2"
    }, {
        filename: "qrcode.png",
        contentType: "image/png"
    });
});

bot.onText(/\/config/, async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;

    const currentState = getState(fromId);
    if (currentState.valueOf() < State.Registered.valueOf()) {
        await bot.sendMessage(chatId, "Сначала завершите регистрацию.");
        return;
    }

    const configs = await getConfig(msg);
    if (!configs) {
        await bot.sendMessage(chatId, "Что-то пошло не так. Попробуйте позже.");
        return;
    }

    if (configs === "empty") {
        await bot.sendMessage(chatId, "У Вас пока что нет конфигов.");
        return;
    }

    const decodedConfigs = Buffer.from(configs, "base64").toString("ascii").split("\n");
    const encodedConfigs = decodedConfigs.map(e => Buffer.from(e).toString("base64"));

    for (let i = 0; i < decodedConfigs.length; i++) {
        const decoded = decodedConfigs[i];
        const encoded = encodedConfigs[i];

        const canvas = createCanvas(100, 100);
        await QRCode.toCanvas(canvas, encoded, {errorCorrectionLevel: "M"});
        await bot.sendPhoto(chatId, canvas.toBuffer(), {
            caption: `\`${decoded}\``,
            parse_mode: "MarkdownV2"
        }, {
            filename: "qrcode.png",
            contentType: "image/png"
        });
    }
});

bot.onText(/\/register/, async (msg) => {
    await onRegistration(msg);
});

bot.on("text", async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;
    const text = msg.text;
    if (text.startsWith("/")) return;

    const currentState = getState(fromId);
    if (currentState == State.Token) {
        const token = text.trim();
        if (await checkToken(token)) {
            // TODO: check if user exists
            const isUserExists = false;
            if (!isUserExists) {
                if (!await addUser(fromId, token)) {
                    await bot.sendMessage(chatId, "Произошла ошибка.");
                    return;
                }
            }

            setState(fromId, State.Registered);
            await bot.sendMessage(chatId, "Вы успешно зарегистрированы!");
            // TODO: short about message
        } else {
            await bot.sendMessage(chatId, "Неправильный токен.");
        }
    }
});

async function onStart(msg: Message, token: string | null = null) {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;

    const currentState = getState(fromId);
    if (currentState.valueOf() >= State.Registered.valueOf()) {
        await bot.sendMessage(chatId, ":/");
        return;
    }

    await bot.sendMessage(chatId, "Здравствуйте!");

    if (token) {
        const tokenIsValid = await checkToken(token);
        if (tokenIsValid) {
            setState(fromId, State.Registered);
            await bot.sendMessage(chatId, "Вы успешно зарегистрированы!");
            // TODO: short about message
        } else {
            await bot.sendMessage(chatId, "Неправильный токен.");
        }
    } else {
        await onRegistration(msg);
    }
}

async function getSub(msg: Message): Promise<string | null | undefined> {
    const fromId = msg.from.id;

    try {
        const userResponse =
            await axios.get<ApiResponse<GetUserByTgIdResponse>>(`${Environment.BASE_URL}/users/tgid/${fromId}`,
                {headers: {"X-API-KEY": Environment.API_KEY}});

        const subUrl = `${Environment.BASE_URL}/sub/${userResponse.data.response.token}`;

        const configResponse = (await axios.get<string>(subUrl,
            {headers: {"X-API-KEY": Environment.API_KEY}})).data;

        if (configResponse === "") {
            return Promise.resolve("empty");
        }

        return Promise.resolve(subUrl);
    } catch (error) {
        console.error(error);
        return Promise.resolve(null);
    }
}

async function getConfig(msg: Message): Promise<string | null | undefined> {
    const fromId = msg.from.id;

    try {
        const userResponse =
            await axios.get<ApiResponse<GetUserByTgIdResponse>>(`${Environment.BASE_URL}/users/tgid/${fromId}`,
                {headers: {"X-API-KEY": Environment.API_KEY}});

        const configResponse =
            await axios.get<string>(`${Environment.BASE_URL}/sub/${userResponse.data.response.token}`,
                {headers: {"X-API-KEY": Environment.API_KEY}});

        if (configResponse.data === "") {
            return Promise.resolve("empty");
        }

        return Promise.resolve(configResponse.data);
    } catch (error) {
        console.error(error);
        return Promise.resolve(null);
    }
}

async function onRegistration(msg: Message) {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;

    const currentState = getState(fromId);
    if (currentState.valueOf() > State.Token.valueOf()) {
        await bot.sendMessage(chatId, "Вы уже зарегистрированы в SheltNet.");
        return;
    }

    await bot.sendMessage(
        chatId,
        "Для регистрации отправьте мне свой токен доступа."
    );
}

// TODO: check if token is used already
function checkToken(token?: string): Promise<boolean> {
    if (!token) return Promise.resolve(false);

    return new Promise((resolve) => {
        axios.get<ApiResponse<boolean>>(`${Environment.BASE_URL}/tokens/${token}/exists`,
            {headers: {"X-API-KEY": Environment.API_KEY}})
            .then((response) => {
                console.log(response);
                resolve(response.data.response);
            })
            .catch((error) => {
                console.error(error);
                resolve(false);
            });
    });
}

function addToken(token: string): Promise<boolean> {
    if (!token) return Promise.resolve(false);

    return new Promise((resolve) => {
        axios.post<ApiResponse<string>>(`${Environment.BASE_URL}/tokens`,
            {"token": token},
            {headers: {"X-API-KEY": Environment.API_KEY}})
            .then((response) => {
                console.log(response);
                resolve(true);
            })
            .catch((error) => {
                console.error(error);
                resolve(false);
            });
    });
}

function addUser(fromId: number, token: string): Promise<boolean> {
    if (!token) return Promise.resolve(false);

    return new Promise((resolve) => {
        axios.post<ApiResponse<string>>(`${Environment.BASE_URL}/users`,
            {"token": token, "telegramUserId": fromId},
            {headers: {"X-API-KEY": Environment.API_KEY}})
            .then((response) => {
                console.log(response);
                resolve(true);
            })
            .catch((error) => {
                console.error(error);
                resolve(false);
            });
    });
}

function getState(userId: number): State | null {
    const currentState = states[userId];
    if (!currentState) {
        setState(userId, State.Token);
        return State.Token;
    }
    return currentState;
}

function setState(userId: number, state: State) {
    states[userId] = state;
    fs.writeFileSync(statesFile, JSON.stringify(states));
}

function isAdmin(msg: Message): boolean {
    return Environment.ADMIN_IDS.includes(msg.from.id);
}