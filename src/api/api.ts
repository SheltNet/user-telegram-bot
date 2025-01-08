import {Message} from "node-telegram-bot-api";
import {Environment} from "../environment";
import axios from "axios";
import {ApiResponse, TokenTamedInfo, UpdateUserModel, UserModel} from "../model/responde-models";

export class Api {
    static async getSub(msg: Message): Promise<string | null> {
        const fromId = msg.from.id;

        try {
            const userResponse = await Api.getUser(fromId);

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

    static async getConfig(msg: Message): Promise<string | null> {
        const fromId = msg.from.id;

        try {
            const userResponse = await Api.getUser(fromId);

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

    static async addToken(token: string): Promise<boolean> {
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

    static async addUser(fromId: number, token: string): Promise<boolean> {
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

    static async getUser(fromId: number): Promise<UserModel | null> {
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

    static async getUsers(): Promise<UserModel[]> {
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

    static async updateUser(fromId: number, model: UpdateUserModel): Promise<boolean> {
        try {
            const currentUser = await Api.getUser(fromId);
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

}