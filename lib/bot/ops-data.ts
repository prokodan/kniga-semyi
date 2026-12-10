// А3-8: границa доступа к данным бота (ops): всё, что createOps читает из базы напрямую — ai_usage, families, stories,
// chapter_refresh, jobs (только числа и время) и функции bot_digest_stats / bot_limits / cron_kick_status. Адаптеры:
// lib/db/bot/ops-supabase.ts (прежний supabase-js), ops-sql.ts (Kysely), выбор — lib/db/bot/ops-index.ts.
// Логика (минуты, тревоги, группировка расхода) остаётся в ops.ts; сюда — только запросы. Без server-only (тесты без Next).
import type { JobStats } from "@/lib/jobs/types";
import type { DigestStats } from "./digest";
import type { Limits } from "./ops";

/** Статусы историй «в обработке» — зависшие считаются среди них. */
export const PROCESSING = ["uploaded", "transcribing", "editing", "translating"] as const;

/** Очередь конвейера как отдаёт база: счётчики и самая старая отметка (ISO). null у части — не прочиталось. */
export type QueueRaw = {
  stuck: { count: number; oldest: string | null } | null;
  failed: number | null;
  refresh: { count: number; oldest: string | null } | null;
};

/** Строка ai_usage для «вызовов за час»: только статус и $. */
export type UsageRaw = { status: string; cost_usd: number | string | null };

/** Строка расхода для /costs: шаг, $, время и окружение. */
export type CostRaw = { step: string; cost_usd: number | string | null; created_at: string; env?: string | null };

export interface OpsData {
  /** bot_digest_stats(): цифры для сводки одним вызовом. null — база не ответила. */
  digestStats(): Promise<DigestStats | null>;
  /** Расход провайдера с момента since по ai_usage (все окружения). null — база не ответила. */
  spendSince(provider: string, since: string): Promise<number | null>;
  /** Сколько семей с is_demo. */
  demoCount(): Promise<number | null>;
  /** Новые (не демо) семьи с момента since по families.source: { family: 2, kiosk: 1 }; пустой source — «family». */
  newFamilies(since: string): Promise<Record<string, number> | null>;
  /** Очередь: зависшие истории (updated_at < stuckBefore), failed с failedSince, главы в очереди пересборки (first_marked_at < refreshBefore). */
  queue(stuckBefore: string, failedSince: string, refreshBefore: string): Promise<QueueRaw>;
  /** Строки ai_usage с момента since; env — только это окружение. null — база не ответила. */
  aiUsageSince(since: string, env?: string): Promise<UsageRaw[] | null>;
  /** Строки расхода (cost_usd > 0) с момента since. null — база не ответила. */
  costRows(since: string): Promise<CostRaw[] | null>;
  /** Размер базы и хранилища: bot_limits(). Нет функции (миграция не применена) — { missing: true }. */
  limits(): Promise<Limits>;
  /** cron_kick_status(): undefined — функции нет или база не ответила (это «нет данных», не «pg_cron мёртв»). */
  kickStatus(): Promise<unknown>;
  /** А3-9: состояние очереди jobs (бот /status, пульс). now — мс. null — таблицы нет (до migrate) или база не ответила. */
  jobStats(now: number): Promise<JobStats | null>;
}
