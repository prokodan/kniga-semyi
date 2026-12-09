import "server-only";
// А1е: серверная часть раскрытия — запись в access_log, тревога в бот (существующий механизм P1a: тот же чат, те же
// настройки «Тревоги сервиса», критичная — со звуком), семья для проверки. Без базы (локально) — память процесса.
import { getDbOrNull } from "@/lib/db";
import { appendAccessLog, familyDemoFlag } from "@/lib/db/access-log";
import { appEnvRaw } from "@/lib/hosting";
import { getBotConfig } from "@/lib/bot/config";
import { decideAlert, DEFAULT_PREFS } from "@/lib/bot/notify";
import { SupabaseBotStore } from "@/lib/bot/store";
import { createTelegram, escapeHtml } from "@/lib/bot/telegram";
import type { AccessEntry, AlertResult } from "./flow";

/** Строка access_log (порт lib/db/access-log). Ошибка — исключение: вызывающий не выдаёт грант. */
export function insertAccessLog(entry: AccessEntry): Promise<void> {
  return appendAccessLog(entry);
}

/** Семья для раскрытия: есть ли и демо ли (имя не читаем). */
export function familyForReveal(id: string): Promise<{ isDemo: boolean } | null> {
  return familyDemoFlag(id);
}

/** «прод» / «staging» / «локально» — для текста тревоги. */
export function envLabel(): string {
  const v = appEnvRaw();
  return v === "production" ? "прод" : v === "preview" ? "staging" : "локально";
}

/**
 * Мгновенная тревога в чат бота. Не зависит от bot_v2: это аудит доступа, а не метрика. Выключены «Тревоги сервиса» в
 * 🔔 — не шлём (решение чата, как у остальных тревог). Текст уже обезличен (flow.revealAlertText) — только экранируем.
 */
export async function sendAccessAlert(text: string): Promise<AlertResult> {
  const cfg = getBotConfig();
  if (!cfg.telegramToken || !cfg.chatId) return { sent: false, reason: "бот не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)" };
  const db = getDbOrNull();
  const prefs = db ? await new SupabaseBotStore(db).getPrefs(cfg.chatId).catch(() => DEFAULT_PREFS) : DEFAULT_PREFS;
  const d = decideAlert(true, prefs, new Date());
  if (!d.deliver) return { sent: false, reason: d.reason };
  try {
    await createTelegram(cfg.telegramToken).send(cfg.chatId, escapeHtml(text), { silent: d.silent });
    return { sent: true };
  } catch (e) {
    console.error("[access_log] тревога:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return { sent: false, reason: "Telegram не принял сообщение" };
  }
}
