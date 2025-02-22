import {InlineKeyboardMarkup, Message} from "typescript-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {checkToken, getUserState, ignore, setUserState} from "../util/utils";
import {UserState} from "../model/user-state";
import {Api} from "../api/api";
import {bot, chatCommands} from "../index";
import {TextMenu} from "./menu";
import {Environment} from "../common/environment";
import {TokenType} from "../model/token-type";
import {Menu} from "../callback_command/menu";
import {TextKey} from "./key";
import {TextPickServers} from "./pick-servers";

export class Start extends ChatCommand {
    regexp = /\/start/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;
        const fromId = msg.from.id;

        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new Menu().asButton()]]};

        try {
            const currentState = await getUserState(fromId);
            if (currentState.valueOf() >= UserState.Registered.valueOf()) {
                await bot.sendMessage({chat_id: chatId, text: "Здравствуйте!"});
                await chatCommands.find(e => e instanceof TextMenu).execute(msg);
                return;
            }

            await bot.sendMessage({chat_id: chatId, text: "Здравствуйте!"});

            const textSplit = msg.text.split(" ");
            const token = textSplit.length == 1 ? null : textSplit[1];

            if (token) {
                const tokenInfo = await checkToken(fromId, token);
                if (!tokenInfo) {
                    await bot.sendMessage({chat_id: chatId, text: "Неправильный токен.", reply_markup: homeMarkup});
                    return;
                }

                const user = await Api.getUser(fromId);
                if (!user) {
                    if (!await Api.addUser(fromId, token)) {
                        await bot.sendMessage({chat_id: chatId, text: "Произошла ошибка.", reply_markup: homeMarkup});
                        return;
                    }
                }

                await setUserState(fromId, UserState.Registered);
                const message = await bot.sendMessage({chat_id: chatId, text: "Вы успешно зарегистрированы!"});

                if (tokenInfo.type == TokenType.Simple.valueOf()) {
                    const sub = await Api.addInbound(Environment.POPULAR_SERVER_ID, token);
                    await Api.createSubscription(token, sub);
                    await setUserState(fromId, UserState.Done);
                    await chatCommands.find(e => e instanceof TextKey).execute(msg);
                } else if (tokenInfo.type == TokenType.Advanced.valueOf()) {
                    await setUserState(fromId, UserState.PickServers);
                    await chatCommands.find(e => e instanceof TextPickServers).execute(message);
                }
            } else {
                await bot.sendMessage(
                    {
                        chat_id: chatId,
                        text: "Для регистрации отправьте мне свой токен доступа.",
                        reply_markup: homeMarkup
                    }
                );
            }
        } catch (e) {
            console.error(e);
            await bot.sendMessage({
                    chat_id: chatId,
                    text: "Произошла ошибка.",
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}