import {InlineKeyboardMarkup, Message} from "typescript-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {getUserState, ignore} from "../util/utils";
import {Api} from "../api/api";
import {bot, chatCommands} from "../index";
import {TextMenu} from "./menu";
import {UserStatus} from "../model/user-status";
import {Menu} from "../callback_command/menu";
import {AxiosError} from "axios";
import {ApiError} from "../model/api-response";

export class Start extends ChatCommand {
    regexp = /\/start/;

    private homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new Menu().asButton()]]};

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        try {
            const currentState = await getUserState(fromId);

            const textSplit = msg.text.split(" ");
            const token = textSplit.length == 1 ? null : textSplit[1];

            switch (currentState) {
                case UserStatus.NOT_REGISTERED:
                    if (!token) {
                        console.error(`User with id ${fromId} tried to start without token`);
                        return;
                    }

                    await this.registerUser(token, msg);
                    break;
                case UserStatus.ACTIVE:
                    if (token) {
                        if (token === "pay") {
                            // await chatCommands.find(e => e instanceof TextPay).execute(msg);
                            return;
                        }

                        await this.registerUser(token, msg);
                        return;
                    }

                    await bot.sendMessage({chat_id: chatId, text: "Здравствуйте!"});
                    await chatCommands.find(e => e instanceof TextMenu).execute(msg);
                    break;
                case UserStatus.DISABLED:
                    await chatCommands.find(e => e instanceof TextMenu).execute(msg);
                    break;
                case UserStatus.EXPIRED:
                    await chatCommands.find(e => e instanceof TextMenu).execute(msg);
                    break;
                default:
                    console.error(`Unrecognized user with id ${fromId}`);
                    break;
            }
        } catch (e) {
            console.error(e);
            await bot.sendMessage({
                    chat_id: chatId,
                    text: "Произошла ошибка.",
                    reply_markup: this.homeMarkup
                }
            ).catch(ignore);
        }
    }

    private async registerUser(token: string, msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        let userId: string | null;

        try {
            const registerResponse = await Api.registerUser(fromId, token);
            if (!registerResponse) {
                console.log("registerResponse is null. Aborting registration...");

                await bot.sendMessage({
                    chat_id: chatId,
                    text: "Произошла ошибка."
                }).catch(ignore);
                return;
            }

            userId = registerResponse.userId;
        } catch (e) {
            console.error(e);
            if (e instanceof AxiosError) {
                const error: ApiError = e.response.data.error;

                await bot.sendMessage({
                    chat_id: chatId,
                    text: this.getRegisterErrorText(error.code)
                }).catch(ignore);
            }

            return;
        }

        const user = await Api.getUser(userId);
        if (!user) {
            await bot.sendMessage({chat_id: chatId, text: "Произошла ошибка.", reply_markup: this.homeMarkup});
            return;
        }

        await bot.sendMessage({chat_id: chatId, text: "Вы успешно зарегистрированы!"});
        await chatCommands.find(e => e instanceof TextMenu).execute(msg);
    }

    private getRegisterErrorText(code: number): string {
        switch (code) {
            case 404:
                return "Инвайт-код не найден.";
            case 409:
                return "Инвайт-код уже был активирован.";
            case 410:
                return "Инвайт-код более недействителен.";
            default:
                return "Произошла ошибка.";
        }
    }
}