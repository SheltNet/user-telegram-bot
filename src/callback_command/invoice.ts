import {CallbackCommand} from "../base/callback-command";
import {CallbackQuery} from "typescript-telegram-bot-api";
import {bot} from "../index";
import {Api} from "../api/api";
import {formatMonthsFull} from "../util/utils";
import {UserStatus} from "../model/user-status";
import {Environment} from "../common/environment";

export class Invoice extends CallbackCommand {
    data = "/invoice";
    text = "Оплата";

    async execute(query: CallbackQuery): Promise<void> {
        const amount = parseInt(query.data.split("invoice")[1]) ?? 150;
        const ms = Environment.MONTHS_TO_STARS.find(e => e.stars == amount);
        const months = ms?.months || 1;

        const chatId = query.message.chat.id;
        const fromId = query.from.id;

        try {
            const user = await Api.getUserByTelegramId(fromId);
            if (!user || [UserStatus.NOT_REGISTERED, UserStatus.DISABLED].includes(user.status)) {
                console.error(`User with id ${fromId} tried to invoice payment, but his status is ${user.status ?? "UNKNOWN"}`);
                return;
            }

            await bot.sendInvoice({
                start_parameter: "no_pay",
                chat_id: chatId,
                title: formatMonthsFull(months),
                description: `Оплата VPN за ${formatMonthsFull(months)}.`,
                prices: [{label: "XTR", amount: ms?.stars || 150}],
                currency: "XTR",
                payload: "/invoice1m"
            });
        } catch (e) {
            console.error(e);
        }
    }
}