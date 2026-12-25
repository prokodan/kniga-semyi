import "server-only";
// Ц8 (docs/v3/CENTERS.md §12.5): строки команде о центрах. В бот уходит заранее известная строка — ни названия центра, ни темы, ни имён, ни
// текста: у функций нет аргументов, передать лишнее нечем (у закрытого центра — только id для ссылки в админку). Сбой бота дела не отменяет:
// обращение, заявка и передача уже в админке.
import { isOrgId } from "@/lib/centers/ids";
import { centerMailUrl } from "@/lib/mail/centers/send";
import { getBotConfig } from "./config";
import { DEFAULT_PREFS, decideAlert } from "./notify";
import { botStore } from "@/lib/db/bot";
import { createTelegram } from "./telegram";

export const TICKET_ALERT = "Новое обращение от центра";
export const APPLY_ALERT = "Новая заявка центра";
export const CLOSED_WAIT_ALERT = "Семья ждёт книгу закрытого центра";

async function say(text: string, what: string): Promise<boolean> {
  const cfg = getBotConfig();
  if (!cfg.telegramToken || !cfg.chatId) return false;
  try {
    const prefs = (await botStore()?.getPrefs(cfg.chatId).catch(() => null)) ?? DEFAULT_PREFS;
    const d = decideAlert(false, prefs, new Date());
    if (!d.deliver) return false;
    await createTelegram(cfg.telegramToken).send(cfg.chatId, text, { silent: d.silent });
    return true;
  } catch (e) {
    console.error(`[bot] ${what}:`, e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return false;
  }
}

export const centerTicketAlert = (): Promise<boolean> => say(TICKET_ALERT, "обращение центра");

/** #991: новая заявка — кто подал и откуда, команда видит в /admin/centers/requests. */
export const centerApplyAlert = (): Promise<boolean> => say(APPLY_ALERT, "заявка центра");

/** #1871: руководителю закрытого центра писать некому — ждать ответа семья может только от команды. */
export const closedCenterAlert = async (orgId: string, origin: string): Promise<boolean> =>
  isOrgId(orgId) ? say(`${CLOSED_WAIT_ALERT}\n${centerMailUrl(`/admin/centers/${orgId}/leave`, origin)}`, "закрытый центр") : false;
