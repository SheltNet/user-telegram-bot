import {CallbackCommand} from "../base/callback-command";

export class Refresh extends CallbackCommand {

    text = "🔁 Обновить";
    data = null;

    constructor(text?: string, data?: string) {
        super();

        this.text = text ?? this.text;
        this.data = data ?? this.data;
    }

    static withData(data?: string): Refresh {
        return new Refresh(null, data);
    }

    async execute(): Promise<void> {
        return Promise.resolve();
    }
}