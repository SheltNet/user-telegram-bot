import {InlineKeyboardButton, InlineKeyboardMarkup, Message} from "node-telegram-bot-api";
import {ChatCommand} from "../base/chat-command";
import {CallbackMenu} from "../callback_command/menu";
import {Refresh} from "../callback_command/refresh";
import {RefreshServers} from "../callback_command/refresh-servers";
import {ToggleServer} from "../callback_command/toggle-server";
import {bot} from "../index";
import {ignore} from "../util/utils";
import {servers} from "../callback_command/pick-servers";

export class PickServers extends ChatCommand {
    regexp = /\/pickservers/;

    async execute(msg: Message): Promise<void> {
        const chatId = msg.chat.id;

        const topPartMarkup: InlineKeyboardButton[] = [
            new CallbackMenu().asButton(),
            new Refresh(null, new RefreshServers().data).asButton(),
            {
                text: "📍 Ближайший",
                callback_data: "/pick_closest"
            }
        ];

        const markupServers: InlineKeyboardButton[] = [];
        servers.forEach(e => {
            markupServers.push(
                {
                    text: `${e.name} ${e.flag} ${e.picked ? "✅" : ""}`,
                    callback_data: `${new ToggleServer().data} ${e.name}`
                }
            );
        });

        const fullArray = [topPartMarkup];

        fullArray.push([markupServers[0], markupServers[1]]);
        fullArray.push([markupServers[2], markupServers[3], markupServers[4]]);

        fullArray.push([{text: "☑️ Закончить", callback_data: "/done_picking"}]);

        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new CallbackMenu().asButton()]]};
        const fullMarkup: InlineKeyboardMarkup = {inline_keyboard: fullArray};
        const text = "Выберите подходящие Вам серверы";

        try {
            await bot.sendMessage(chatId, text, {reply_markup: fullMarkup});
        } catch (e) {
            console.error(e);
            await bot.sendMessage(chatId, "Произошла ошибка.", {reply_markup: homeMarkup}).catch(ignore);
        }
    }
}