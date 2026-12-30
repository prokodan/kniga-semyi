// #1819 (docs/v3/CENTERS.md §3.9): центр переезжает в другой регион целиком — сырой SQL (вход — lib/db/move/center-rows.ts). Машина — lib/regions/move/center-move.ts.
// «Центр сейчас не здесь»: orgs.status = 'closed' и closed_at пусто (у центра, который ушёл насовсем, closed_at стоит всегда). data_region говорит,
// где он: свой регион — переезжает отсюда; другой — уже там (или, в приёмнике, — заготовка: центр ещё в прежнем).
// Без server-only — модуль гоняют тесты на двух PGlite. Наружу — только числа и имена таблиц.
import { sql, type RawBuilder } from "kysely";
import { AKNC, orgRefsOf } from "@/lib/centers/ids";
import { CENTER_TABLES, type CenterTable, type Row } from "../move/center-tables";
import { ACCOUNT_KEEP, ACCOUNT_REFS } from "../move/tables";
import type { DbOrTx } from "./core";
import { tableColumns } from "./move";

const T = (name: string) => sql.table(`public.${name}`);
const list = (ids: readonly string[]) => sql`cast(${[...ids]} as text[])`;
const parse = (r: unknown): Row => (typeof r === "string" ? (JSON.parse(r) as Row) : (r as Row));

/** Центр не здесь: переезжает отсюда или уже уехал. Для запроса, где есть orgs. */
export const centerAwaySql = sql<boolean>`(orgs.status = 'closed' and orgs.closed_at is null)`;

export interface CenterPlace {
  status: string;
  /** Не здесь: переезжает, уехал или заготовка */
  away: boolean;
  region: string;
}

export async function centerPlace(db: DbOrTx, orgId: string, lock = false): Promise<CenterPlace | null> {
  const r = await sql<{ status: string; away: boolean; region: string }>`
    select orgs.status, ${centerAwaySql} as away, orgs.data_region as region from public.orgs where orgs.id = ${orgId} ${lock ? sql`for update` : sql``}`.execute(db);
  return r.rows[0] ?? null;
}

/** Где центр и что с ним, строкой orgs: закрыть на время переезда, открыть снова, показать новый регион. */
export async function setCenterPlace(db: DbOrTx, orgId: string, status: "active" | "closed", region: string): Promise<void> {
  await sql`update public.orgs set status = ${status}, closed_at = null, data_region = ${region} where id = ${orgId}`.execute(db);
}

export async function openDays(db: DbOrTx, orgId: string): Promise<number> {
  const r = await sql<{ n: number }>`select count(*)::int as n from public.org_days where org_id = ${orgId} and closed_at is null`.execute(db);
  return Number(r.rows[0]?.n ?? 0);
}

function where(t: CenterTable, orgId: string): RawBuilder<boolean> {
  if (t.select.kind === "via") return sql<boolean>`t.${sql.id(t.select.column)} in (select p.id from ${T(t.select.parent)} p where p.org_id = ${orgId})`;
  // старые волонтёры АКНЦ записаны без центра
  const legacy = t.name === "kiosk_volunteers" && orgId === AKNC ? sql` or t.org_id is null` : sql``;
  return sql<boolean>`(t.${sql.id(t.select.column)} = ${orgId}${legacy})`;
}

/** Число строк центра по таблицам. */
export async function centerCounts(db: DbOrTx, orgId: string): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const t of CENTER_TABLES) {
    const r = await sql<{ n: number }>`select count(*)::int as n from ${T(t.name)} t where ${where(t, orgId)}`.execute(db);
    out[t.name] = Number(r.rows[0]?.n ?? 0);
  }
  return out;
}

/** Строки таблицы центра (JSON, время — UTC) в порядке ключа. Звать внутри транзакции: пояс ставится на неё. */
export async function centerRows(tx: DbOrTx, t: CenterTable, orgId: string): Promise<Row[]> {
  await sql`set local time zone 'UTC'`.execute(tx);
  const r = await sql<{ r: unknown }>`select to_jsonb(t) as r from ${T(t.name)} t where ${where(t, orgId)} order by ${sql.join(t.key.map((k) => sql`t.${sql.id(k)}`))}`.execute(tx);
  return r.rows.map((x) => parse(x.r));
}

/** Отметки в журнале центра (org_events.action). */
export const MOVE_STARTED = "center_move_started";
export const MOVE_UNDONE = "center_move_undone";
export const MOVE_DONE = "center_moved";

const BATCH = 500;

/** Вставить строки как есть. У счётчиков (dropId) — свой id, порядок тот же; занятый ключ — ошибка, а не тихий пропуск. */
export async function insertCenterRows(tx: DbOrTx, t: Pick<CenterTable, "name" | "dropId">, rows: readonly Row[]): Promise<void> {
  if (!rows.length) return;
  const cols = sql.join((await tableColumns(tx, t.name)).filter((c) => !(t.dropId && c === "id")).map((c) => sql.id(c)));
  // книги ссылаются друг на друга (parent_id) — одной вставкой: внешний ключ проверяется в её конце
  const step = t.name === "org_books" ? rows.length : BATCH;
  for (let i = 0; i < rows.length; i += step) {
    const src = sql`jsonb_populate_recordset(null::${T(t.name)}, cast(${JSON.stringify(rows.slice(i, i + step))} as jsonb)) with ordinality`;
    await sql`insert into ${T(t.name)} (${cols}) ${t.dropId ? sql`` : sql`overriding system value`} select ${cols} from ${src} order by ordinality`.execute(tx);
  }
}

/** Какие из номеров уже заняты в этом регионе. */
export async function takenNumbers(tx: DbOrTx, table: string, column: string, numbers: readonly number[]): Promise<Set<number>> {
  if (!numbers.length) return new Set();
  const r = await sql<{ n: string | number }>`select t.${sql.id(column)} as n from ${T(table)} t where t.${sql.id(column)} = any(cast(${numbers.map(String)} as bigint[]))`.execute(tx);
  return new Set(r.rows.map((x) => Number(x.n)));
}

export async function nextNumberOf(tx: DbOrTx, table: string, column: string): Promise<number> {
  const r = await sql<{ n: string | number }>`select nextval(pg_get_serial_sequence(${`public.${table}`}, ${column})) as n`.execute(tx);
  return Number(r.rows[0]!.n);
}

/** Счётчик региона — не раньше самого большого номера: следующий счёт не упрётся в приехавший. */
export async function advanceNumber(tx: DbOrTx, table: string, column: string): Promise<void> {
  await sql`select setval(pg_get_serial_sequence(${`public.${table}`}, ${column}), greatest((select max(t.${sql.id(column)}) from ${T(table)} t), nextval(pg_get_serial_sequence(${`public.${table}`}, ${column}))))`.execute(tx);
}

/** Журнал баланса сходится с остатком: сколько строк остатка с ним расходится. */
export async function balanceGaps(db: DbOrTx, orgId: string): Promise<number> {
  const r = await sql<{ n: number }>`
    select count(*)::int as n from (select unit, available, held from public.org_balance where org_id = ${orgId}) b
    full join (select unit, sum(d_available) as a, sum(d_held) as h from public.org_balance_log where org_id = ${orgId} group by unit) l on l.unit = b.unit
    where coalesce(b.available, 0) <> coalesce(l.a, 0) or coalesce(b.held, 0) <> coalesce(l.h, 0)`.execute(db);
  return Number(r.rows[0]?.n ?? 0);
}

// ---------------------------------------------------------------- книги центра

/** Книги у центра (и в закрытом хранении), которые ещё в этом регионе. */
export async function booksHere(db: DbOrTx, orgId: string): Promise<string[]> {
  const r = await sql<{ id: string }>`
    select f.id::text as id from public.org_books b join public.families f on f.id = b.family_id
    where b.org_id = ${orgId} and b.custody in ('center', 'closed') and f.moved_to is null order by b.number`.execute(db);
  return r.rows.map((x) => x.id);
}

/** Книги центра, которые отсюда уже уехали, а прежняя копия ещё цела. */
export async function booksAway(db: DbOrTx, orgId: string): Promise<string[]> {
  const r = await sql<{ id: string }>`
    select f.id::text as id from public.org_books b join public.families f on f.id = b.family_id
    where b.org_id = ${orgId} and b.custody in ('center', 'closed') and f.moved_to is not null order by b.number`.execute(db);
  return r.rows.map((x) => x.id);
}

/** Старые книги АКНЦ без строки центра — их видно только по пометке киоска. */
export async function booksWithoutRow(db: DbOrTx): Promise<string[]> {
  const r = await sql<{ id: string }>`
    select f.id::text as id from public.families f where f.source = 'kiosk' and f.moved_to is null
    and not exists (select 1 from public.org_books b where b.family_id = f.id) order by f.created_at, f.id`.execute(db);
  return r.rows.map((x) => x.id);
}

/** Книга у центра, которого здесь сейчас нет (переезжает или уже уехал): код центра. */
export async function awayCenterOf(db: DbOrTx, familyId: string): Promise<string | null> {
  const r = await sql<{ id: string }>`
    select orgs.id from public.org_books b join public.orgs on orgs.id = b.org_id
    where b.family_id = cast(${familyId} as uuid) and b.custody in ('center', 'closed') and ${centerAwaySql}`.execute(db);
  return r.rows[0]?.id ?? null;
}

/**
 * Книга переехала раньше своего центра: её строка — в заготовке центра приёмника, чтобы там она сразу была книгой центра. Денег за заготовкой нет
 * (paid = none): баланс приедет с центром, и строка заменится настоящей. false — заготовки нет.
 */
export async function shellBook(src: DbOrTx, dst: DbOrTx, orgId: string, familyId: string): Promise<boolean> {
  const place = await centerPlace(dst, orgId);
  if (!place?.away) return false;
  const r = await sql<{ r: unknown }>`select to_jsonb(b) as r from public.org_books b where b.org_id = ${orgId} and b.family_id = cast(${familyId} as uuid)`.execute(src);
  if (!r.rows[0]) return false;
  const row = parse(r.rows[0].r);
  const have = async (table: string, id: unknown) => typeof id === "string" && (await sql`select 1 from ${T(table)} t where t.id = cast(${id} as uuid)`.execute(dst)).rows.length > 0;
  const back = await sql`update public.org_books set family_id = cast(${familyId} as uuid) where id = cast(${String(row.id)} as uuid)`.execute(dst);
  if (Number(back.numAffectedRows ?? 0) > 0) return true;
  await insertCenterRows(dst, { name: "org_books" }, [
    {
      ...row,
      paid: "none",
      idem: null,
      first_chapter_at: null,
      charge_family_id: null,
      parent_id: (await have("org_books", row.parent_id)) ? row.parent_id : null,
      volunteer_id: (await have("kiosk_volunteers", row.volunteer_id)) ? row.volunteer_id : null,
    },
  ]);
  return true;
}

/** Строки заготовки: номер строки книги → её семья здесь. */
export async function shellFamilies(db: DbOrTx, orgId: string): Promise<Map<string, string>> {
  const r = await sql<{ id: string; f: string }>`select id::text as id, family_id::text as f from public.org_books where org_id = ${orgId} and family_id is not null`.execute(db);
  return new Map(r.rows.map((x) => [x.id, x.f]));
}

/** Чьи записи начал волонтёр центра: сеанс → волонтёр. Книга приехала раньше настоящей строки волонтёра, при замене строк связь пропала бы. */
export async function sessionVolunteers(tx: DbOrTx, orgId: string): Promise<{ id: string; v: string }[]> {
  const r = await sql<{ id: string; v: string }>`
    select s.id::text as id, s.volunteer_id::text as v from public.sessions s join public.kiosk_volunteers k on k.id = s.volunteer_id where k.org_id = ${orgId}`.execute(tx);
  return r.rows;
}

export async function restoreVolunteers(tx: DbOrTx, rows: readonly { id: string; v: string }[]): Promise<void> {
  if (!rows.length) return;
  await sql`
    update public.sessions s set volunteer_id = k.id
    from jsonb_to_recordset(cast(${JSON.stringify(rows)} as jsonb)) as x(id text, v text) join public.kiosk_volunteers k on k.id::text = x.v
    where s.id::text = x.id`.execute(tx);
}

/** Начало переезда — не раньше, чем столько назад: запросы, которые застали центр открытым, успели закончиться. */
export async function frozenFor(db: DbOrTx, orgId: string, ms: number): Promise<boolean> {
  const r = await sql<{ ok: boolean | null }>`
    select max(at) <= now() - cast(${`${Math.round(ms / 1000)} seconds`} as interval) as ok from public.org_events where org_id = ${orgId} and action = ${MOVE_STARTED}`.execute(db);
  return r.rows[0]?.ok === true;
}

/** Убрать заготовку (перед настоящими строками или при отмене). keepOrg — сама строка orgs остаётся (АКНЦ заведён миграцией в каждом регионе). */
export async function clearShell(tx: DbOrTx, orgId: string, keepOrg: boolean): Promise<void> {
  await sql`delete from public.org_books where org_id = ${orgId}`.execute(tx);
  await sql`delete from public.kiosk_volunteers where org_id = ${orgId}`.execute(tx);
  if (keepOrg) return;
  await sql`delete from public.org_brand where org_id = ${orgId}`.execute(tx);
  await sql`delete from public.orgs where id = ${orgId}`.execute(tx);
}

// ---------------------------------------------------------------- люди и цены

/** Аккаунты по id: id → HMAC почты. */
export async function accountsById(db: DbOrTx, ids: readonly string[]): Promise<Map<string, string>> {
  if (!ids.length) return new Map();
  const r = await sql<{ id: string; h: string }>`select id::text as id, email_hmac as h from public.accounts where id::text = any(${list(ids)})`.execute(db);
  return new Map(r.rows.map((x) => [x.id, x.h]));
}

export async function accountRows(tx: DbOrTx, ids: readonly string[]): Promise<Row[]> {
  if (!ids.length) return [];
  const r = await sql<{ r: unknown }>`select to_jsonb(t) as r from public.accounts t where t.id::text = any(${list(ids)}) order by t.id`.execute(tx);
  return r.rows.map((x) => parse(x.r));
}

/**
 * Из этих людей — те, у кого в этом регионе кроме центра ничего нет: ни книги, которая ещё здесь, ни другого центра. Их вход переезжает вместе
 * с центром; у остальных остаётся здесь, как при переезде одной из нескольких книг (#1114 п. 1).
 */
export async function onlyThisCenter(db: DbOrTx, orgId: string, ids: readonly string[]): Promise<string[]> {
  if (!ids.length) return [];
  const books = ACCOUNT_REFS.map(
    (r) => sql`select r.${sql.id(r.column)}::text as id from ${T(r.table)} r join public.families f on f.id = r.family_id
               where r.${sql.id(r.column)}::text = any(${list(ids)}) and f.moved_to is null`,
  );
  const centers = ACCOUNT_KEEP.map(
    (r) =>
      r.table === "org_members"
        ? sql`select r.${sql.id(r.column)}::text as id from ${T(r.table)} r join public.orgs on orgs.id = r.org_id
               where r.${sql.id(r.column)}::text = any(${list(ids)}) and r.org_id <> ${orgId} and not ${centerAwaySql}`
        : // П0: человек типографии остаётся со своим партнёром в этом регионе
          sql`select r.${sql.id(r.column)}::text as id from ${T(r.table)} r where r.${sql.id(r.column)}::text = any(${list(ids)})`,
  );
  const used = await sql<{ id: string }>`${sql.join([...books, ...centers], sql` union `)}`.execute(db);
  const busy = new Set(used.rows.map((x) => x.id));
  return ids.filter((id) => !busy.has(id));
}

/** Особые цены центра (org_prices): переносятся, только если в приёмнике у него своих нет. */
export async function centerPrices(db: DbOrTx, orgId: string): Promise<Row[]> {
  const r = await sql<{ r: unknown }>`select to_jsonb(t) as r from public.org_prices t where t.org_ref = any(${list(orgRefsOf(orgId))}) order by 1`.execute(db);
  return r.rows.map((x) => parse(x.r));
}
