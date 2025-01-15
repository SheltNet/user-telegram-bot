import {UserState} from "../model/user-state";
import {Api} from "../api/api";
import axios from "axios";
import {ApiResponse, TokenInfo} from "../model/responde-models";
import {Environment} from "../common/environment";
import {ChatCommand} from "../base/chat-command";
import {CallbackCommand} from "../base/callback-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message, User} from "node-telegram-bot-api";
import {Key} from "../callback_command/key";
import {PickServers} from "../callback_command/pick-servers";
import {Register} from "../callback_command/register";
import {NewToken} from "../callback_command/new-token";
import {NewAdvancedToken} from "../callback_command/new-advanced-token";
import {Users} from "../callback_command/users";
import {Chats} from "../callback_command/chats";
import {Online} from "../callback_command/online";
import {Refresh} from "../callback_command/refresh";
import {Menu} from "../callback_command/menu";
import {Payment} from "../callback_command/payment";
import {Stats} from "../callback_command/stats";

export const ignore = () => {
};

export function generateRandomString(length?: number, charSet?: string): string {
    if (!length) return "";

    const characters = charSet || "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        result += characters[randomIndex];
    }
    return result;
}

export async function getUserState(fromId: number): Promise<UserState> {
    try {
        const user = await Api.getUser(fromId);
        if (!user) return UserState.Token;
        return getEnumKeyByValue(user.state);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

export async function setUserState(fromId: number, state: UserState): Promise<boolean> {
    try {
        const updateResponse = await Api.updateUser(fromId, {state: state.valueOf()});
        return Promise.resolve(updateResponse);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

export function getEnumKeyByValue(value: number): UserState | undefined {
    return Object.values(UserState).includes(value) ? (value as UserState) : undefined;
}

export async function checkToken(fromId: number, token: string): Promise<TokenInfo | null> {
    if (!token || !fromId) return Promise.resolve(null);

    try {
        const existsResponse = await axios.get<ApiResponse<boolean>>(`${Environment.BASE_URL}/tokens/${token}/exists`,
            {headers: {"X-API-KEY": Environment.API_KEY}});
        console.log(existsResponse);

        const isTokenExists = existsResponse.data.response;
        if (!isTokenExists) {
            return Promise.resolve(null);
        }

        const infoResponse = await axios.get<ApiResponse<TokenInfo>>(`${Environment.BASE_URL}/tokens/${token}/info`,
            {headers: {"X-API-KEY": Environment.API_KEY}});
        console.log(infoResponse);

        const info = infoResponse.data.response;
        const validToken = !info.telegramUserId || info.telegramUserId == fromId;
        if (!validToken) return Promise.resolve(null);

        return Promise.resolve(info);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

export function searchChatCommand(commands: ChatCommand[], text: string): ChatCommand | null {
    for (let i = 0; i < commands.length; i++) {
        const command = commands[i];
        if (command.regexp.test(text)) {
            return command;
        }
    }
}

export function searchCallbackCommand(commands: CallbackCommand[], data: string): CallbackCommand | null {
    for (let i = 0; i < commands.length; i++) {
        const command = commands[i];
        if (!command.data) continue;
        if (data.startsWith(command.data)) {
            return command;
        }
    }
}

export function generateMenuMarkup(fromId: number, state: UserState): InlineKeyboardMarkup {
    const inlineKeyboard: InlineKeyboardButton[][] = [];

    if (state.valueOf() == UserState.Done.valueOf()) {
        inlineKeyboard.push([new Key().asButton(), new Payment().asButton()]);
        inlineKeyboard.push([new Stats().asButton()]);
    }

    if (state.valueOf() == UserState.PickServers.valueOf()) {
        inlineKeyboard.push([new PickServers().asButton()]);
    }

    if (state.valueOf() == UserState.Token.valueOf()) {
        inlineKeyboard.push([new Register().asButton()]);
    }

    inlineKeyboard.push([new Refresh(null, new Menu().data).asButton()]);

    if (Environment.ADMIN_IDS.includes(fromId)) {
        inlineKeyboard.push(
            [{text: "______________________________", callback_data: "..."}],
            [new NewToken().asButton()],
            [new NewAdvancedToken().asButton()],
            [
                new Users().asButton(),
                new Chats().asButton(),
                new Online().asButton()
            ],
        );
    }

    return {inline_keyboard: inlineKeyboard};
}

export function getFlagByLocationIndex(index: number): string {
    switch (index) {
        case 1:
            return "🇩🇪";
        case 2:
            return "🇫🇮";
        default:
            return "";
    }
}

export function buildSimpleQuery(message: Message, data?: string, id?: string, from?: User): CallbackQuery {
    return {
        chat_instance: "",
        from: from,
        id: id,
        message: message,
        data: data
    };
}