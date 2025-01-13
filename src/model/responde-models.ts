export interface ApiResponse<T> {
    response: T;
    error: never;
    success: boolean;
}

export interface UserModel {
    id: string;
    telegramId: number;
    token: string;
    state: number;
}

export interface UpdateUserModel {
    token?: string;
    state?: number;
}

export interface TokenTamedInfo {
    isTamed: boolean;
    telegramUserId: number;
}

export interface AddClientResponse {
    clientId: string;
    clientSub: string;
}