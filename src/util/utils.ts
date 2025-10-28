import {Api} from "../api/api";
import {ChatCommand} from "../base/chat-command";
import {CallbackCommand} from "../base/callback-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message, User} from "typescript-telegram-bot-api";
import {Refresh} from "../callback_command/refresh";
import {Menu} from "../callback_command/menu";
import {NotificationsSettings} from "../callback_command/notifications-settings";
import {Settings} from "../callback_command/settings";
import {UserStatus} from "../model/user-status";
import {UserDto} from "../model/dto/user";
import {Profile} from "../callback_command/profile";
import {Prices} from "../callback_command/prices";
import {Environment} from "../common/environment";
import {Information} from "../callback_command/information";
import {TelegramError} from "typescript-telegram-bot-api/dist/errors";

export const ignore = () => {
};

export const ignoreIfNotChanged = (e: Error | TelegramError) => {
    if (!(e instanceof TelegramError && e?.response?.description?.startsWith("Bad Request: message is not modified"))) {
        throw e;
    }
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

    if (user.status == UserStatus.DISABLED) {
        return {inline_keyboard: [[new Refresh("🔁 Обновить меню", new Menu().data).asButton()]]};
    }

    if (user.status == UserStatus.EXPIRED) {
        return {
            inline_keyboard: [
                [new Prices().asButton()],
                [new Refresh("🔁 Обновить меню",new Menu().data).asButton()]
            ]
        };
    }

    const inlineKeyboard: InlineKeyboardButton[][] = [];
    const row: InlineKeyboardButton[] = [new Profile().asButton()];

    if (user.paying) {
        row.push(new Prices().asButton());
    }

    inlineKeyboard.push(row);

    if (user.paying) {
        inlineKeyboard.push([new NotificationsSettings().asButton()]);
    }

    inlineKeyboard.push([new Information().asButton()]);
    inlineKeyboard.push([{text: "📱 Приложения", web_app: {url: Environment.APPS_URL}}]);
    inlineKeyboard.push([new Settings().asButton()]);

    inlineKeyboard.push([new Refresh("🔁 Обновить меню",new Menu().data).asButton()]);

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

export function getExpireTimeFull(time: Date | string | number): string {
    return new Intl.DateTimeFormat(
        "ru-RU",
        {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
        }
    ).format(new Date(time));
}

function toUtc(
    d: Date | string | number,
    opts?: { useStartOfDay?: boolean }
): number {
    const x = new Date(d);

    if (opts?.useStartOfDay) {
        return Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate());
    } else {
        return Date.UTC(x.getUTCFullYear(),
            x.getUTCMonth(),
            x.getUTCDate(),
            x.getUTCHours(),
            x.getUTCMinutes(),
            x.getUTCSeconds(),
            x.getUTCMilliseconds());
    }
}

export function diffCalendarDays(
    a: Date | string | number,
    b: Date | string | number,
    opts?: { inclusive?: boolean, useStartOfDay?: boolean }
): number {
    const A = toUtc(a, {useStartOfDay: opts?.useStartOfDay});
    const B = toUtc(b, {useStartOfDay: opts?.useStartOfDay});
    const diff = Math.round((B - A) / 86_400_000);
    if (opts?.inclusive) {
        if (diff === 0) return 1;
        return diff > 0 ? diff + 1 : diff - 1;
    }
    return diff;
}

export function addMonthsClampedUTC(date: Date, months: number): Date {
    const y = date.getUTCFullYear();
    const m = date.getUTCMonth();
    const d = date.getUTCDate();

    const total = m + months;
    const targetY = y + Math.floor(total / 12);
    const targetM = ((total % 12) + 12) % 12;

    const lastDay = new Date(Date.UTC(targetY, targetM + 1, 0)).getUTCDate();
    const day = Math.min(d, lastDay);

    return new Date(
        Date.UTC(
            targetY,
            targetM,
            day,
            date.getUTCHours(),
            date.getUTCMinutes(),
            date.getUTCSeconds(),
            date.getUTCMilliseconds()
        )
    );
}

function mustDate(x: Date | string | number): Date {
    const d = new Date(x);
    if (Number.isNaN(d.getTime())) throw new Error("Invalid date: " + x);
    return d;
}

export function compareDates(
    a: Date | string | number,
    b: Date | string | number
): -1 | 0 | 1 {
    const A = mustDate(a).getTime();
    const B = mustDate(b).getTime();
    return A < B ? -1 : A > B ? 1 : 0;
}

export const isBefore = (a: Date | string | number, b: Date | string | number) =>
    compareDates(a, b) < 0;
export const isAfter = (a: Date | string | number, b: Date | string | number) =>
    compareDates(a, b) > 0;
export const isEqual = (a: Date | string | number, b: Date | string | number) =>
    compareDates(a, b) === 0;

/**
 * Универсальная русская плюрализация.
 *
 * @param n  число (может быть дробным/отрицательным)
 * @param one  форма для 1 (именит. ед.): "месяц"
 * @param few  форма для 2–4 (род. ед.): "месяца"
 * @param many форма для 0, 5–20, 11–14, 25–30... (род. мн.): "месяцев"
 */
export function pluralizeRu(
    n: number,
    one: string,
    few: string,
    many: string,
): string {
    const abs = Math.abs(n);

    if (!Number.isFinite(abs)) return many;

    if (!Number.isInteger(abs)) {
        return few;
    }

    const i = abs % 100;
    if (i >= 11 && i <= 14) return many;

    const last = abs % 10;
    if (last === 1) return one;
    if (last >= 2 && last <= 4) return few;
    return many;
}

export function makeRuPluralFormatter(
    one: string,
    few: string,
    many: string,
    withN: boolean
) {
    return (n: number) => `${withN ? `${n} ` : ""}${pluralizeRu(n, one, few, many)}`;
}

export const formatMonthsFull = makeRuPluralFormatter("месяц", "месяца", "месяцев", true);
export const formatDaysFull = makeRuPluralFormatter("день", "дня", "дней", true);
export const formatDays = makeRuPluralFormatter("день", "дня", "дней", false);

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
