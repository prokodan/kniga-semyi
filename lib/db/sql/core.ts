// А3в: ядро слоя запросов — без server-only и без окружения (тесты в PGlite собирают тот же Kysely).
// Области (lib/db/<область>/sql.ts) берут отсюда только типы и помощники; сырой SQL — только в этой папке.
import { Kysely, PostgresDialect, sql, type PostgresPool, type RawBuilder, type Transaction } from "kysely";
import type { DB } from "./schema";

export type Db = Kysely<DB>;
export type Tx = Transaction<DB>;
/** То, что принимает метод хранилища: база или уже открытая транзакция (вложить метод в чужую транзакцию). */
export type DbOrTx = Kysely<DB> | Transaction<DB>;

export function createDb(pool: PostgresPool | (() => Promise<PostgresPool>)): Db {
  return new Kysely<DB>({ dialect: new PostgresDialect({ pool }) });
}

export type TxOptions = { isolation?: "read committed" | "repeatable read" | "serializable" };

/**
 * Транзакция: всё внутри fn — одним соединением; исключение → rollback и исключение дальше; иначе commit.
 * Уже в транзакции (передан Tx) — fn работает в ней же, без вложенного BEGIN (атомарность у внешнего вызова).
 * В transaction mode пулера это единственный способ держать состояние: `set local …` — только внутри withTx.
 */
export async function withTx<T>(db: DbOrTx, fn: (tx: Tx) => Promise<T>, o: TxOptions = {}): Promise<T> {
  if (db.isTransaction) return fn(db as Tx);
  let b = (db as Db).transaction();
  if (o.isolation) b = b.setIsolationLevel(o.isolation);
  return b.execute(fn);
}

declare const jsonBrand: unique symbol;
/** Значение для колонки json / jsonb — только через json(v): pg иначе отправит JS-массив как массив Postgres. */
export type JsonParam = { readonly [jsonBrand]: true };
export type JsonValue = string | number | boolean | null | JsonValue[] | { [k: string]: JsonValue | undefined };

/** Значение в jsonb: JSON.stringify здесь, приведение типа — в SQL. undefined в объектах выпадает, как в JSON. */
export function json(value: unknown): RawBuilder<JsonParam> {
  const text = JSON.stringify(value ?? null);
  return sql<JsonParam>`cast(cast(${text} as text) as jsonb)`;
}

/** Ф3: jsonb-колонка равна значению — «условная запись»: меняем, только если строку не успели поменять. */
export const jsonIs = (column: string, value: unknown): RawBuilder<boolean> => sql<boolean>`${sql.ref(column)} = ${json(value)}`;

/** Текущее время базы для updated_at и т. п. (одни часы на все экземпляры функций). */
export const now = (): RawBuilder<string> => sql<string>`now()`;

/**
 * А3-5: замок до конца транзакции по строковому ключу — тот же, что берёт SQL-функция (`pg_advisory_xact_lock(hashtextextended(key, 0))`,
 * chapter_refresh_claim): старый путь (rpc) и новый (Kysely) во время выкатки исключают друг друга. Только внутри withTx —
 * в transaction mode пулера замок сессии запрещён (docs/REPOSITORY.md §2 п. 6), а этот снимается на commit / rollback.
 */
export async function xactLock(tx: DbOrTx, key: string): Promise<void> {
  if (!tx.isTransaction) throw new Error("xactLock: только внутри withTx");
  await sql`select pg_advisory_xact_lock(hashtextextended(cast(${key} as text), 0))`.execute(tx);
}

/** Роли, которыми можно стать через asRole (закрытый список: имя роли идёт в SQL идентификатором). */
export const SQL_ROLES = ["keystore_app"] as const;
export type SqlRole = (typeof SQL_ROLES)[number];

/**
 * А4-2: операция под ролью с минимумом прав — `set local role` до конца транзакции (миграция 20261211130000_keystore_role).
 * Своя транзакция — роль снимается на commit / rollback; передана чужая — после fn роль возвращается (`set local role none`),
 * чтобы следующие запросы внешней транзакции не шли под ней. В2: не `set local role none` — это SET без LOCAL (уровень сессии): после commit
 * внешней транзакции он остаётся на соединении пулера (transaction mode, docs/REPOSITORY.md §2 п. 6).
 */
export async function asRole<T>(db: DbOrTx, role: SqlRole, fn: (tx: Tx) => Promise<T>): Promise<T> {
  if (!(SQL_ROLES as readonly string[]).includes(role)) throw new Error("asRole: роль не из списка");
  const outer = db.isTransaction;
  return withTx(db, async (tx) => {
    await sql`set local role ${sql.id(role)}`.execute(tx);
    const out = await fn(tx);
    if (outer) await sql`set local role none`.execute(tx);
    return out;
  });
}

/**
 * А3-5: заголовки запроса для триггеров, которые читают `request.headers` (так их видит PostgREST): story_texts.origin
 * (`x-text-origin`, миграция 20261128213000). `set_config(…, true)` — только до конца этой транзакции (§2 п. 6), поэтому
 * только внутри withTx; ключи — в нижнем регистре, как у PostgREST.
 */
export async function requestHeaders(tx: DbOrTx, headers: Record<string, string>): Promise<void> {
  if (!tx.isTransaction) throw new Error("requestHeaders: только внутри withTx");
  const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  await sql`select set_config('request.headers', cast(${JSON.stringify(lower)} as text), true)`.execute(tx);
}

/**
 * Текст по пути внутри jsonb-колонки: `output #>> '{_file,bucket}'` (null, если пути нет). Само значение колонки не читается —
 * для очистки кэша ИИ (тексты и картинки семей не должны попадать в выборку). column — имя колонки; path — константы кода.
 */
export function jsonPathText(column: string, path: readonly string[]): RawBuilder<string | null> {
  return sql<string | null>`${sql.ref(column)} #>> cast(${`{${path.join(",")}}`} as text[])`;
}

/**
 * Колонка timestamptz равна моменту iso с точностью до миллисекунды: «условная запись» (compare-and-swap) по updated_at.
 * pg отдаёт время с миллисекундами («…123Z»), в базе микросекунды — прямое сравнение с такой строкой не совпало бы никогда.
 * Расстояние строго меньше 1 мс — подходит и усечение, и округление парсера. Две записи одной строки в пределах миллисекунды
 * триггер updated_at (now() по транзакции) различает на деле не хуже: для лока шага этого достаточно.
 */
export const sameInstantMs = (column: string, iso: string): RawBuilder<boolean> =>
  sql<boolean>`abs(extract(epoch from ${sql.ref(column)}) - extract(epoch from cast(${iso} as timestamptz))) < 0.001`;

/**
 * S3d: в jsonb-массиве позиций (колонка column, например orders.items) есть элемент, у которого поле key начинается с prefix
 * (`book.print.`). Не массив — «нет». column и key — константы кода; prefix — параметр (экранирование % и _ не нужно: SKU без них).
 */
export const jsonArrayHasPrefix = (column: string, key: string, prefix: string): RawBuilder<boolean> =>
  sql<boolean>`exists (select 1 from jsonb_array_elements(case when jsonb_typeof(${sql.ref(column)}) = 'array' then ${sql.ref(column)} else '[]'::jsonb end) i where i ->> ${key} like ${`${prefix}%`})`;

/** Х1 (#1570): upsert с потолком — `<table>.<column> + excluded.<column> <= limit` (атомарный резерв бюджета). */
export const sumWithin = (table: string, column: string, limit: number): RawBuilder<boolean> =>
  sql<boolean>`${sql.ref(`${table}.${column}`)} + ${sql.ref(`excluded.${column}`)} <= ${limit}`;

/** Х1 (#1570): `<table>.<column> + delta` (floor0 — не меньше нуля) в update / upsert. */
export const plus = (table: string, column: string, delta: number, o: { floor0?: boolean } = {}): RawBuilder<number> =>
  o.floor0 ? sql<number>`greatest(0, ${sql.ref(`${table}.${column}`)} + ${delta})` : sql<number>`${sql.ref(`${table}.${column}`)} + ${delta}`;
