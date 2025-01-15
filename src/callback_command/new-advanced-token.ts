import {CallbackQuery} from "node-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {callbackCommands} from "../index";
import {NewToken} from "./new-token";

export class NewAdvancedToken extends CallbackCommand {
    text = "New advanced token";
    data = "/new_advanced_token";

    async execute(query: CallbackQuery): Promise<void> {
        await callbackCommands.find(e => e instanceof NewToken)
            .execute({...query, data: "/new_token 1"});
    }
}