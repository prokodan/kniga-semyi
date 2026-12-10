// А1в: порт кэша ИИ — всё обращение к таблице ai_cache, функциям очистки и файлам кэша (бакет illustrations) здесь,
// чтобы lib/ai не ходил в supabase-js напрямую (правило долга переносимости, AGENTS.md). Принимает клиент параметром.
// А3б: строки таблицы — Kysely (lib/db/cache/sql.ts), если область family идёт путём SQL (repo_sql + DATABASE_URL), иначе
// прежний supabase-js (lib/db/cache/supabase.ts); клиент db тогда нужен только для файлов кэша.
// Без `import "server-only"`: его импортирует lib/ai/store.ts, который гоняют тесты без Next; сам клиент — серверный.
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseDropExpiredCache, supabaseListExpiredCache, supabaseReadCacheRow, supabaseUpsertCacheRow } from "./cache/supabase";
import { familySqlOrNull } from "./cache/select";
import { sqlDropExpiredCache, sqlListExpiredCache, sqlReadCacheRow, sqlUpsertCacheRow } from "./cache/sql";
import { getBytes, getObjectStore } from "./storage";

export interface CacheRow {
  step: string;
  output: unknown;
  /** ISO-время истечения; null — бессрочно (и у строк до migrate, где колонки ещё нет) */
  expires_at: string | null;
}

/** Строка кэша по хэшу. Колонки срока ещё нет (migrate не дошёл) — читаем без неё. */
export async function readCacheRow(db: SupabaseClient, hash: string): Promise<CacheRow | null> {
  const sql = await familySqlOrNull();
  return sql ? sqlReadCacheRow(sql, hash) : supabaseReadCacheRow(db, hash);
}

export interface CacheUpsert {
  input_hash: string;
  step: string;
  provider: string;
  model: string;
  output: unknown;
  /** Только когда семья известна: запись без семьи не затирает family_id и срок существующей строки */
  family_id?: string;
  expires_at?: string | null;
}

/** Запись строки кэша. Нет колонок (до migrate) или семьи уже нет (внешний ключ) — повтор без них. Ошибка — текст или null. */
export async function upsertCacheRow(db: SupabaseClient, row: CacheUpsert): Promise<string | null> {
  const sql = await familySqlOrNull();
  return sql ? sqlUpsertCacheRow(sql, row) : supabaseUpsertCacheRow(db, row);
}

/** Файл кэша в бакет. Ошибка — текст или null. */
export async function uploadCacheFile(db: SupabaseClient, bucket: string, path: string, bytes: Buffer, contentType: string): Promise<string | null> {
  try {
    await getObjectStore(db).put(bucket, path, bytes, { contentType, upsert: true });
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

/** Байты файла кэша; нет файла (убран очисткой) — null. */
export async function downloadCacheFile(db: SupabaseClient, bucket: string, path: string): Promise<Uint8Array | null> {
  try {
    return (await getBytes(getObjectStore(db), bucket, path))?.bytes ?? null;
  } catch {
    return null;
  }
}

export interface ExpiredCacheRow {
  input_hash: string;
  bucket: string | null;
  path: string | null;
}

/** До batch истёкших записей (хэш и ссылка на файл, без текстов). Ошибка — код (функции нет до migrate). */
export async function listExpiredCache(db: SupabaseClient, batch: number, nowIso: string): Promise<{ rows: ExpiredCacheRow[]; error?: string }> {
  const sql = await familySqlOrNull();
  return sql ? sqlListExpiredCache(sql, batch, nowIso) : supabaseListExpiredCache(db, batch, nowIso);
}

/** Удалить файлы из бакета; возвращает, сколько удалено. Ошибка — имя бакета, без путей. */
export async function removeCacheFiles(db: SupabaseClient, bucket: string, paths: string[]): Promise<{ removed: number; error?: string }> {
  try {
    return { removed: await getObjectStore(db).delete(bucket, paths) };
  } catch {
    return { removed: 0, error: `storage.remove: ${bucket}` };
  }
}

/** Удалить строки из списка, которые всё ещё истекли (обновлённую за это время не трогаем). */
export async function dropExpiredCache(db: SupabaseClient, hashes: string[], nowIso: string): Promise<{ dropped: number; error?: string }> {
  const sql = await familySqlOrNull();
  return sql ? sqlDropExpiredCache(sql, hashes, nowIso) : supabaseDropExpiredCache(db, hashes, nowIso);
}
