// А3б: прежний путь кэша ИИ на supabase-js — перенесён из lib/db/ai-cache.ts БЕЗ изменений (docs/REPOSITORY.md §5 п. 2).
// Путь Kysely — ./sql.ts; выбор — lib/db/ai-cache.ts (там же файлы кэша в бакете: хранилище объектов — порт, не запросы).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CacheRow, CacheUpsert, ExpiredCacheRow } from "../ai-cache";

/** Строка кэша по хэшу. Колонки срока ещё нет (migrate не дошёл) — читаем без неё. */
export async function supabaseReadCacheRow(db: SupabaseClient, hash: string): Promise<CacheRow | null> {
  const first = await db.from("ai_cache").select("step, output, expires_at").eq("input_hash", hash).maybeSingle();
  if (!first.error) return first.data as CacheRow | null;
  if (!/expires_at/.test(first.error.message)) return null;
  const old = await db.from("ai_cache").select("step, output").eq("input_hash", hash).maybeSingle();
  return old.data ? { ...(old.data as Omit<CacheRow, "expires_at">), expires_at: null } : null;
}

/** Запись строки кэша. Нет колонок (до migrate) или семьи уже нет (внешний ключ) — повтор без них. Ошибка — текст или null. */
export async function supabaseUpsertCacheRow(db: SupabaseClient, row: CacheUpsert): Promise<string | null> {
  let { error } = await db.from("ai_cache").upsert(row, { onConflict: "input_hash" });
  if (error && /family_id|expires_at/.test(error.message)) {
    const { family_id: _f, expires_at: _e, ...plain } = row;
    void _f;
    void _e;
    ({ error } = await db.from("ai_cache").upsert(plain, { onConflict: "input_hash" }));
  }
  return error ? error.message : null;
}

/** До batch истёкших записей (хэш и ссылка на файл, без текстов). Ошибка — код (функции нет до migrate). */
export async function supabaseListExpiredCache(db: SupabaseClient, batch: number, nowIso: string): Promise<{ rows: ExpiredCacheRow[]; error?: string }> {
  const { data, error } = await db.rpc("ai_cache_expired", { batch, p_now: nowIso });
  return error ? { rows: [], error: `ai_cache_expired: ${error.code ?? "error"}` } : { rows: (data ?? []) as ExpiredCacheRow[] };
}

/** Удалить строки из списка, которые всё ещё истекли (обновлённую за это время не трогаем). */
export async function supabaseDropExpiredCache(db: SupabaseClient, hashes: string[], nowIso: string): Promise<{ dropped: number; error?: string }> {
  const { data, error } = await db.rpc("ai_cache_drop", { hashes, p_now: nowIso });
  return error ? { dropped: 0, error: `ai_cache_drop: ${error.code ?? "error"}` } : { dropped: Number(data ?? 0) };
}

