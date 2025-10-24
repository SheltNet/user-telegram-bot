import * as path from "node:path";

export class Environment {
    static BOT_TOKEN: string;
    static API_KEY: string;
    static IS_DOCKER: boolean;
    static DATA_PATH: string;
    static BASE_URL: string;
    static WS_URL?: string;
    static ADMIN_IDS: number[];
    static LOG_NEW_MESSAGES: boolean;
    static PAYMENT_DETAILS: string;
    static PAY_SUPPORT: string;
    static TEST_ENVIRONMENT: boolean;
    static APPS_URL: string;
    static KEY_VISIBLE_TIME_SECONDS: number;

    static load() {
        Environment.BOT_TOKEN = process.env.BOT_TOKEN;
        Environment.API_KEY = process.env.API_KEY;
        Environment.IS_DOCKER = process.env.IS_DOCKER == "true";
        Environment.DATA_PATH = Environment.IS_DOCKER ? path.join("", "config", "data") : "data";
        Environment.BASE_URL = process.env.BASE_URL;
        Environment.WS_URL = process.env.WS_URL;
        Environment.ADMIN_IDS = process.env.ADMIN_IDS.split(",").map(e => parseInt(e.trim(), 10));
        Environment.LOG_NEW_MESSAGES = process.env.LOG_NEW_MESSAGES === "true";
        Environment.PAYMENT_DETAILS = process.env.PAYMENT_DETAILS;
        Environment.PAY_SUPPORT = process.env.PAY_SUPPORT;
        Environment.TEST_ENVIRONMENT = process.env.TEST_ENVIRONMENT === "true";
        Environment.APPS_URL = process.env.APPS_URL;
        Environment.KEY_VISIBLE_TIME_SECONDS = Number(process.env.KEY_VISIBLE_TIME_SECONDS || 30);
    }
}