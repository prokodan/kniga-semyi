// #966 (А2е): «последний тик» для /api/health — из очереди jobs, а не из pg_cron (cron_kick_status снят с чтения).
// Health зовут smoke и пульс часто, а состояние очереди меняется раз в 5 минут, поэтому, как раньше у cron-status (А1г № 3),
// удачный ответ кэшируется на инстанс функции на 60 с; ?deep=1 в health читает без кэша. Ошибку не кэшируем.
// Только числа. Читатель передаётся параметром (граница данных бота: supabase-js или Kysely) — модуль без server-only.
import type { JobStats } from "@/lib/jobs/types";

export const TICK_STATUS_TTL_MS = 60_000;

export type TickStatus = { age_min: number | null; ready: number; dead_day: number };

let cache: { value: TickStatus; at: number } | null = null;

/** Сбросить кэш (тесты). */
export function resetTickStatusCache(): void {
  cache = null;
}

/** age_min — минут с последнего выполненного задания (null — не было ни одного); null в ответе — таблицы нет или база не ответила. */
export async function tickStatus(
  read: (now: number) => Promise<JobStats | null>,
  o: { fresh?: boolean; now?: number } = {},
): Promise<TickStatus | null> {
  const now = o.now ?? Date.now();
  if (!o.fresh && cache && now - cache.at < TICK_STATUS_TTL_MS) return cache.value;
  try {
    const s = await read(now);
    if (!s) return null;
    const value: TickStatus = {
      age_min: s.lastFinishedAt === null ? null : Math.max(0, Math.round((now - s.lastFinishedAt) / 60_000)),
      ready: s.ready,
      dead_day: s.deadDay,
    };
    cache = { value, at: now };
    return value;
  } catch {
    return null;
  }
}
