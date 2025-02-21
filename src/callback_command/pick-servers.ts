import TelegramBot, {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {bot} from "../index";
import {AnswerCallbackQueryOptions, CallbackCommand} from "../base/callback-command";
import {getFlagByLocationIndex, ignore} from "../util/utils";
import {ToggleServer} from "./toggle-server";
import {Menu} from "./menu";
import {Refresh} from "./refresh";
import {RefreshServers} from "./refresh-servers";
import {Api} from "../api/api";
import {DonePickingServers} from "./done-picking-servers";

// export const testServers = [
//     {name: "deu1", flag: "🇩🇪", picked: false},
//     {name: "fin1", flag: "🇫🇮", picked: false},
//     {name: "tur1", flag: "🇹🇷", picked: false},
//     {name: "arg1", flag: "🇦🇷", picked: false},
//     {name: "rus1", flag: "🇷🇺", picked: false},
// ];

export const servers: Map<string, ServerPresentationModel> = new Map();

export interface ServerPresentationModel {
    flag: string;
    picked: boolean;
}

export class PickServers extends CallbackCommand {

    text = "♻️ Выбрать серверы";
    data = "/pick_servers";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const messageId = query.message.message_id;
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new Menu().asButton()]]};

        const topPartMarkup: InlineKeyboardButton[] = [
            new Menu().asButton(),
            Refresh.withData(new RefreshServers().data).asButton(),
            {
                text: "📍 Ближайший",
                callback_data: "/pick_closest"
            }
        ];
        const fullArray = [topPartMarkup];

        try {
            const loadedServers = await Api.getServers();
            loadedServers.forEach((server) => {
                servers.set(server.name, {
                    flag: getFlagByLocationIndex(server.locationIndex),
                    picked: servers.get(server.name)?.picked ?? loadedServers.length === 1,
                });
            });

            const markupServers: InlineKeyboardButton[] = [];
            servers.forEach((value, key) => {
                markupServers.push(
                    {
                        text: `${key} ${value.flag} ${value.picked ? "✅" : ""}`,
                        callback_data: `${new ToggleServer().data} ${key}`
                    }
                );
            });

            let i = 0;
            while (i < markupServers.length) {
                const tempArray = [markupServers[i]];
                if (i + 1 <= markupServers.length - 1) {
                    if (i + 2 == markupServers.length - 1) {
                        tempArray.push(markupServers[i + 1]);
                        tempArray.push(markupServers[i + 2]);
                        i += 1;
                    } else {
                        tempArray.push(markupServers[i + 1]);
                    }
                }

                fullArray.push(tempArray);
                i += 2;
            }

            fullArray.push([new DonePickingServers().asButton()]);

            const fullMarkup: InlineKeyboardMarkup = {inline_keyboard: fullArray};
            const text = "Выберите подходящие Вам серверы";

            await bot.editMessageText(
                {
                    text: text,
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: fullMarkup
                }
            ).catch(ignore);
        } catch (e) {
            console.error(e);
            await bot.editMessageText(
                {
                    text: "Произошла ошибка",
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }

    getOptions(query: TelegramBot.CallbackQuery): AnswerCallbackQueryOptions | null {
        return {
            callback_query_id: query.id,
            cache_time: 0
        };
    }
}