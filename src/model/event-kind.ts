/* eslint-disable no-unused-vars */
export enum EventKind {
    Test = "test",
    PaymentNotification = "payment_notification",
    Technical = "technical"
}

export interface TestEvent {
    testMessage: string;
}

export interface PaymentNotificationEvent {
    userId: number;
    days: number;
}

export interface TechnicalEvent {
    message: string;
}