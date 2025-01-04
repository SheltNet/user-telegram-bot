export interface ApiResponse<T> {
    response: T;
    error: never;
    success: boolean;
}

export interface GetUserByTgIdResponse {
    id: string;
    telegramId: number;
    token: string;
}