export enum EventKind {
    TEST = "TEST",
    EXPIRATION = "EXPIRATION",
    EXHAUSTION = "EXHAUSTION",
    PAYMENT_CHANGE = "PAYMENT_CHANGE",
    TECHNICAL = "TECHNICAL",
    WARNING = "WARNING",
    FEATURE = "FEATURE"
}

export interface TestEvent {
    userId: number;
    message: string;
}

export interface ExpirationEvent {
    userId: number;
    days: number;
}

export interface ExhaustionEvent {
    userId: number;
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