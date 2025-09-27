import {Api} from "../api/api";
import {ChatCommand} from "../base/chat-command";
import {CallbackCommand} from "../base/callback-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message, User} from "typescript-telegram-bot-api";
import {Refresh} from "../callback_command/refresh";
import {Menu} from "../callback_command/menu";
import {Payment} from "../callback_command/payment";
import {Info} from "../callback_command/info";
import {NotificationsSettings} from "../callback_command/notifications-settings";
import {Settings} from "../callback_command/settings";
import {UserStatus} from "../model/user-status";
import {UserDto} from "../model/dto/user";
import {Key} from "../callback_command/key";

export const ignore = () => {
};

export async function getUserState(fromId: number): Promise<UserStatus> {
    try {
        const user = await Api.getUserByTelegramId(fromId);
        if (!user) return UserStatus.NOT_REGISTERED;
        return user.status;
    } catch (e) {
        console.error(e);
        return Promise.reject(e);
    }
}

export function searchChatCommand(commands: ChatCommand[], text: string): ChatCommand | null {
    for (let i = 0; i < commands.length; i++) {
        const command = commands[i];
        if (command.regexp.test(text)) {
            return command;
        }
    }
}

export function searchCallbackCommand(commands: CallbackCommand[], data: string): CallbackCommand | null {
    for (let i = 0; i < commands.length; i++) {
        const command = commands[i];
        if (!command.data) continue;
        if (data.startsWith(command.data)) {
            return command;
        }
    }
}

export function generateMenuMarkup(user: UserDto): InlineKeyboardMarkup | null {
    if (user.status == UserStatus.NOT_REGISTERED) return null;

    if (user.status == UserStatus.BLOCKED) {
        return {inline_keyboard: [[Refresh.withData(new Menu().data).asButton()]]};
    }

    if (user.status == UserStatus.EXPIRED) {
        return {
            inline_keyboard: [
                [new Payment().asButton()],
                [Refresh.withData(new Menu().data).asButton()]
            ]
        };
    }

    const inlineKeyboard: InlineKeyboardButton[][] = [];
    const row: InlineKeyboardButton[] = [new Key().asButton()];

    if (user.paymentDay > 0) {
        row.push(new Payment().asButton());
    }

    inlineKeyboard.push(row);

    if (user.paymentDay > 0) {
        inlineKeyboard.push([new NotificationsSettings().asButton()]);
    }

    inlineKeyboard.push([new Info().asButton()]);
    inlineKeyboard.push([new Settings().asButton()]);

    inlineKeyboard.push([Refresh.withData(new Menu().data).asButton()]);

    return {inline_keyboard: inlineKeyboard};
}

export function buildSimpleQuery(message: Message, data?: string, id?: string, from?: User): CallbackQuery {
    return {
        chat_instance: "",
        from: from,
        id: id,
        message: message,
        data: data
    };
}

export function getExpireTimeFull(time: number): string {
    return new Date(time).toLocaleString("ru-RU", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });
}

export function getPluralsForDays(days: number): string {
    const mod10 = days % 10;
    const mod100 = days % 100;

    if (mod10 === 1 && mod100 !== 11) {
        return `${days} день`;
    } else if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) {
        return `${days} дня`;
    } else {
        return `${days} дней`;
    }
}

export enum SizeUnit { B, KB, MB, GB, TB, AUTO }

export interface HumanReadableOptions {
    si?: boolean;
    decimals?: number;
    space?: boolean;
    maxUnit?: SizeUnit;
}

export function humanReadable(
    value: number,
    {
        si = true,
        decimals = 2,
        space = true,
        maxUnit = SizeUnit.AUTO,
    }: HumanReadableOptions = {}
): string {
    const sep = space ? " " : "";

    if (value === 0) return `0${sep}Б`;

    const sign = value < 0 ? "-" : "";
    const b = Math.abs(value);
    const base = si ? 1000 : 1024;

    // const labels = si ? ["B", "KB", "MB", "GB", "TB"] : ["B", "KiB", "MiB", "GiB", "TiB"];
    const labels = si ? ["Б", "КБ", "МБ", "ГБ", "ТБ"] : ["B", "KiB", "MiB", "GiB", "TiB"];

    const computedExp = clamp(
        Math.floor(Math.log(b) / Math.log(base)),
        0,
        labels.length - 1
    );

    const capIndex =
        maxUnit === SizeUnit.AUTO
            ? labels.length - 1
            : clamp(maxUnit, 0, labels.length - 1);

    const exp = Math.min(computedExp, capIndex);

    const scaled = b / Math.pow(base, exp);

    const d = Math.max(0, decimals);
    const numberStr = formatNumber(scaled, d);

    return `${sign}${numberStr}${sep}${labels[exp]}`;
}

function clamp(n: number, min: number, max: number): number {
    return Math.min(Math.max(n, min), max);
}

function formatNumber(value: number, maxDecimals: number): string {
    if (maxDecimals <= 0) return Math.round(value).toString();
    const factor = Math.pow(10, maxDecimals);
    const rounded = Math.round(value * factor) / factor;
    let s = rounded.toString();
    if (!/[eE]/.test(s) && s.includes(".")) {
        s = s.replace(/\.?0+$/, "");
    }
    return s;
}
