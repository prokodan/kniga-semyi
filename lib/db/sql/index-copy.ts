// С2 (#1093, ADR 0001 §3.1, §3.3): копия глобальных индексов в базе региона — чтение глобальной базы и запись в базу региона.
// Сырой SQL: четыре таблицы с одинаковым устройством (ключ + регион + updated_at), имена — только из списка ниже.
// Чистый модуль без server-only: тест гоняет его на двух PGlite. Личных данных в таблицах нет: id семей, HMAC, регионы.
import { sql, type Kysely } from "kysely";
import type { DB } from "./schema";

type Q = Pick<Kysely<DB>, "selectFrom"> & Kysely<DB>;

interface CopyTable {
  name: "family_index" | "token_index" | "account_index" | "payer_index";
  key: string;
  keyType: "uuid" | "text";
  /** Столбцы кроме ключа и updated_at. */
  cols: readonly string[];
}

export const COPY_TABLES: readonly CopyTable[] = [
  { name: "family_index", key: "family_id", keyType: "uuid", cols: ["region", "epoch", "state"] },
  { name: "token_index", key: "token_hmac", keyType: "text", cols: ["region"] },
  { name: "account_index", key: "login_hmac", keyType: "text", cols: ["region"] },
  { name: "payer_index", key: "family_id", keyType: "uuid", cols: ["payer_hmac", "region"] },
];

type Row = Record<string, string | number> & { k: string; updated_at: string };

export interface CopyTableResult {
  rows: number;
  removed: number;
  /** Самый поздний updated_at из прочитанного (точность базы) — отсюда следующий частичный проход. */
  newest: string | null;
}

/**
 * Одна таблица: читаем глобальную страницами по ключу и вливаем в копию. `since` — только изменённое с этого момента;
 * null — всё целиком, и лишние строки копии (в глобальной их уже нет) убираются. Строки СВОЕГО региона не удаляются
 * никогда: их пишет сам регион, а глобальный хост мог их ещё не принять (#1106) — иначе семья потеряла бы свою ссылку.
 */
export async function copyIndexTable(global: Q, local: Q, t: CopyTable, o: { own: string; since: string | null; page: number }): Promise<CopyTableResult> {
  const key = sql.ref(t.key);
  const type = sql.raw(t.keyType);
  const cols = sql.join(t.cols.map((c) => sql.ref(c)));
  const out: CopyTableResult = { rows: 0, removed: 0, newest: null };
  let after: string | null = null;
  for (;;) {
    const from: string | null = after;
    const page: Row[] = (
      await sql<Row>`
        select ${key}::text as k, ${cols}, updated_at::text as updated_at
        from ${sql.table(`public.${t.name}`)}
        where (${from}::${type} is null or ${key} > ${from}::${type})
          and (${o.since}::timestamptz is null or updated_at >= ${o.since}::timestamptz)
        order by ${key} limit ${o.page}`.execute(global)
    ).rows;
    if (page.length) {
      await sql`
        insert into ${sql.table(`public.${t.name}`)} as c (${key}, ${cols}, updated_at)
        values ${sql.join(page.map((r) => sql`(${r.k}::${type}, ${sql.join(t.cols.map((c) => r[c]))}, ${r.updated_at}::timestamptz)`))}
        on conflict (${key}) do update set ${sql.join(t.cols.map((c) => sql`${sql.ref(c)} = excluded.${sql.ref(c)}`))}, updated_at = excluded.updated_at
        where c.updated_at <> excluded.updated_at or c.region <> excluded.region`.execute(local);
      out.rows += page.length;
      for (const r of page) if (out.newest === null || r.updated_at > out.newest) out.newest = r.updated_at;
    }
    const last = page.length === o.page;
    const to: string | null = last ? page.at(-1)!.k : null;
    if (o.since === null) {
      const gone = await sql`
        delete from ${sql.table(`public.${t.name}`)}
        where region <> ${o.own}
          and (${from}::${type} is null or ${key} > ${from}::${type})
          and (${to}::${type} is null or ${key} <= ${to}::${type})
          and not (${key}::text = any(${page.map((r) => r.k)}::text[]))`.execute(local);
      out.removed += Number(gone.numAffectedRows ?? 0);
    }
    if (!last) return out;
    after = to;
  }
}
