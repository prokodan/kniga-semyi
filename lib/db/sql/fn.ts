// А3-8: вызов SQL-функций базы, которые раньше шли через supabase-js rpc: функция без аргументов, ответ — jsonb.
// Список закрытый: имя функции подставляется как идентификатор, поэтому только из этого перечня (сырой SQL — только в lib/db/sql/**).
// Функции читают системные таблицы (pg_database_size, storage.objects, cron.*) — отдельно от схемы public.
// Без server-only: тесты в PGlite собирают тот же Kysely.
import { sql } from "kysely";
import { json, type DbOrTx } from "./core";

export const JSON_FUNCTIONS = ["bot_digest_stats", "bot_limits", "cron_kick_status"] as const;
export type JsonFunction = (typeof JSON_FUNCTIONS)[number];

/** `select public.<fn>()` → значение jsonb (объект) или null. Нет функции — ошибка базы с кодом 42883, как у rpc PGRST202. */
export async function callJsonFunction(db: DbOrTx, fn: JsonFunction): Promise<unknown> {
  if (!(JSON_FUNCTIONS as readonly string[]).includes(fn)) throw new Error(`функция ${String(fn)} не разрешена`);
  const r = await sql<{ v: unknown }>`select ${sql.ref(`public.${fn}`)}() as v`.execute(db);
  return r.rows[0]?.v ?? null;
}

// А3-9: функции аналитики продукта (миграция 20261207140000) — с аргументами; тоже закрытый список, значения — параметрами.
export const WINDOW_FUNCTIONS = ["bot_product_metrics", "bot_unit_costs"] as const;
export type WindowFunction = (typeof WINDOW_FUNCTIONS)[number];

/** `select public.<fn>($from, $to, $now)` → jsonb. Время — ISO-строки (как p_from / p_to / p_now у rpc). Нет функции — ошибка 42883. */
export async function callWindowFunction(db: DbOrTx, fn: WindowFunction, w: { from: string; to: string; now: string }): Promise<unknown> {
  if (!(WINDOW_FUNCTIONS as readonly string[]).includes(fn)) throw new Error(`функция ${String(fn)} не разрешена`);
  const r = await sql<{ v: unknown }>`select ${sql.ref(`public.${fn}`)}(cast(${w.from} as timestamptz), cast(${w.to} as timestamptz), cast(${w.now} as timestamptz)) as v`.execute(db);
  return r.rows[0]?.v ?? null;
}

/** `select public.product_track(…)` → true, если событие записано (false — дубль `once`, демо-семья, нет семьи). Нет функции — 42883. */
export async function callProductTrack(
  db: DbOrTx,
  a: { kind: string; family: string | null; story: string | null; props: Record<string, unknown>; once: boolean },
): Promise<boolean> {
  const r = await sql<{ ok: boolean | null }>`select public.product_track(
    cast(${a.kind} as text), cast(${a.family} as uuid), cast(null as text), cast(${a.story} as uuid), ${json(a.props)}, cast(${a.once} as boolean)
  ) as ok`.execute(db);
  return r.rows[0]?.ok === true;
}
