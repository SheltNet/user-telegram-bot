/* eslint-disable no-unused-vars */
import {CallbackQuery, Message} from "node-telegram-bot-api";

abstract class ChatCommand {

    abstract regexp?: RegExp;
    requirements = Requirements.Build();

    abstract execute(
        msg?: Message,
        callback?: CallbackQuery,
        match?: RegExpExecArray
    ): Promise<void>;
}

export enum Requirement {
    BOT_ADMIN
}

class Requirements {
    requirements: Requirement[] = [];

    private constructor(requirements?: Requirement[]) {
        this.requirements = requirements;
    }

    static Build(...requirements: Requirement[]): Requirements {
        return new Requirements(requirements);
    }

    isRequiresBotAdmin(): boolean {
        return this.requirements.includes(Requirement.BOT_ADMIN);
    }
}

export {ChatCommand, Requirements};