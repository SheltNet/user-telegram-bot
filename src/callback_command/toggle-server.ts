import TelegramBot, {CallbackQuery} from "node-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {CallbackPickServers, servers} from "./pick-servers";
import {callbackCommands} from "../index";

export class ToggleServer extends CallbackCommand {

    text = "";
    data = "/toggle_server";

    showError: boolean = false;

    async execute(query: CallbackQuery): Promise<void> {
        const server = query.data.split(" ")[1];
        const pickedServersLength = servers.filter(e => e.picked).length;
        if (pickedServersLength >= 2 && !servers.filter(e => e.name === server)[0].picked) {
            this.showError = true;
        } else {
            this.showError = false;

            const newServers = servers.map(e =>
                ({...e, picked: e.name === server ? !e.picked : e.picked})
            );
            servers.splice(0, servers.length);
            servers.push(...newServers);

            await callbackCommands.find(e => e instanceof CallbackPickServers).execute(query);
        }
    }

    getOptions(query: TelegramBot.CallbackQuery): Partial<TelegramBot.AnswerCallbackQueryOptions> {
        return !this.showError ? {} :
            {
                show_alert: true,
                text: "Вы выбрали максимальное количество серверов!",
                callback_query_id: query.id,
                cache_time: 0
            };
    }
}