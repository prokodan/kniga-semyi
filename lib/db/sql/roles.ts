// А4-3 (#1044): проверки ролей базы для /api/health (изоляция keystore, ADR 0002 §2.1) — сырой SQL живёт только в lib/db/sql.
// Наружу — только признаки (да / нет), без имён ролей и адресов.
import { sql } from "kysely";
import type { DbOrTx } from "./core";

/** Вход (session_user) — именно эта роль. */
export async function sessionUserIs(db: DbOrTx, role: string): Promise<boolean> {
  const r = await sql<{ ok: boolean }>`select session_user::text = ${role} as ok`.execute(db);
  return r.rows[0]?.ok === true;
}

/**
 * Текущая роль не может «стать» `role` (не член) и не член владельца таблицы `schema.table` — то есть не видит её строк в обход
 * RLS. Нет роли или таблицы — false (не можем подтвердить изоляцию).
 */
export async function cannotReachTable(db: DbOrTx, role: string, schema: string, table: string): Promise<boolean> {
  const r = await sql<{ ks: boolean | null; own: boolean | null }>`
    select
      (select pg_has_role(current_user, oid, 'MEMBER') from pg_roles where rolname = ${role}) as ks,
      (select pg_has_role(current_user, tableowner, 'MEMBER') from pg_tables where schemaname = ${schema} and tablename = ${table}) as own
  `.execute(db);
  const row = r.rows[0];
  return row?.ks === false && row?.own === false;
}
