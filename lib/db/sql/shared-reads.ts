// П3, № 9 (osmotr/optimizatsiya.md): страница собирается из десятков частей, и каждая сама спрашивает базу «чья ссылка»,
// «кто владелец», «какие права» — страница книги /f читала одну и ту же строку до десяти раз, по очереди. Здесь — одно место:
// одинаковое чтение (тот же SQL и те же параметры, та же база) внутри ПОКАЗА ОДНОЙ СТРАНИЦЫ идёт в базу один раз.
//
// Границы (тест — shared-reads.test.ts):
//  · память живёт только в показе страницы (React cache()): ручки API, действия форм и задания читают, как раньше, каждый раз;
//  · первая же запись, транзакция, сырой SQL или замок строки — и до конца показа память выключена: прочитать своё старое нельзя;
//  · не дольше двух секунд — хвосты после ответа (after) и ожидания в цикле не живут на старом;
//  · каждому — своя копия строк; сбой не запоминается.
import { cache } from "react";
import type { CompiledQuery, QueryResult } from "kysely";
import type { Db } from "./core";

export const SHARED_READ_MS = 2000;

interface Hit {
  at: number;
  result: Promise<QueryResult<unknown>>;
}
export interface ReadScope {
  /** Была запись / транзакция / сырой SQL — дальше всё читаем заново */
  off: boolean;
  hits: Map<Db, Map<string, Hit>>;
}
export const newReadScope = (): ReadScope => ({ off: false, hits: new Map() });

/** Память показа страницы. Вне показа React cache() ничего не помнит — каждый вызов даёт новую, пустую. */
export const renderReadScope: () => ReadScope = cache(newReadScope);

/** Ключ чтения или null — такое не запоминаем: не select из таблицы, замок строки, непростые параметры. */
function readKey(q: CompiledQuery): string | null {
  const node = q.query;
  if (node.kind !== "SelectQueryNode" || !("from" in node) || !node.from || ("endModifiers" in node && node.endModifiers?.length)) return null;
  const params: string[] = [];
  for (const p of q.parameters) {
    if (p === null || typeof p === "string" || typeof p === "number" || typeof p === "boolean") params.push(`${typeof p}:${JSON.stringify(p)}`);
    else if (p instanceof Date) params.push(`date:${p.getTime()}`);
    else return null;
  }
  return `${q.sql}\n${params.join("\n")}`;
}

/** Своя копия значения из pg: строки, числа, массивы, jsonb, Date, Buffer (structuredClone превратил бы Buffer в Uint8Array). */
function copy<T>(v: T): T {
  if (v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map(copy) as T;
  if (v instanceof Date) return new Date(v.getTime()) as T;
  if (Buffer.isBuffer(v)) return Buffer.from(v) as T;
  const proto = Object.getPrototypeOf(v) as unknown;
  if (proto !== Object.prototype && proto !== null) return v;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x)])) as T;
}

/**
 * Включить общее чтение у Kysely этого модуля. Меняем исполнитель самого экземпляра: все запросы областей (selectFrom, …)
 * идут через него, поэтому в самих областях и страницах ничего менять не нужно.
 */
export function shareReads(db: Db, scopeOf: () => ReadScope = renderReadScope, clock: () => number = Date.now): Db {
  const ex = db.getExecutor();
  const run = ex.executeQuery.bind(ex);
  ex.executeQuery = (async (q, options) => {
    const scope = scopeOf();
    const key = readKey(q);
    if (key === null) scope.off = true;
    if (key === null || scope.off || options) return run(q, options);
    let mine = scope.hits.get(db);
    if (!mine) scope.hits.set(db, (mine = new Map()));
    const hits = mine;
    let hit = hits.get(key);
    if (!hit || clock() - hit.at >= SHARED_READ_MS) {
      const fresh: Hit = { at: clock(), result: run(q) };
      fresh.result.catch(() => {
        if (hits.get(key) === fresh) hits.delete(key);
      });
      hits.set(key, (hit = fresh));
    }
    const r = await hit.result;
    return { ...r, rows: copy(r.rows) };
  }) as typeof ex.executeQuery;
  // транзакция и отдельное соединение (withTx, connection()) работают своим исполнителем — мимо памяти; после них читаем заново
  const withProvider = ex.withConnectionProvider.bind(ex);
  ex.withConnectionProvider = (p) => {
    scopeOf().off = true;
    return withProvider(p);
  };
  return db;
}
