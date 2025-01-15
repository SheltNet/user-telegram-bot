import {Environment} from "../common/environment";
import axios from "axios";
import {
    AddClientResponse,
    ApiResponse,
    ClientInfoModel,
    ServerModel,
    TokenInfo,
    UpdateUserModel,
    UserModel
} from "../model/responde-models";

export class Api {
    static async getSub(fromId: number): Promise<string | null> {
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

    static async getConfig(fromId: number): Promise<string | null> {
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

    static async addToken(token: string, type: number): Promise<boolean> {
        if (!token) return Promise.resolve(false);

        try {
            const addResponse = await axios.post<ApiResponse<string>>(`${Environment.BASE_URL}/tokens`,
                {"token": token, "type": type},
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

    static async getServers(): Promise<ServerModel[]> {
        try {
            const serversResponse = await axios.get<ApiResponse<ServerModel[]>>(`${Environment.BASE_URL}/servers`,
                {headers: {"X-API-KEY": Environment.API_KEY}});

            console.log(serversResponse);
            return Promise.resolve(serversResponse.data.response);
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

    static async getUserInfo(token: string): Promise<ClientInfoModel> {
        try {
            const infoResponse = await axios.get<ApiResponse<ClientInfoModel>>(`${Environment.BASE_URL}/inbounds/clients/${token}/info`,
                {headers: {"X-API-KEY": Environment.API_KEY}});

            console.log(infoResponse);
            return Promise.resolve(infoResponse.data.response);
        } catch (e) {
            console.error(e);
            return Promise.reject(e);
        }
    }

    static async getOnlineUsers(): Promise<UserModel[]> {
        try {
            const onlineResponse = await axios.post<ApiResponse<string[]>>(`${Environment.BASE_URL}/inbounds/online`,
                {"serverId": Environment.POPULAR_SERVER_ID},
                {headers: {"X-API-KEY": Environment.API_KEY}});

            const tokens = onlineResponse.data.response;
            if (tokens.length === 0) {
                return Promise.resolve([]);
            }

            const users: UserModel[] = [];
            const promises: Promise<void>[] = [];
            tokens.forEach(token => {
                promises.push(
                    axios.get<ApiResponse<TokenInfo>>(`${Environment.BASE_URL}/tokens/${token}/info`,
                        {headers: {"X-API-KEY": Environment.API_KEY}})
                        .then((response) => response.data.response)
                        .then(r => {
                            users.push({
                                id: "",
                                token: token,
                                state: 50,
                                telegramId: r.telegramUserId
                            });
                        })
                );
            });

            await Promise.all(promises);
            return Promise.resolve(users);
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

    static async addInbound(serverId: string, token: string): Promise<string | null> {
        if (!token) return Promise.resolve(null);

        try {
            const addResponse = await axios.post<ApiResponse<AddClientResponse>>(`${Environment.BASE_URL}/inbounds`,
                {"userToken": token, "serverIds": [serverId]},
                {headers: {"X-API-KEY": Environment.API_KEY}});

            return Promise.resolve(addResponse.data.response[0].clientSub);
        } catch (e) {
            console.error(e);
            return Promise.reject(e);
        }
    }

    static async createSubscription(userToken: string, subscription: string): Promise<string | null> {
        if (!userToken || !subscription) return Promise.resolve(null);

        try {
            const createResponse = await axios.post<ApiResponse<string>>(`${Environment.BASE_URL}/subscriptions`,
                {"userToken": userToken, "subscription": subscription},
                {headers: {"X-API-KEY": Environment.API_KEY}});

            return Promise.resolve(createResponse.data.response);
        } catch (e) {
            console.error(e);
            return Promise.reject(e);
        }
    }
}