import {Environment} from "./environment";
import WebSocket from "ws";
import {SocketEventMessage} from "../model/socket-message";
import {EventKind} from "../model/event-kind";
import {bot} from "../index";
import {Menu} from "../callback_command/menu";
import {ClientRequest, IncomingMessage} from "http";
import {formatDaysFull} from "../util/utils";
import {Prices} from "../callback_command/prices";

export class WSManager {

    private wsHost: string | null = Environment.WS_URL;
    private ws: WebSocket;
    private interval: NodeJS.Timeout;
    private static instance: WSManager;
    private isAlive = false;
    private pingInterval?: NodeJS.Timeout;

    static get(): WSManager {
        if (!WSManager.instance) {
            WSManager.instance = new WSManager();
        }

        return WSManager.instance;
    }

    init() {
        if (!this.wsHost) {
            console.log("WS_URL is not initialized. WebSockets will not be used.");
            return;
        }
        this.ws = new WebSocket(this.wsHost, {handshakeTimeout: 5000});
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
            clearInterval(this.pingInterval);
            if (code == 1000) {
                this.stopInterval();
            }
        });

        ws.on("open", async () => {
            console.log(`WebSocket Connected on address ${this.wsHost}`);
            this.isAlive = true;

            this.pingInterval = setInterval(() => {
                if (!this.isAlive) {
                    console.log("No pong received, terminating socket");
                    this.ws.terminate();
                    clearInterval(this.pingInterval);
                    return;
                }

                this.isAlive = false;
                this.ws.ping();
            }, 15000);
        });

        ws.on("unexpected-response", async (request: ClientRequest, response: IncomingMessage) => {
            console.log("WebSocket received unexpected response: %s", response);
        });

        ws.on("redirect", async (url: string) => {
            console.log("WebSocket redirect: %s", url);
        });

        ws.on("ping", async (data: Buffer) => {
            // console.log("WebSocket ping: %s", data);
        });

        ws.on("pong", async (data: Buffer) => {
            // console.log("WebSocket pong: %s", data);
            this.isAlive = true;
        });

        ws.on("upgrade", async (request: IncomingMessage) => {
            console.log("WebSocket upgrade: %s", request);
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
            const paymentButton = new Prices().asButton();

            switch (msg.kind) {
                case EventKind.TEST:
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: msg.event.message
                        }
                    ).catch(console.error);
                    break;
                case EventKind.EXPIRATION:
                    const paymentDays = msg.event.days;
                    const paymentMessage =
                        paymentDays === -1 ? "⚠️ Ваша подписка истекла." :
                            `⚠️ Ваша подписка истечёт ${
                                paymentDays === 0 ? "сегодня" : paymentDays === 1 ? "завтра" :
                                    `через ${formatDaysFull(paymentDays)}`
                            }.`;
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
                    ).catch(console.error);
                    break;
                case EventKind.EXHAUSTION:
                    const exhaustionMessage = "⚠️ Ваш трафик закончился.";
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: exhaustionMessage,
                            reply_markup: {
                                inline_keyboard: [
                                    [menuButton]
                                ]
                            }
                        }
                    ).catch(console.error);
                    break;
                case EventKind.PAYMENT_CHANGE:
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
                    ).catch(console.error);
                    break;
                case EventKind.TECHNICAL:
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: msg.event.message
                        }
                    ).catch(console.error);
                    break;
                case EventKind.WARNING:
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: msg.event.message
                        }
                    ).catch(console.error);
                    break;
                case EventKind.FEATURE:
                    await bot.sendMessage(
                        {
                            chat_id: msg.event.userId,
                            text: msg.event.message
                        }
                    ).catch(console.error);
                    break;
            }
        } catch (e) {
            console.error(e);
        }
    }

    private stopInterval() {
        clearInterval(this.interval);
        this.interval = null;
    }
}