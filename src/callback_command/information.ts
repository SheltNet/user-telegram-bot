import {CallbackCommand} from "../base/callback-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {bot} from "../index";
import {ignore, ignoreIfNotChanged} from "../util/utils";
import {Menu} from "./menu";

export class Information extends CallbackCommand {

    text = "📖 Информация";
    data = "/information";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const messageId = query.message.message_id;

        const homeButton: InlineKeyboardButton = new Menu().asButton();
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[homeButton]]};

        const text =
            "*Конфигурация и подписка*\n" +
            "\n" +
            "• *Конфиг (конфигурация)* — данные, необходимые для работы VPN.\n" +
            "• *Подписка* — «живая» ссылка, автоматически загружающая и обновляющая ваши конфигурации. Бывает в виде QR-кода, либо ссылки.\n" +
            "• *Обновление подписки* — в приложении, которым пользуетесь, нажмите на кнопку обновления. Она может выглядеть как `🔃` или быть в виде текста `Синхронизировать/Обновить` или `Sync/Update/Refresh`.\n" +
            "• *QR-код* — быстрый способ импорта конфигурации через камеру.\n" +
            "\n" +
            "*Почему сайт недоступен?*\n" +
            "\n" +
            " 1) Обновите подписку. Скорее всего, что-то изменилось и всем нужно обновить информацию. Обычно об этом всех оповещают.\n" +
            " 2) Отключите VPN, закройте и снова откройте приложение, включите VPN. Проблема может быть в приложении.\n" +
            " 3) Смените сервер в приложении на другой. Может быть, сайт заблокирован на сервере, к которому вы подключены.\n" +
            " 4) Следите за обновлениями в канале. В случае технических проблем будут оперативно появляться оповещения.\n" +
            "\n" +
            "*Канал*\n" +
            "\n" +
            "Подписка на официальный канал является обязательным условием доступа к сервису. При выходе из канала доступ автоматически прекращается.\n"
        ;

        try {
            if ("caption" in query.message) {
                await bot.editMessageCaption({
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup,
                    caption: text
                }).catch(ignoreIfNotChanged);
                return;
            }

            await bot.editMessageText({
                text: text,
                chat_id: chatId,
                message_id: messageId,
                reply_markup: homeMarkup,
                parse_mode: "Markdown"
            }).catch(ignoreIfNotChanged);
        } catch (e) {
            console.error(e);
            await bot.editMessageText(
                {
                    text: "Произошла ошибка.",
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}