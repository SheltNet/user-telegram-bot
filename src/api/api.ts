import {Environment} from "../common/environment";
import axios from "axios";
import {ApiResponse,} from "../model/api-response";
import {UserDto, UserRegisteredResponse} from "../model/dto/user";

export class Api {

    static async getUserByTelegramId(fromId: number): Promise<UserDto | null> {
        if (!fromId) return Promise.resolve(null);

        try {
            const userResponse =
                await axios.get<ApiResponse<UserDto>>(`${Environment.API_URL}/users/tgId/${fromId}`,
                    {headers: {"Authorization": `Bearer ${Environment.API_KEY}`}});
            console.log(userResponse);
            return Promise.resolve(userResponse.data.response);
        } catch (e) {
            console.error(e);
            return Promise.reject(e);
        }
    }

    static async getUser(userId: string): Promise<UserDto | null> {
        if (!userId) return Promise.resolve(null);

        try {
            const userResponse =
                await axios.get<ApiResponse<UserDto>>(`${Environment.API_URL}/users/${userId}`,
                    {headers: {"Authorization": `Bearer ${Environment.API_KEY}`}});
            console.log(userResponse);
            return Promise.resolve(userResponse.data.response);
        } catch (e) {
            console.error(e);
            return Promise.reject(e);
        }
    }

    static async registerUser(fromId: number, token: string): Promise<UserRegisteredResponse> {
        if (!fromId || !token) return Promise.resolve(null);

        try {
            const registerResponse =
                await axios.post<ApiResponse<UserRegisteredResponse>>(`${Environment.API_URL}/users/register`,
                    {"inviteToken": token, "tgId": fromId},
                    {headers: {"Authorization": `Bearer ${Environment.API_KEY}`}});
            console.log(registerResponse);
            return Promise.resolve(registerResponse.data.response);
        } catch (e) {
            console.error(e);
            return Promise.reject(e);
        }
    }

    static async updateUserSettings(
        userId: string,
        settings: {
            showQrCode?: boolean,
            notifyDays?: string
        }
    ): Promise<boolean> {
        if (!userId || !settings) return Promise.resolve(false);

        try {
            const updateUserResponse =
                await axios.patch(`${Environment.API_URL}/users/${userId}`,
                    settings,
                    {headers: {"Authorization": `Bearer ${Environment.API_KEY}`}});
            console.log(updateUserResponse);
            return Promise.resolve(updateUserResponse.data.response);
        } catch (e) {
            console.error(e);
            return Promise.reject(e);
        }
    }

    static async updateUserExpiredAt(
        userId: string,
        expiredAt: string
    ): Promise<boolean> {
        if (!userId || !expiredAt) return Promise.resolve(false);

        try {
            const updateUserExpiredAtResponse =
                await axios.post(`${Environment.API_URL}/users/${userId}/expiredAt`,
                    {expiredAt: expiredAt},
                    {headers: {"Authorization": `Bearer ${Environment.API_KEY}`}});
            console.log(updateUserExpiredAtResponse);
            return Promise.resolve(updateUserExpiredAtResponse.data.response);
        } catch (e) {
            console.error(e);
            return Promise.reject(e);
        }
    }
}