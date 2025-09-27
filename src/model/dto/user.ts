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
    paymentDay: number;
    notifyDays?: string;
    showQrCode: boolean;
    price?: number;
    additionalPaymentInfo?: string;
}

export interface UserRegisteredResponse {
    userId: string;
}