// А1г (оптимизация № 3 ARCH_PLAN): состояние таймера pg_cron для /api/health. Раньше каждый запрос health звал rpc
// cron_kick_status (в проде 963 вызова × 44,5 мс = 43 с времени базы за 18 дней — на каждый smoke и пульс).
// Состояние таймера меняется раз в 5 минут, поэтому ответ кэшируется на инстанс функции на 60 с.
// Порт: обращение к rpc — здесь (lib/db), не в app/api (правило долга переносимости, AGENTS.md).
// Без `import "server-only"`: тесты гоняют модуль без Next; клиент передаётся параметром и серверный.
import type { SupabaseClient } from "@supabase/supabase-js";

export const CRON_STATUS_TTL_MS = 60_000;

export type CronKickStatus = unknown;

let cache: { value: CronKickStatus; at: number } | null = null;

/** Сбросить кэш (тесты, а также «глубокая» проверка: ?deep=1 в health читает без кэша). */
export function resetCronStatusCache(): void {
  cache = null;
}

/**
 * Состояние таймера kick: { pg_cron, scheduled, last_run, secrets, last_http } или { error }.
 * Удачный ответ живёт CRON_STATUS_TTL_MS; ошибку не кэшируем — следующий запрос спросит заново.
 */
export async function cronKickStatus(db: SupabaseClient, o: { fresh?: boolean; now?: number } = {}): Promise<CronKickStatus> {
  const now = o.now ?? Date.now();
  if (!o.fresh && cache && now - cache.at < CRON_STATUS_TTL_MS) return cache.value;
  try {
    const { data, error } = await db.rpc("cron_kick_status");
    if (error) return { error: error.code ?? "rpc" };
    cache = { value: data, at: now };
    return data;
  } catch {
    return { error: "fetch_failed" };
  }
}
