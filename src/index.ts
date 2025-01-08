import TelegramBot, {Chat, Message} from "node-telegram-bot-api";
import "dotenv/config";
import {State} from "./state";
import {Environment} from "./environment";
import * as fs from "node:fs";
import axios from "axios";
import {ApiResponse, TokenTamedInfo, UpdateUserModel, UserModel} from "./model/responde-models";
import QRCode from "qrcode";
import {createCanvas} from "canvas";
import {generateRandomString} from "./utils";
import {SimpleChat} from "./model/models";

Environment.load();

const bot = new TelegramBot(Environment.BOT_TOKEN, {polling: true});

const dataFile = Environment.DATA_PATH;
if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(dataFile);
}

if (Environment.LOG_NEW_MESSAGES) {
    bot.on("message", async (msg) => {
        console.log(msg);
    });
}

bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;

    const currentState = await getUserState(fromId);
    if (currentState.valueOf() >= State.Registered.valueOf()) {
        // TODO: show help message
        await bot.sendMessage(chatId, "Заглушка для иформационного сообщения.");
        return;
    }

    await bot.sendMessage(chatId, "Здравствуйте!");

    const textSplit = msg.text.split(" ");
    const token = textSplit.length > 2 ? null : textSplit[1];

    if (token) {
        const tokenIsValid = await checkToken(fromId, token);
        if (tokenIsValid) {
            let user: UserModel;

            try {
                user = await getUser(fromId);
            } catch (e) {
                await bot.sendMessage(chatId, "Произошла ошибка.");
                return;
            }

            if (!user) {
                if (!await addUser(fromId, token)) {
                    await bot.sendMessage(chatId, "Произошла ошибка.");
                    return;
                }
            }

            await setUserState(fromId, State.Registered);
            await bot.sendMessage(chatId, "Вы успешно зарегистрированы!");

            // TODO: short about message
        } else {
            await bot.sendMessage(chatId, "Неправильный токен.");
        }
    } else {
        await bot.sendMessage(
            chatId,
            "Для регистрации отправьте мне свой токен доступа."
        );
    }
});

bot.onText(/\/register/, async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;

    const currentState = await getUserState(fromId);
    if (currentState.valueOf() > State.Token.valueOf()) {
        await bot.sendMessage(chatId, "Вы уже зарегистрированы в SheltNet.");
        return;
    }

    await bot.sendMessage(
        chatId,
        "Для регистрации отправьте мне свой токен доступа."
    );
});

bot.on("text", async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;
    const text = msg.text;
    if (text.startsWith("/")) return;

    const token = text.trim();

    const currentState = await getUserState(fromId);
    switch (currentState) {
        case State.Token:
            if (await checkToken(fromId, token)) {
                let user: UserModel;

                try {
                    user = await getUser(fromId);
                } catch (e) {
                    await bot.sendMessage(chatId, "Произошла ошибка.");
                    return;
                }

                if (!user) {
                    if (!await addUser(fromId, token)) {
                        await bot.sendMessage(chatId, "Произошла ошибка.");
                        return;
                    }
                }

                await setUserState(fromId, State.Registered);
                await bot.sendMessage(chatId, "Вы успешно зарегистрированы!");

                // TODO: check if user have configs. If had then set state to Done and suggest to send config¬
            } else {
                await bot.sendMessage(chatId, "Неправильный токен.");
            }
            break;
        case State.Registered:
            // TODO: show pick servers message
            break;
        case State.Done:
            // TODO: show help message
            await bot.sendMessage(chatId, "Заглушка для информационного сообщения.");
            break;

    }
});

bot.onText(/\/sub/, async (msg) => {
    const chatId = msg.chat.id;
    const fromId = msg.from.id;

    const currentState = await getUserState(fromId);
    if (currentState.valueOf() < State.Registered.valueOf()) {
        await bot.sendMessage(chatId, "Сначала завершите регистрацию.");
        return;
    }

    let sub: string;

    try {
        sub = await getSub(msg);
    } catch (e) {
        await bot.sendMessage(chatId, "Что-то пошло не так. Попробуйте позже.");
        return;
    }

    if (!sub) {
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

    const currentState = await getUserState(fromId);
    if (currentState.valueOf() < State.Registered.valueOf()) {
        await bot.sendMessage(chatId, "Сначала завершите регистрацию.");
        return;
    }

    let configs: string;

    try {
        configs = await getConfig(msg);
    } catch (e) {
        await bot.sendMessage(chatId, "Что-то пошло не так. Попробуйте позже.");
        return;
    }

    if (!configs) {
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

async function getSub(msg: Message): Promise<string | null> {
    const fromId = msg.from.id;

    try {
        const userResponse = await getUser(fromId);

        const subUrl = `${Environment.BASE_URL}/sub/${userResponse.token}`;

        const configResponse = (await axios.get<string>(subUrl,
            {headers: {"X-API-KEY": Environment.API_KEY}})).data;

        if (configResponse === "") {
            return Promise.resolve(null);
        }

        return Promise.resolve(subUrl);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function getConfig(msg: Message): Promise<string | null> {
    const fromId = msg.from.id;

    try {
        const userResponse = await getUser(fromId);

        const configResponse =
            await axios.get<string>(`${Environment.BASE_URL}/sub/${userResponse.token}`,
                {headers: {"X-API-KEY": Environment.API_KEY}});

        if (configResponse.data === "") {
            return Promise.resolve(null);
        }

        return Promise.resolve(configResponse.data);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function checkToken(fromId: number, token: string): Promise<boolean> {
    if (!token || !fromId) return Promise.resolve(false);

    try {
        const existsResponse = await axios.get<ApiResponse<boolean>>(`${Environment.BASE_URL}/tokens/${token}/exists`,
            {headers: {"X-API-KEY": Environment.API_KEY}});
        console.log(existsResponse);

        const isTokenExists = existsResponse.data.response;
        if (!isTokenExists) {
            return Promise.resolve(false);
        }

        const tamedResponse = await axios.get<ApiResponse<TokenTamedInfo>>(`${Environment.BASE_URL}/tokens/${token}/tamed`,
            {headers: {"X-API-KEY": Environment.API_KEY}});
        console.log(tamedResponse);

        const tamedInfo = tamedResponse.data.response;
        return Promise.resolve(!tamedInfo.isTamed || tamedInfo.telegramUserId == fromId);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function addToken(token: string): Promise<boolean> {
    if (!token) return Promise.resolve(false);

    try {
        const addResponse = await axios.post<ApiResponse<string>>(`${Environment.BASE_URL}/tokens`,
            {"token": token},
            {headers: {"X-API-KEY": Environment.API_KEY}});

        console.log(addResponse);
        return Promise.resolve(addResponse.data.success);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function addUser(fromId: number, token: string): Promise<boolean> {
    if (!token) return Promise.resolve(false);

    try {
        const addResponse = await axios.post<ApiResponse<string>>(`${Environment.BASE_URL}/users`,
            {"token": token, "telegramUserId": fromId},
            {headers: {"X-API-KEY": Environment.API_KEY}});

        console.log(addResponse);
        return Promise.resolve(addResponse.data.success);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function getUser(fromId: number): Promise<UserModel | null> {
    if (!fromId) return Promise.resolve(null);

    try {
        const userResponse = await axios.get<ApiResponse<UserModel>>(`${Environment.BASE_URL}/users/tgid/${fromId}`,
            {headers: {"X-API-KEY": Environment.API_KEY}});

        console.log(userResponse);
        return Promise.resolve(userResponse.data.response);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function getUsers(): Promise<UserModel[]> {
    try {
        const usersResponse = await axios.get<ApiResponse<UserModel[]>>(`${Environment.BASE_URL}/users`,
            {headers: {"X-API-KEY": Environment.API_KEY}});

        console.log(usersResponse);
        return Promise.resolve(usersResponse.data.response);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function updateUser(fromId: number, model: UpdateUserModel): Promise<boolean> {
    try {
        const currentUser = await getUser(fromId);
        if (!currentUser) return Promise.resolve(false);

        const updateResponse = await axios.patch<ApiResponse<string>>(`${Environment.BASE_URL}/users/${currentUser.id}`,
            {"state": model.state},
            {headers: {"X-API-KEY": Environment.API_KEY}});

        return Promise.resolve(updateResponse.data.success);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function getUserState(fromId: number): Promise<State> {
    try {
        const user = await getUser(fromId);
        if (!user) return State.Token;
        return getEnumKeyByValue(user.state);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

async function setUserState(fromId: number, state: State): Promise<boolean> {
    try {
        const updateResponse = await updateUser(fromId, {state: state.valueOf()});
        return Promise.resolve(updateResponse);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

function isAdmin(msg: Message): boolean {
    return Environment.ADMIN_IDS.includes(msg.from.id);
}

function getEnumKeyByValue(value: number): State | undefined {
    return Object.values(State).includes(value) ? (value as State) : undefined;
}


bot.onText(/\/ae (.+)/, async (msg, match) => {
    if (!isAdmin(msg)) return;
    const chatId = msg.chat.id;
    const resp = eval(match[1]);

    await bot.sendMessage(chatId, resp);
});

bot.onText(/\/users/, async (msg) => {
    if (!isAdmin(msg)) return;
    const chatId = msg.chat.id;

    try {
        const usersResponse = await getUsers();
        await bot.sendMessage(chatId, JSON.stringify(usersResponse, null, 2));
    } catch (e) {
        await bot.sendMessage(chatId, "Произошла ошибка");
    }
});

bot.onText(/\/chats/, async (msg) => {
    if (!isAdmin(msg)) return;
    const chatId = msg.chat.id;

    try {
        const usersResponse = await getUsers();
        const userTelegramIds = usersResponse.map(u => u.telegramId);

        const promises: Promise<Chat>[] = [];

        for (const id of userTelegramIds) {
            promises.push(bot.getChat(id));
        }

        const chats = await Promise.all(promises);
        const simpleChats: SimpleChat[] = [];
        for (const chat of chats) {
            simpleChats.push(
                {
                    id: chat.id,
                    token: usersResponse.find(e => e.telegramId === chat.id).token,
                    firstName: chat.first_name,
                    lastName: chat.last_name,
                    userName: `${chat.username ? `@${chat.username}` : "null"}`
                }
            );
        }

        await bot.sendMessage(chatId, JSON.stringify(simpleChats, null, 2));
    } catch (e) {
        await bot.sendMessage(chatId, "Произошла ошибка");
    }
});

bot.onText(/\/newtoken/, async (msg) => {
    if (!isAdmin(msg)) return;
    const chatId = msg.chat.id;

    const textSplit = msg.text.split(" ");
    const length = (textSplit.length > 1 ? parseInt(textSplit[1], 10) : null) ?? 24;

    const generatedToken = generateRandomString(length);
    if (await addToken(generatedToken)) {
        await bot.sendMessage(chatId,
            `Добавлен новый токен: \`${generatedToken}\`\n\n\`https://t.me/sheltnetbot?start=\``,
            {parse_mode: "MarkdownV2"});
    } else {
        await bot.sendMessage(chatId, "Произошла ошибка.");
    }
});