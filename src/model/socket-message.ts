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
    | { kind: EventKind.Test, event: TestEvent }
    | { kind: EventKind.Payment, event: PaymentEvent }
    | { kind: EventKind.PaymentChange, event: PaymentChangeEvent }
    | { kind: EventKind.Technical, event: TechnicalEvent }
    | { kind: EventKind.Warning, event: WarningEvent }
    | { kind: EventKind.Feature, event: FeatureEvent };