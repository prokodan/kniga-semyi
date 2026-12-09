import "server-only";
// А1в: очистка истёкших записей ai_cache — порциями, из существующего cron-тика (app/api/cron/kick), без нового pg_cron.
// Порция: ai_cache_expired(batch) → файлы кэша из хранилища → ai_cache_drop(hashes). Файлы уходят ДО строк: упали
// посередине — строка осталась и найдётся на следующем тике (файл без строки остался бы навсегда).
import type { SupabaseClient } from "@supabase/supabase-js";
import { CACHE_PURGE_BATCH } from "./config";

export interface CachePurgeReport {
  /** Удалено строк кэша */
  rows: number;
  /** Удалено файлов из хранилища */
  files: number;
  /** Порций, которые удалось обработать */
  batches: number;
  /** Что-то не вышло (функций ещё нет до migrate / сбой хранилища) — повторит следующий тик; текст — без данных семей */
  error?: string;
}

interface ExpiredRow {
  input_hash: string;
  bucket: string | null;
  path: string | null;
}

/** До maxBatches порций за заход. Остановка — когда порция неполная (больше нечего убирать) или ошибка. */
export async function purgeExpiredCache(
  db: SupabaseClient,
  opts: { batch?: number; maxBatches?: number; now?: Date } = {},
): Promise<CachePurgeReport> {
  const batch = opts.batch ?? CACHE_PURGE_BATCH;
  const report: CachePurgeReport = { rows: 0, files: 0, batches: 0 };
  const at = (opts.now ?? new Date()).toISOString();
  for (let i = 0; i < (opts.maxBatches ?? 5); i++) {
    const { data, error } = await db.rpc("ai_cache_expired", { batch, p_now: at });
    if (error) {
      report.error = `ai_cache_expired: ${error.code ?? "error"}`;
      return report;
    }
    const rows = (data ?? []) as ExpiredRow[];
    if (rows.length === 0) return report;

    // файлы — по бакетам; не удалился — строки этой порции не трогаем (следующий тик попробует снова)
    const byBucket = new Map<string, string[]>();
    for (const r of rows) if (r.bucket && r.path) byBucket.set(r.bucket, [...(byBucket.get(r.bucket) ?? []), r.path]);
    for (const [bucket, paths] of byBucket) {
      const rm = await db.storage.from(bucket).remove(paths);
      if (rm.error) {
        report.error = `storage.remove: ${bucket}`;
        return report;
      }
      report.files += rm.data?.length ?? 0;
    }
    const { data: dropped, error: dropError } = await db.rpc("ai_cache_drop", { hashes: rows.map((r) => r.input_hash), p_now: at });
    if (dropError) {
      report.error = `ai_cache_drop: ${dropError.code ?? "error"}`;
      return report;
    }
    report.rows += Number(dropped ?? 0);
    report.batches++;
    if (rows.length < batch) return report;
  }
  return report;
}
