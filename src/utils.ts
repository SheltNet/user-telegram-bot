import {State} from "./state";
import {Api} from "./api/api";
import axios from "axios";
import {ApiResponse, TokenTamedInfo} from "./model/responde-models";
import {Environment} from "./environment";
import {ChatCommand} from "./model/chat-command";

export function generateRandomString(length?: number, charSet?: string, withPrefix?: boolean): string {
    if (!length) return "";

    const characters = charSet || "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz012356789";
    let result = "";
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        result += characters[randomIndex];
    }
    return result + withPrefix ? "4" : "";
}

export async function getUserState(fromId: number): Promise<State> {
    try {
        const user = await Api.getUser(fromId);
        if (!user) return State.Token;
        return getEnumKeyByValue(user.state);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

export async function setUserState(fromId: number, state: State): Promise<boolean> {
    try {
        const updateResponse = await Api.updateUser(fromId, {state: state.valueOf()});
        return Promise.resolve(updateResponse);
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

export function getEnumKeyByValue(value: number): State | undefined {
    return Object.values(State).includes(value) ? (value as State) : undefined;
}

export async function checkToken(fromId: number, token: string): Promise<boolean> {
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

export function searchCommand(commands: ChatCommand[], text: string): ChatCommand | null {
    for (let i = 0; i < commands.length; i++) {
        const command = commands[i];
        if (!command.regexp) continue;
        if (command.regexp.test(text)) {
            return command;
        }
    }
}