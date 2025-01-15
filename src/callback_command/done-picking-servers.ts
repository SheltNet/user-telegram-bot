import TelegramBot, {CallbackQuery} from "node-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {servers} from "./pick-servers";

export class DonePickingServers extends CallbackCommand {

    text = "☑️ Закончить";
    data = "/done_picking";

    async execute(query: CallbackQuery): Promise<void> {
        return Promise.resolve();
    }

    protected getOptions(query: TelegramBot.CallbackQuery): Partial<TelegramBot.AnswerCallbackQueryOptions> {
        const pickedServers: string[] = [];
        servers.forEach((value, key) => {
            if (value.picked) {
                pickedServers.push(`${key} ${value.flag}`);
            }
        });

        return {
            show_alert: true,
            text: pickedServers.length === 0 ? "Серверы не выбраны." : `Выбранные серверы: ${pickedServers.join(", ")}`,
            callback_query_id: query.id,
            cache_time: 0
        };
    }
}