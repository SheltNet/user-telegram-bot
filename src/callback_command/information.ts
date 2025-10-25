import {CallbackCommand} from "../base/callback-command";
import {CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {bot} from "../index";
import {ignore} from "../util/utils";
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

        const text = "*Конфигурация и подписка*\n" +
            "\n" +
            "• *Конфиг (профиль подключения)* — набор настроек для VPN приложения. Может быть в виде `QR-кода` или как ссылка на `подписку`;  \n" +
            "• *Подписка* — «живая» ссылка, которая автоматически подгружает и обновляет все ваши конфиги;  \n" +
            "• *Обновить подписку* — в приложении нажмите кнопку обновления, чтобы подтянуть новые узлы и правила. Как правило, кнопка обновления может выглядеть как `🔃` или быть в виде текста `Синхронизировать/Обновить` или `Sync/Update/Refresh`;  \n" +
            "• *QR—код* — быстрый способ добавить конфиг или подписку через камеру.  \n" +
            "\n" +
            "*Приложения*\n" +
            "\n" +
            "• *Клиент* — программа на устройстве для подключения к VPN (например, `Happ`, `FlClashX`, `v2RayTun`, `Hiddify`);  \n" +
            "• *Профиль в клиенте* — выбранный конфиг, через который идёт подключение к VPN;  \n" +
            "• *Автообновление подписки* — настройка приложения, чтобы подписка автоматически обновлялась спустя определённое количество времени;  \n" +
            "• *Автозапуск / автоподключение* — настройка приложения, чтобы VPN включался сам после старта приложения или перезагрузки.  \n" +
            "\n" +
            "*Мини—FAQ*\n" +
            "\n" +
            "• *Конфиг и подписка — это одно и то же?*  \n" +
            "Подписка — как контейнер с вашими конфигами, который сам обновляется. Конфиг — конкретный узел внутри.\n" +
            "\n" +
            "• *Почему сайт всё ещё недоступен?*  \n" +
            "  1) Обновите подписку. Скорее всего, что-то изменилось и всем нужно обновить информацию. Обычно об этом всех оповещают;  \n" +
            "  2) Отключите VPN, закройте и снова откройте приложение, включите VPN. Проблема может быть в приложении;   \n" +
            "  3) Следите за обновлениями в канале. В случае технических проблем будут появляться оповещения. \n" +
            "\n" +
            "• *Зачем нужна подписка на канал?*  \n" +
            "Чтобы быть в курсе новостей и проблем. Также, подписка на канал является обязательным условием доступа к сервису и в случае выхода из канала доступ к сервису будет прекращён.  \n"
        ;

        try {
            if ("caption" in query.message) {
                await bot.editMessageCaption({
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup,
                    caption: text
                });
                return;
            }

            await bot.editMessageText(
                {
                    text: text,
                    chat_id: chatId,
                    message_id: messageId,
                    reply_markup: homeMarkup,
                    parse_mode: "Markdown"
                }
            );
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