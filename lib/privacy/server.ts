import "server-only";
// А1е: серверная часть раскрытия — запись в access_log, тревога в бот (существующий механизм P1a: тот же чат, те же
// настройки «Тревоги сервиса», критичная — со звуком), семья для проверки. Без базы (локально) — память процесса.
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { getBotConfig } from "@/lib/bot/config";
import { decideAlert, DEFAULT_PREFS } from "@/lib/bot/notify";
import { SupabaseBotStore } from "@/lib/bot/store";
import { createTelegram, escapeHtml } from "@/lib/bot/telegram";
import type { AccessEntry, AlertResult } from "./flow";

const g = globalThis as { __accessLog?: (AccessEntry & { at: string })[] };

/** Журнал доступа в памяти (локально без Supabase) — для e2e без базы и ручной проверки. */
export function memoryAccessLog(): (AccessEntry & { at: string })[] {
  return (g.__accessLog ??= []);
}

/** Строка access_log. Ошибка — исключение: вызывающий не выдаёт грант. */
export async function insertAccessLog(entry: AccessEntry): Promise<void> {
  const db = getDbOrNull();
  if (!db) {
    memoryAccessLog().push({ ...entry, at: new Date().toISOString() });
    return;
  }
  const { error } = await db.from("access_log").insert(entry);
  if (error) {
    // текст ошибки базы без данных семьи; id семьи в лог не пишем
    console.error("[access_log] запись:", error.code ?? "", error.message.slice(0, 120));
    throw new Error("access_log");
  }
}

/** Семья для раскрытия: есть ли и демо ли (имя не читаем). */
export async function familyForReveal(id: string): Promise<{ isDemo: boolean } | null> {
  const db = getDbOrNull();
  if (!db) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(id);
    return f ? { isDemo: Boolean(f.is_demo) } : null;
  }
  const { data, error } = await db.from("families").select("id, is_demo").eq("id", id).maybeSingle();
  if (error) throw new Error("families");
  return data ? { isDemo: Boolean((data as { is_demo: boolean | null }).is_demo) } : null;
}

/** «прод» / «staging» / «локально» — для текста тревоги. */
export function envLabel(): string {
  const v = process.env.VERCEL_ENV;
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
