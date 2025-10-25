import {CallbackQuery} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {callbackCommands} from "../index";
import {buildSimpleQuery} from "../util/utils";
import {Key} from "./key";

export class KeyShow extends CallbackCommand {

    text = "👁️ Показать подписку";
    data = "/key_show";

    async execute(query: CallbackQuery): Promise<void> {
        await callbackCommands.find(e => e instanceof Key)
            .execute(buildSimpleQuery(query.message, null, null, query.from));
    }
}