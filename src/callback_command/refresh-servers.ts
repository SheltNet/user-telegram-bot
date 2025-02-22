import {CallbackQuery} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {PickServers, servers} from "./pick-servers";
import {callbackCommands} from "../index";

export class RefreshServers extends CallbackCommand {
    text = null;
    data = "/refresh_servers";

    async execute(query: CallbackQuery): Promise<void> {
        servers.clear();
        await callbackCommands.find(e => e instanceof PickServers).execute(query);
    }
}