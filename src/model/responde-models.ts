export interface ApiResponse<T> {
    response: T;
    error: never;
    success: boolean;
}

export interface UserModel {
    id: string;
    telegramId: number;
    token: string;
}

export interface TokenTamedInfo {
    isTamed: boolean;
    telegramUserId: number;
}