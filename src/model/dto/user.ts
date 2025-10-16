import {UserStatus} from "../user-status";

export interface UserDto {
    id: string;
    telegramId: number;
    title?: string;
    status: UserStatus;
    createdAt: number;
    registeredAt: number;
    updatedAt?: number;
    expiredAt?: number;
    totalTraffic?: number;
    download: number;
    upload: number;
    paying: boolean;
    notifyDays?: string;
    showQrCode: boolean;
    additionalPaymentInfo?: string;
}

export interface UserRegisteredResponse {
    userId: string;
}