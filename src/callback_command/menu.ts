import {CallbackQuery, InlineKeyboardMarkup} from "typescript-telegram-bot-api";
import {CallbackCommand} from "../base/callback-command";
import {bot, getMenuPhoto} from "../index";
import {generateMenuMarkup, getExpireTimeFull, ignore, ignoreIfNotChanged} from "../util/utils";
import {Api} from "../api/api";
import {UserStatus} from "../model/user-status";

export class Menu extends CallbackCommand {

    text = "🏠 Главная";
    data = "/menu";

    async execute(query: CallbackQuery): Promise<void> {
        const chatId = query.message.chat.id;
        const fromId = query.from.id;
        const homeMarkup: InlineKeyboardMarkup = {inline_keyboard: [[new Menu().asButton()]]};

        try {
            const user = await Api.getUserByTelegramId(fromId);
            if (!user || user.status == UserStatus.NOT_REGISTERED) {
                console.error(`User with id ${fromId} tried to summon menu. But user is not registered.`);
                return;
            }

            let menuText: string;

            switch (user.status) {
                case UserStatus.ACTIVE:
                    menuText = "Главное меню.";
                    break;
                case UserStatus.DISABLED:
                    menuText = "Ваш аккаунт заблокирован.";
                    break;
                case UserStatus.EXPIRED:
                    menuText = `Ваша подписка закончилась *${getExpireTimeFull(user.expiredAt)}*`
                        + "\n"
                        + "Для возобновления работы VPN, произведите оплату.";
                    break;
                case UserStatus.EXHAUSTED:
                    menuText = "Ваш трафик закончился.";
                    break;
                default:
                    break;
            }

            const replyMarkup = generateMenuMarkup(user);
            const menuPhoto = getMenuPhoto();
            if (menuPhoto && "caption" in query.message && "photo" in query.message) {
                await bot.editMessageMedia({
                    chat_id: chatId,
                    message_id: query.message.message_id,
                    media: {type: "photo", media: menuPhoto, caption: menuText},
                    reply_markup: replyMarkup
                }).catch(ignoreIfNotChanged);
                return;
            }

            if ("text" in query.message) {
                await bot.editMessageText(
                    {
                        text: menuText,
                        reply_markup: replyMarkup,
                        chat_id: chatId,
                        message_id: query.message.message_id,
                        parse_mode: "Markdown"
                    }
                ).catch(ignoreIfNotChanged);
            } else {
                await bot.deleteMessage({chat_id: chatId, message_id: query.message.message_id}).catch(ignore);
                await bot.sendMessage({chat_id: chatId, text: menuText, reply_markup: replyMarkup});
            }
        } catch (e) {
            console.error(e);
            await bot.editMessageText(
                {
                    text: "Произошла ошибка.",
                    chat_id: chatId,
                    message_id: query.message.message_id,
                    reply_markup: homeMarkup
                }
            ).catch(ignore);
        }
    }
}