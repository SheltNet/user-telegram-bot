import {CallbackQuery} from "node-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {CallbackPickServers, servers} from "./pick-servers";
import {callbackCommands} from "../index";

export class RefreshServers extends CallbackCommand {
    text = null;
    data = "/refresh_servers";

    async execute(query: CallbackQuery): Promise<void> {
        const newServers =
            servers.map(e => ({...e, picked: false}));

        servers.splice(0, servers.length);
        servers.push(...newServers);

        await callbackCommands.find(e => e instanceof CallbackPickServers).execute(query);
    }
}