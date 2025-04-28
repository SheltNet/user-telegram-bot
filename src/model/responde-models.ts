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
    paymentDay: number;
    notifyDays?: string;
    showQrCode: boolean;
    price?: number;
    additionalPaymentInfo?: string;
}

export interface UpdateUserModel {
    token?: string;
    state?: number;
    notifyDays?: string;
    showQrCode?: boolean;
}

export interface TokenInfo {
    telegramUserId?: number | null;
    type: number;
}

export interface AddClientResponse {
    clientId: string;
    clientSub: string;
}

export interface ServerModel {
    id: string;
    locationIndex: number;
    url: string;
    name: string;
    port: number;
    path: string;
    subsPort: number;
    subsPath: string;
}

export interface ClientInfoModel {
    expireTime?: number;
    totalDownloadedBytes: number;
    totalUploadedBytes: number;
}