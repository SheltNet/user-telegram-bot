/* eslint-disable no-unused-vars */
export enum EventKind {
    Test = "test",
    Payment = "payment",
    PaymentChange = "payment_change",
    Technical = "technical",
    Warning = "warning",
    Feature = "feature",
}

export interface TestEvent {
    userId: number;
    message: string;
}

export interface PaymentEvent {
    userId: number;
    days: number;
}

export interface PaymentChangeEvent {
    userId: number;
    message: string;
}

export interface TechnicalEvent {
    userId: number;
    message: string;
}

export interface WarningEvent {
    userId: number;
    message: string;
}

export interface FeatureEvent {
    userId: number;
    message: string;
}