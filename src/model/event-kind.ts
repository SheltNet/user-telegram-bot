export enum EventKind {
    TEST = "TEST",
    PAYMENT = "PAYMENT",
    PAYMENT_CHANGE = "PAYMENT_CHANGE",
    TECHNICAL = "TECHNICAL",
    WARNING = "WARNING",
    FEATURE = "FEATURE"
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