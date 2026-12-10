// А3б: кэш ИИ (ai_cache) и очередь пересборки глав (chapter_refresh) на Kysely — тот же контракт, что у прежнего пути
// (lib/db/cache/supabase.ts). Вместо rpc ai_cache_expired / ai_cache_drop — обычные запросы (SQL-функции остаются в базе:
// их зовёт прежний путь до выкатки). Без server-only: порт зовут модули, которые гоняют тесты без Next (см. select.ts).
import type { CacheRow, CacheUpsert, ExpiredCacheRow } from "../ai-cache";
import { json, jsonPathText, type DbOrTx } from "../sql/core";

const code = (e: unknown): string => (e as { code?: string } | null)?.code ?? "error";
const message = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** Строка кэша по хэшу. Колонки срока ещё нет (migrate не дошёл) — читаем без неё; другая ошибка — null, как у прежнего пути. */
export async function sqlReadCacheRow(db: DbOrTx, hash: string): Promise<CacheRow | null> {
  try {
    const row = await db.selectFrom("ai_cache").select(["step", "output", "expires_at"]).where("input_hash", "=", hash).executeTakeFirst();
    return row ? { step: row.step, output: row.output, expires_at: row.expires_at } : null;
  } catch (e) {
    if (!/expires_at/.test(message(e))) return null;
  }
  try {
    const old = await db.selectFrom("ai_cache").select(["step", "output"]).where("input_hash", "=", hash).executeTakeFirst();
    return old ? { step: old.step, output: old.output, expires_at: null } : null;
  } catch {
    return null;
  }
}

/** Запись строки кэша: upsert по input_hash тех же колонок, что переданы (запись без семьи не затирает family_id и срок). */
export async function sqlUpsertCacheRow(db: DbOrTx, row: CacheUpsert): Promise<string | null> {
  const write = (withFamily: boolean) => {
    const set = {
      step: row.step,
      provider: row.provider,
      model: row.model,
      output: json(row.output),
      ...(withFamily && row.family_id !== undefined ? { family_id: row.family_id } : {}),
      ...(withFamily && row.expires_at !== undefined ? { expires_at: row.expires_at } : {}),
    };
    return db
      .insertInto("ai_cache")
      .values({ input_hash: row.input_hash, ...set })
      .onConflict((oc) => oc.column("input_hash").doUpdateSet(set))
      .execute();
  };
  try {
    await write(true);
    return null;
  } catch (e) {
    // нет колонок (до migrate) или семьи уже нет (внешний ключ) — повтор без них
    if (!/family_id|expires_at/.test(message(e))) return message(e);
    try {
      await write(false);
      return null;
    } catch (e2) {
      return message(e2);
    }
  }
}

/** До batch истёкших записей: хэш и ссылка на файл (бакет и путь, без текстов). Порция — 1…1000, как у SQL-функции. */
export async function sqlListExpiredCache(db: DbOrTx, batch: number, nowIso: string): Promise<{ rows: ExpiredCacheRow[]; error?: string }> {
  try {
    const rows = await db
      .selectFrom("ai_cache")
      .select(["input_hash", jsonPathText("output", ["_file", "bucket"]).as("bucket"), jsonPathText("output", ["_file", "path"]).as("path")])
      .where("expires_at", "is not", null)
      .where("expires_at", "<=", nowIso)
      .orderBy("expires_at")
      .limit(Math.max(1, Math.min(Math.trunc(batch) || 100, 1000)))
      .execute();
    return { rows: rows.map((r) => ({ input_hash: r.input_hash, bucket: r.bucket ?? null, path: r.path ?? null })) };
  } catch (e) {
    return { rows: [], error: `ai_cache_expired: ${code(e)}` };
  }
}

/** Удалить строки из списка, которые всё ещё истекли (обновлённую за это время не трогаем). */
export async function sqlDropExpiredCache(db: DbOrTx, hashes: string[], nowIso: string): Promise<{ dropped: number; error?: string }> {
  if (hashes.length === 0) return { dropped: 0 };
  try {
    const gone = await db
      .deleteFrom("ai_cache")
      .where("input_hash", "in", hashes)
      .where("expires_at", "is not", null)
      .where("expires_at", "<=", nowIso)
      .returning("input_hash")
      .execute();
    return { dropped: gone.length };
  } catch (e) {
    return { dropped: 0, error: `ai_cache_drop: ${code(e)}` };
  }
}

/** Строк в chapter_refresh нет. Сбой запроса — false: «не пусто», ничего не пропускаем (как у прежнего пути). */
export async function sqlChapterRefreshEmpty(db: DbOrTx): Promise<boolean> {
  try {
    const row = await db.selectFrom("chapter_refresh").select((eb) => eb.fn.countAll<number>().as("n")).executeTakeFirst();
    return Number(row?.n ?? -1) === 0;
  } catch {
    return false;
  }
}
