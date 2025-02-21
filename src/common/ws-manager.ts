import {Environment} from "./environment";
import WebSocket from "ws";
import {SocketEventMessage} from "../model/socket-message";
import {EventKind} from "../model/event-kind";
import {ignore} from "../util/utils";
import {bot} from "../index";
import {Menu} from "../callback_command/menu";
import {Payment} from "../callback_command/payment";

export class WSManager {

    private wsHost = Environment.BASE_URL.replace("https://", "");
    private ws: WebSocket;
    private interval: NodeJS.Timeout;
    private static instance: WSManager;

    static get(): WSManager {
        if (!WSManager.instance) {
            WSManager.instance = new WSManager();
        }

        return WSManager.instance;
    }

    init() {
        this.ws = new WebSocket(`wss://${this.wsHost}/ws`);
        this.start(this.ws);

        if (this.interval) {
            this.stopInterval();
        }

        this.interval = setInterval(() => {
            const wsState = this.ws.readyState;

            if (wsState == WebSocket.CLOSED) {
                console.log("WebSocket connection closed. Re-init...");
                this.init();
            }
        }, 5000);
    }

    start(ws: WebSocket) {
        ws.on("error", async (e) => {
            console.error("WebSocket Error: %s", e);
        });

        ws.on("close", async (code) => {
            console.log("WebSocket connection closed. Code: %s", code);
            if (code == 1000) {
                this.stopInterval();
            }
        });

        ws.on("open", async () => {
            console.log(`WebSocket Connected on address ${this.wsHost}`);
        });

        ws.on("message", async (msg) => {
            console.log("WebSocket received message: %s", msg);

            if (msg instanceof Buffer) {
                await this.handleWebSocketMessage(msg);
            }
        });
    }

    send(msg: string) {
        this.ws.send(msg);
    }

    private async handleWebSocketMessage(rawMessage: Buffer) {
        try {
            const msg: SocketEventMessage = JSON.parse(rawMessage.toString());

            const menuButton = new Menu().asButton();
            const paymentButton = new Payment().asButton();

            switch (msg.kind) {
                case EventKind.Test:
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: msg.event.message
                        }
                    ).catch(ignore); // TODO: don't ignore
                    break;
                case EventKind.Payment:
                    const paymentMessage = `💸 Необходимо произвести оплату ${this.getProperDaysText(msg.event.days)}.`;
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: paymentMessage,
                            reply_markup: {
                                inline_keyboard: [
                                    [paymentButton],
                                    [menuButton]
                                ]
                            }
                        }
                    ).catch(ignore); // TODO: don't ignore
                    break;
                case EventKind.PaymentChange:
                    await bot.sendMessage({
                            chat_id: msg.event.userId,
                            text: msg.event.message,
                            reply_markup: {
                                inline_keyboard: [
                                    [paymentButton],
                                    [menuButton]
                                ]
                            }
                        }
                    ).catch(ignore); // TODO: don't ignore
                    break;
                case EventKind.Technical:
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: msg.event.message
                        }
                    ).catch(ignore); // TODO: don't ignore
                    break;
                case EventKind.Warning:
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: msg.event.message
                        }
                    ).catch(ignore); // TODO: don't ignore
                    break;
                case EventKind.Feature:
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: msg.event.message,
                            reply_markup: {inline_keyboard: [[menuButton]]}
                        }
                    ).catch(ignore); // TODO: don't ignore
                    break;
            }
        } catch (e) {
            console.error(e);
        }
    }

    private getProperDaysText(days: number): string {
        if (days === 0) return "сегодня";
        if (days === 1) return "завтра";

        const mod10 = days % 10;
        const mod100 = days % 100;

        if (mod10 === 1 && mod100 !== 11) {
            return `через ${days} день`;
        } else if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) {
            return `через ${days} дня`;
        } else {
            return `через ${days} дней`;
        }
    }

    private stopInterval() {
        clearInterval(this.interval);
        this.interval = null;
    }
}