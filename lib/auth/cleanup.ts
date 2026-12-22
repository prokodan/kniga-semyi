// S1в (#975): чистка таблиц входа — коды и события лимитов старше суток, заявки на смену почты старше суток, сессии истёкшие
// (expires_at / max_expires_at в прошлом) и отозванные больше 30 суток назад, записи журнала писем старше 90 суток.
// #1670: там же — отмена передач владения книгой, которые не подтвердили за 7 дней (не удаление: причина «expired» и запись в журнал).
// Идемпотентно (повтор после обрыва ничего не ломает), порциями: одна порция — до BATCH строк из каждой таблицы; цикл останавливается
// по сроку (deadline) — недоделанное возьмёт следующий час. Чистый модуль, без server-only: хранилища и часы приходят параметрами.
import type { MailLogStore } from "@/lib/mail/log";
import type { AuthStore } from "./store";

const HOUR = 3600_000;
const DAY = 24 * HOUR;

/** Коды и события лимитов нужны ≤ суток (самое длинное окно лимита — сутки: lib/auth/core.ts, RATE_LIMITS). */
export const CODES_KEEP_MS = DAY;
/** Отозванная сессия нужна только «Моим сессиям» — а там её нет сразу; месяц — на разбор «меня выкинуло». */
export const REVOKED_KEEP_MS = 30 * DAY;
/** Журнал писем: «дошло ли письмо» спрашивают в первые недели. */
export const MAIL_LOG_KEEP_MS = 90 * DAY;
export const BATCH = 500;
/** Не больше стольких порций за запуск: страховка от бесконечного цикла при сбое счётчика. */
const MAX_BATCHES = 60;

export interface CleanupResult {
  codes: number;
  rate: number;
  sessions: number;
  changes: number;
  mail: number;
  /** #1670: отменено просроченных передач владения */
  transfers: number;
  batches: number;
  /** Остановились по сроку или предохранителю — работы осталось больше. */
  partial: boolean;
}

export async function cleanupAuth(d: {
  store: AuthStore;
  mailLog: MailLogStore | null;
  now(): number;
  /** Остановиться, когда now() дойдёт до этого момента (мс). */
  deadline: number;
}): Promise<CleanupResult> {
  const r: CleanupResult = { codes: 0, rate: 0, sessions: 0, changes: 0, mail: 0, transfers: 0, batches: 0, partial: false };
  const t0 = d.now();
  const iso = (ms: number) => new Date(ms).toISOString();
  for (;;) {
    if (d.now() >= d.deadline || r.batches >= MAX_BATCHES) {
      r.partial = r.batches > 0; // дошли до срока, а не до конца
      return r;
    }
    const n = await d.store.purge({ now: iso(t0), olderThan: iso(t0 - CODES_KEEP_MS), revokedBefore: iso(t0 - REVOKED_KEEP_MS), limit: BATCH });
    const mail = d.mailLog ? await d.mailLog.purge(iso(t0 - MAIL_LOG_KEEP_MS), BATCH) : 0;
    const transfers = await d.store.expireTransfers({ at: iso(t0), limit: BATCH });
    r.batches++;
    r.codes += n.codes;
    r.rate += n.rate;
    r.sessions += n.sessions;
    r.changes += n.changes;
    r.mail += mail;
    r.transfers += transfers;
    if (Math.max(n.codes, n.rate, n.sessions, n.changes, mail, transfers) < BATCH) return r; // последняя порция неполная — всё убрано
  }
}
