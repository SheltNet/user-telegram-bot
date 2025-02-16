import {EventKind, PaymentNotificationEvent, TechnicalEvent, TestEvent} from "./event-kind";

export interface BaseSocketMessage {
    kind: EventKind;
    event: Event;
}

export type Event = TestEvent | PaymentNotificationEvent | TechnicalEvent;

export type SocketEventMessage =
    | { kind: EventKind.Test, event: TestEvent }
    | { kind: EventKind.PaymentNotification, event: PaymentNotificationEvent }
    | { kind: EventKind.Technical, event: TechnicalEvent };