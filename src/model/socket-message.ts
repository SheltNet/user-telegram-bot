import {
    EventKind,
    FeatureEvent,
    PaymentChangeEvent,
    ExpirationEvent,
    TechnicalEvent,
    TestEvent,
    WarningEvent
} from "./event-kind";

export interface BaseSocketMessage {
    kind: EventKind;
    event: Event;
}

export type Event = TestEvent | ExpirationEvent | TechnicalEvent;

export type SocketEventMessage =
    | { kind: EventKind.TEST, event: TestEvent }
    | { kind: EventKind.EXPIRATION, event: ExpirationEvent }
    | { kind: EventKind.PAYMENT_CHANGE, event: PaymentChangeEvent }
    | { kind: EventKind.TECHNICAL, event: TechnicalEvent }
    | { kind: EventKind.WARNING, event: WarningEvent }
    | { kind: EventKind.FEATURE, event: FeatureEvent };