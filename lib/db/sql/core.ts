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

/** Текущее время базы для updated_at и т. п. (одни часы на все экземпляры функций). */
export const now = (): RawBuilder<string> => sql<string>`now()`;

/**
 * Текст по пути внутри jsonb-колонки: `output #>> '{_file,bucket}'` (null, если пути нет). Само значение колонки не читается —
 * для очистки кэша ИИ (тексты и картинки семей не должны попадать в выборку). column — имя колонки; path — константы кода.
 */
export function jsonPathText(column: string, path: readonly string[]): RawBuilder<string | null> {
  return sql<string | null>`${sql.ref(column)} #>> cast(${`{${path.join(",")}}`} as text[])`;
}
