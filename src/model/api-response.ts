export interface ApiResponse<T> {
    response: T;
    error: never;
    success: boolean;
}

export interface ApiError {
    code: number;
    message: string;
}