import * as path from "node:path";
import {MonthsToStars} from "../model/months-to-stars";

export class Environment {
    static API_URL: string;
    static SUB_URL: string;
    static WS_URL?: string;
    static APPS_URL: string;
    static SUPPORT_URL: string;

    static BOT_TOKEN: string;
    static API_KEY: string;
    static IS_DOCKER: boolean;
    static DATA_PATH: string;
    static ADMIN_IDS: number[];
    static LOG_NEW_MESSAGES: boolean;
    static PAYMENT_DETAILS: string;
    static PAY_SUPPORT: string;
    static TEST_ENVIRONMENT: boolean;
    static KEY_VISIBLE_TIME_SECONDS: number;
    static MONTHS_TO_STARS: MonthsToStars[];

    static load() {
        Environment.API_URL = process.env.API_URL;
        Environment.SUB_URL = process.env.SUB_URL;
        Environment.WS_URL = process.env.WS_URL;
        Environment.APPS_URL = process.env.APPS_URL;
        Environment.SUPPORT_URL = process.env.SUPPORT_URL;

        Environment.BOT_TOKEN = process.env.BOT_TOKEN;
        Environment.API_KEY = process.env.API_KEY;
        Environment.IS_DOCKER = process.env.IS_DOCKER == "true";
        Environment.DATA_PATH = Environment.IS_DOCKER ? path.join("", "config", "data") : "data";
        Environment.ADMIN_IDS = process.env.ADMIN_IDS.split(",").map(e => parseInt(e.trim(), 10));
        Environment.LOG_NEW_MESSAGES = process.env.LOG_NEW_MESSAGES === "true";
        Environment.PAYMENT_DETAILS = process.env.PAYMENT_DETAILS;
        Environment.PAY_SUPPORT = process.env.PAY_SUPPORT;
        Environment.TEST_ENVIRONMENT = process.env.TEST_ENVIRONMENT === "true";
        Environment.KEY_VISIBLE_TIME_SECONDS = Number(process.env.KEY_VISIBLE_TIME_SECONDS || 30);
        Environment.MONTHS_TO_STARS = this.parseMonthsToStars(process.env.MONTHS_TO_STARS);
    }

    private static parseMonthsToStars(str: string): MonthsToStars[] {
        if (!str) return [];
        const result: MonthsToStars[] = [];
        const regex = /{(\d+)*,*(\d+)}/g;

        let match: RegExpExecArray | null;
        while ((match = regex.exec(str)) !== null) {
            const id = Number(match[1]);
            const value = Number(match[2]);
            result.push({months: id, stars: value});
        }

        return result;
    }
}