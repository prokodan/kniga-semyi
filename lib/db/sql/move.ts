// А6-1 (ADR 0001 §4): строки семьи в базе региона (сырой SQL — поэтому в lib/db/sql, docs/REPOSITORY.md §2; вход — lib/db/move/rows) — копия пачками, сверка (число строк и хэш), удаление, блокировка записи.
// Kysely на обычном Postgres (область move), без supabase-js и без rpc: строки идут JSON-ом `to_jsonb(t)` →
// `jsonb_populate_recordset(null::public.<таблица>, …)` — типы (время с поясом, bytea, массивы, enum, jsonb) переживают
// дорогу без потерь. Без server-only: модуль гоняют тесты на двух PGlite.
// Приватность №1: значения строк наружу не уходят — только числа (сколько строк) и хэши (sha256 в базе).
import { sql, type RawBuilder } from "kysely";
import { ACCOUNT_REFS, MOVE_TABLES, EXCLUDED, ROW_BATCH, type MoveTable } from "../move/tables";
import { withTx, type DbOrTx } from "./core";

const T = (name: string) => sql.table(`public.${name}`);
const fam = (familyId: string) => sql`cast(${familyId} as uuid)`;

/** Условие «строка семьи» для таблицы под алиасом t. */
export function selector(t: Pick<MoveTable, "select">, familyId: string): RawBuilder<boolean> {
  const s = t.select;
  if (s.kind === "family") return sql<boolean>`t.${sql.id(s.column)} = ${fam(familyId)}`;
  if (s.kind === "via") return sql<boolean>`t.${sql.id(s.column)} in (select p.id from ${T(s.parent)} p where p.family_id = ${fam(familyId)})`;
  const parts = ACCOUNT_REFS.map((r) => sql`select r.${sql.id(r.column)} from ${T(r.table)} r where r.family_id = ${fam(familyId)} and r.${sql.id(r.column)} is not null`);
  return sql<boolean>`t.id in (${sql.join(parts, sql` union `)})`;
}

const keyList = (t: MoveTable) => sql.join(t.key.map((k) => sql`t.${sql.id(k)}`));

/** Колонки, которые не участвуют в сверке. */
export function hashExcluded(t: MoveTable): string[] {
  return [...(t.hashExclude ?? []), ...(t.nullIfMissing ?? []).map((r) => r.column), ...(t.dropId ? ["id"] : [])];
}

export interface Digest {
  n: number;
  /** sha256 отсортированных строк (JSON без исключённых колонок) — одинаков в обеих базах, если строки совпали. */
  h: string;
}

/** Число строк семьи и хэш (UTC — JSON времени не зависит от пояса сессии). */
export async function tableDigest(db: DbOrTx, t: MoveTable, familyId: string): Promise<Digest> {
  const ex = hashExcluded(t);
  return withTx(db, async (tx) => {
    await sql`set local time zone 'UTC'`.execute(tx);
    const r = await sql<{ n: number | string; h: string }>`
      select count(*)::int as n,
             encode(sha256(convert_to(coalesce(string_agg(x, E'\n' order by x), ''), 'UTF8')), 'hex') as h
      from (select (to_jsonb(t) - cast(${ex} as text[]))::text as x from ${T(t.name)} t where ${selector(t, familyId)}) s`.execute(tx);
    const row = r.rows[0]!;
    return { n: Number(row.n), h: row.h };
  });
}

export async function countRows(db: DbOrTx, t: MoveTable, familyId: string): Promise<number> {
  const r = await sql<{ n: number | string }>`select count(*)::int as n from ${T(t.name)} t where ${selector(t, familyId)}`.execute(db);
  return Number(r.rows[0]?.n ?? 0);
}

/** Пачка строк семьи по порядку ключа: смещение надёжно — запись семьи на время копии закрыта, набор строк не меняется. */
export async function readRows(db: DbOrTx, t: MoveTable, familyId: string, offset: number, limit: number): Promise<Record<string, unknown>[]> {
  const r = await sql<{ r: Record<string, unknown> }>`
    select to_jsonb(t) as r from ${T(t.name)} t where ${selector(t, familyId)} order by ${keyList(t)} limit ${limit} offset ${offset}`.execute(db);
  return r.rows.map((x) => (typeof x.r === "string" ? (JSON.parse(x.r) as Record<string, unknown>) : x.r));
}

/** Колонки таблицы (без вычисляемых) по порядку. */
export async function tableColumns(db: DbOrTx, table: string): Promise<string[]> {
  const r = await sql<{ c: string }>`
    select column_name as c from information_schema.columns
    where table_schema = 'public' and table_name = ${table} and is_generated = 'NEVER' order by ordinal_position`.execute(db);
  return r.rows.map((x) => x.c);
}

/** Ссылки не на семью (волонтёр центра): нет строки в приёмнике — null (сверка эту колонку не видит). */
async function nullMissing(db: DbOrTx, t: MoveTable, rows: Record<string, unknown>[]): Promise<void> {
  for (const ref of t.nullIfMissing ?? []) {
    const ids = [...new Set(rows.map((r) => r[ref.column]).filter((v): v is string => typeof v === "string"))];
    if (!ids.length) continue;
    const have = await sql<{ id: string }>`select id::text as id from ${T(ref.table)} where id::text = any(cast(${ids} as text[]))`.execute(db);
    const ok = new Set(have.rows.map((x) => x.id));
    for (const r of rows) if (typeof r[ref.column] === "string" && !ok.has(r[ref.column] as string)) r[ref.column] = null;
  }
}

/**
 * Вставить строки в базу приёмника. Существующие по первичному ключу не трогаются (повтор пачки безопасен; в приёмнике не
 * бывает UPDATE — триггеры updated_at не меняют копию). dropId — без id, счётчик приёмника; конфликт по другому уникальному
 * ключу (номер заказа) — ошибка, а не тихий пропуск: переезд скажет причину.
 */
export async function insertRows(db: DbOrTx, t: MoveTable, rows: Record<string, unknown>[]): Promise<number> {
  if (!rows.length) return 0;
  await nullMissing(db, t, rows);
  const cols = (await tableColumns(db, t.name)).filter((c) => !(t.dropId && c === "id"));
  const list = sql.join(cols.map((c) => sql.id(c)));
  const src = sql`jsonb_populate_recordset(null::${T(t.name)}, cast(${JSON.stringify(rows)} as jsonb))`;
  const r = t.dropId
    ? await sql`insert into ${T(t.name)} (${list}) select ${list} from ${src}`.execute(db)
    : await sql`insert into ${T(t.name)} (${list}) overriding system value select ${list} from ${src} on conflict (${sql.join(t.key.map((k) => sql.id(k)))}) do nothing`.execute(db);
  return Number(r.numAffectedRows ?? 0);
}

/** Удалить строки семьи таблицы. */
export async function deleteRows(db: DbOrTx, table: Pick<MoveTable, "name" | "select">, familyId: string): Promise<number> {
  const r = await sql`delete from ${T(table.name)} t where ${selector(table, familyId)}`.execute(db);
  return Number(r.numAffectedRows ?? 0);
}

/**
 * Номер заказа (orders.number) — счётчик базы: перенесённые номера не должны встретиться с будущими заказами приёмника.
 * Сдвинуть счётчик приёмника за наибольший номер (сам номер у заказа не меняется: он в чеке семьи).
 */
export async function bumpOrderNumbers(db: DbOrTx): Promise<void> {
  // номера выше max — пропуски счётчика (никому не выданы), повтор их безопасен; ниже max счётчик не встанет никогда
  await sql`
    select setval(pg_get_serial_sequence('public.orders', 'number'), max(number))
    from public.orders having max(number) is not null and pg_get_serial_sequence('public.orders', 'number') is not null`.execute(db);
}

// ---------------------------------------------------------------- аккаунты

/** id аккаунтов, на которые ссылаются строки семьи. */
export async function accountIds(db: DbOrTx, familyId: string): Promise<string[]> {
  const r = await sql<{ id: string }>`select t.id::text as id from public.accounts t where ${selector({ select: { kind: "accounts" } }, familyId)}`.execute(db);
  return r.rows.map((x) => x.id);
}

/**
 * Из этих аккаунтов — те, на кого не ссылается ни одна строка других семей (кроме exceptFamily; null — ни одной вообще).
 * Такой аккаунт переезжает целиком (индекс входа → новый регион) и удаляется со старой копией.
 */
export async function soleAccounts(db: DbOrTx, ids: string[], exceptFamily: string | null): Promise<string[]> {
  if (!ids.length) return [];
  const refs = ACCOUNT_REFS.map(
    (r) => sql`select r.${sql.id(r.column)}::text as id from ${T(r.table)} r where r.${sql.id(r.column)}::text = any(cast(${ids} as text[]))
               ${exceptFamily ? sql`and r.family_id <> ${fam(exceptFamily)}` : sql``}`,
  );
  const used = await sql<{ id: string }>`${sql.join(refs, sql` union `)}`.execute(db);
  const busy = new Set(used.rows.map((x) => x.id));
  return ids.filter((id) => !busy.has(id));
}

export async function accountHmacs(db: DbOrTx, ids: string[]): Promise<string[]> {
  if (!ids.length) return [];
  const r = await sql<{ h: string }>`select email_hmac as h from public.accounts where id::text = any(cast(${ids} as text[]))`.execute(db);
  return r.rows.map((x) => x.h).filter((h) => /^[0-9a-f]{64}$/.test(h));
}

export async function deleteAccounts(db: DbOrTx, ids: string[]): Promise<number> {
  if (!ids.length) return 0;
  const r = await sql`delete from public.accounts where id::text = any(cast(${ids} as text[]))`.execute(db);
  return Number(r.numAffectedRows ?? 0);
}

/**
 * Удалить все строки семьи в этой базе (обратный порядок копии + таблицы EXCLUDED с purge), затем аккаунты, которые после
 * этого ни с кем не связаны. Повтор безопасен. Ключ семьи (keystore) — отдельно, раньше (crypto-shredding).
 */
export async function deleteFamilyRows(db: DbOrTx, familyId: string): Promise<{ rows: number; accounts: number }> {
  const accounts = await accountIds(db, familyId);
  let rows = 0;
  for (const name of Object.keys(EXCLUDED).filter((n) => EXCLUDED[n]!.purge)) {
    rows += await deleteRows(db, { name, select: { kind: "family", column: "family_id" } }, familyId);
  }
  for (const t of [...MOVE_TABLES].reverse()) {
    if (t.select.kind === "accounts") continue;
    rows += await deleteRows(db, t, familyId);
  }
  const orphans = await soleAccounts(db, accounts, null);
  return { rows, accounts: await deleteAccounts(db, orphans) };
}

// ---------------------------------------------------------------- семья: блокировка, отметки, занятость

export async function familyExists(db: DbOrTx, familyId: string): Promise<boolean> {
  const r = await sql<{ n: number | string }>`select count(*)::int as n from public.families where id = ${fam(familyId)}`.execute(db);
  return Number(r.rows[0]?.n ?? 0) > 0;
}

/** Закрыть (at) или открыть (null) запись семьи. */
export async function setWriteLock(db: DbOrTx, familyId: string, at: Date | null): Promise<void> {
  await sql`update public.families set write_locked_at = ${at} where id = ${fam(familyId)}`.execute(db);
}

export async function writeLockedAt(db: DbOrTx, familyId: string): Promise<Date | null> {
  const r = await sql<{ at: Date | string | null }>`select write_locked_at as at from public.families where id = ${fam(familyId)}`.execute(db);
  const at = r.rows[0]?.at;
  return at ? new Date(at) : null;
}

/** Отметка «семья переехала в X» (старая копия; запись остаётся закрытой) или снять её (откат: null). */
export async function markMoved(db: DbOrTx, familyId: string, to: string | null, at: Date): Promise<void> {
  await sql`update public.families set moved_to = ${to}, moved_at = ${to ? at : null} where id = ${fam(familyId)}`.execute(db);
}

/** Копия стала основной: регион данных = этот, запись открыта, отметки «переехала» нет. */
export async function openAsPrimary(db: DbOrTx, familyId: string, region: string): Promise<void> {
  await sql`update public.families set data_region = ${region}, write_locked_at = null, moved_to = null, moved_at = null where id = ${fam(familyId)}`.execute(db);
}

/** Что ещё пишет в семью: истории в конвейере и задания очереди этой базы по семье (queued / running). */
export async function familyBusy(db: DbOrTx, familyId: string): Promise<{ stories: number; jobs: number }> {
  const s = await sql<{ n: number | string }>`
    select count(*)::int as n from public.stories where family_id = ${fam(familyId)} and status in ('uploaded', 'transcribing', 'editing', 'translating')`.execute(db);
  const j = await sql<{ n: number | string }>`
    select count(*)::int as n from public.jobs where status in ('queued', 'running') and payload->>'family' = ${familyId}`.execute(db);
  return { stories: Number(s.rows[0]?.n ?? 0), jobs: Number(j.rows[0]?.n ?? 0) };
}

/** Связь с книгой другой семьи (плательщик −20 %): строки, где вторая семья — не эта. */
export async function linkedFamilies(db: DbOrTx, familyId: string): Promise<string[]> {
  const r = await sql<{ id: string }>`
    select payer_family_id::text as id from public.family_payers where family_id = ${fam(familyId)} and payer_family_id <> ${fam(familyId)}
    union select family_id::text as id from public.family_payers where payer_family_id = ${fam(familyId)} and family_id <> ${fam(familyId)}`.execute(db);
  return r.rows.map((x) => x.id);
}

/** HMAC ссылок семьи (family_tokens.token_hash — ключ token_index), все, и отозванные. */
export async function tokenHashes(db: DbOrTx, familyId: string): Promise<string[]> {
  const r = await sql<{ h: string }>`select token_hash as h from public.family_tokens where family_id = ${fam(familyId)}`.execute(db);
  return r.rows.map((x) => x.h).filter((h) => /^[0-9a-f]{64}$/.test(h));
}

/** Число строк семьи по таблицам (dry run, отчёт) — только числа. */
export async function familyCounts(db: DbOrTx, familyId: string): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const t of MOVE_TABLES) out[t.name] = await countRows(db, t, familyId);
  return out;
}

export { ROW_BATCH };
