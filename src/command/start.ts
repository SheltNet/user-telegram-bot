import {Message} from "node-telegram-bot-api";
import {ChatCommand} from "../model/chat-command";
import {checkToken, getUserState, setUserState} from "../utils";
import {State} from "../state";
import {UserModel} from "../model/responde-models";
import {Api} from "../api/api";
import {bot} from "../index";

export class Start extends ChatCommand {
    regexp = /\/start/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const currentState = await getUserState(fromId);
        if (currentState.valueOf() >= State.Registered.valueOf()) {
            // TODO: show help message
            await bot.sendMessage(chatId, "Заглушка для иформационного сообщения.");
            return;
        }

        await bot.sendMessage(chatId, "Здравствуйте!");

        const textSplit = msg.text.split(" ");
        const token = textSplit.length > 2 ? null : textSplit[1];

        if (token) {
            const tokenIsValid = await checkToken(fromId, token);
            if (tokenIsValid) {
                let user: UserModel;

                try {
                    user = await Api.getUser(fromId);
                } catch (e) {
                    await bot.sendMessage(chatId, "Произошла ошибка.");
                    return;
                }

                if (!user) {
                    if (!await Api.addUser(fromId, token)) {
                        await bot.sendMessage(chatId, "Произошла ошибка.");
                        return;
                    }
                }

                await setUserState(fromId, State.Registered);
                await bot.sendMessage(chatId, "Вы успешно зарегистрированы!");

                // TODO: short about message
            } else {
                await bot.sendMessage(chatId, "Неправильный токен.");
            }
        } else {
            await bot.sendMessage(
                chatId,
                "Для регистрации отправьте мне свой токен доступа."
            );
        }
    }
}