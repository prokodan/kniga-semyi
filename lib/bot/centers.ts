import "server-only";
// Ц8 (docs/v3/CENTERS.md §12.5): в бот уходит одна и та же строка — ни названия центра, ни темы, ни имён, ни текста. У функции нет
// аргументов: передать лишнее нечем. Сбой бота обращение не отменяет — оно уже в админке.
import { getBotConfig } from "./config";
import { DEFAULT_PREFS, decideAlert } from "./notify";
import { botStore } from "@/lib/db/bot";
import { createTelegram } from "./telegram";

export const TICKET_ALERT = "Новое обращение от центра";

export async function centerTicketAlert(): Promise<boolean> {
  const cfg = getBotConfig();
  if (!cfg.telegramToken || !cfg.chatId) return false;
  try {
    const prefs = (await botStore()?.getPrefs(cfg.chatId).catch(() => null)) ?? DEFAULT_PREFS;
    const d = decideAlert(false, prefs, new Date());
    if (!d.deliver) return false;
    await createTelegram(cfg.telegramToken).send(cfg.chatId, TICKET_ALERT, { silent: d.silent });
    return true;
  } catch (e) {
    console.error("[bot] обращение центра:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return false;
  }
}
