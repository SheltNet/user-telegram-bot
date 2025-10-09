import {
    EventKind,
    FeatureEvent,
    PaymentChangeEvent,
    PaymentEvent,
    TechnicalEvent,
    TestEvent,
    WarningEvent
} from "./event-kind";

export interface BaseSocketMessage {
    kind: EventKind;
    event: Event;
}

export type Event = TestEvent | PaymentEvent | TechnicalEvent;

export type SocketEventMessage =
    | { kind: EventKind.TEST, event: TestEvent }
    | { kind: EventKind.PAYMENT, event: PaymentEvent }
    | { kind: EventKind.PAYMENT_CHANGE, event: PaymentChangeEvent }
    | { kind: EventKind.TECHNICAL, event: TechnicalEvent }
    | { kind: EventKind.WARNING, event: WarningEvent }
    | { kind: EventKind.FEATURE, event: FeatureEvent };