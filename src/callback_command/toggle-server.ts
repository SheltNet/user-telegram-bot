import TelegramBot, {CallbackQuery} from "typescript-telegram-bot-api";
import {AnswerCallbackQueryOptions, CallbackCommand} from "../base/callback-command";
import {PickServers, servers} from "./pick-servers";
import {callbackCommands} from "../index";

export class ToggleServer extends CallbackCommand {

    text = "";
    data = "/toggle_server";

    showMaxError: boolean = false;
    showMinError: boolean = false;

    async execute(query: CallbackQuery): Promise<void> {
        const server = query.data.split(" ")[1];
        let pickedServersCount = 0;
        servers.forEach((value) => {
            if (value.picked) pickedServersCount++;
        });

        if (pickedServersCount >= 2 && !(servers.get(server)?.picked ?? false)) {
            this.showMaxError = true;
        } else if (pickedServersCount === 1 && servers.size === 1) {
            this.showMinError = true;
        } else {
            const current = servers.get(server);
            servers.set(server, {...current, picked: !current?.picked});

            await callbackCommands.find(e => e instanceof PickServers).execute(query);
        }
    }

    getOptions(query: TelegramBot.CallbackQuery): AnswerCallbackQueryOptions {
        if (this.showMaxError) {
            return {
                show_alert: true,
                text: "Вы выбрали максимальное количество серверов.",
                callback_query_id: query.id,
                cache_time: 0
            };
        } else if (this.showMinError) {
            return {
                show_alert: true,
                text: "Нельзя не выбрать единственный сервер.",
                callback_query_id: query.id,
                cache_time: 0
            };
        } else {
            return {callback_query_id: ""};
        }
    }
}