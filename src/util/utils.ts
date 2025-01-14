import {UserState} from "../model/user-state";
import {Api} from "../api/api";
import axios from "axios";
import {ApiResponse, TokenInfo} from "../model/responde-models";
import {Environment} from "../common/environment";
import {ChatCommand} from "../model/chat-command";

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

export function searchCommand(commands: ChatCommand[], text: string): ChatCommand | null {
    for (let i = 0; i < commands.length; i++) {
        const command = commands[i];
        if (!command.regexp) continue;
        if (command.regexp.test(text)) {
            return command;
        }
    }
}