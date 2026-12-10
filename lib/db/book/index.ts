import "server-only";
// А3-5: выбор адаптера области book. Kysely — если путь SQL (флаг repo_sql или prod: true у области в lib/db/sql/areas.ts,
// и задан DATABASE_URL); иначе прежний supabase-js; без базы — null (вызывающий берёт память процесса, как раньше).
// Сборщик, очередь и бот зовут книгу с готовым клиентом supabase-js (bookRepoFor(db)): на пути SQL клиент не нужен для
// запросов (файлы аудио — через порт хранилища, он по-прежнему берёт клиент). Документ — docs/REPOSITORY.md §5–§6.
import type { SupabaseClient } from "@supabase/supabase-js";
import { getDbOrNullFor } from "../index";
import { familyRegion } from "../region-scope";
import { sqlFor, type Db } from "../sql";
import { SqlBookRepo } from "./sql";
import { SupabaseBookRepo } from "./supabase";
import type { BookRepo } from "./types";

export type BookBackend = { kind: "sql"; sql: Db } | { kind: "supabase"; db: SupabaseClient };

/** Путь области: Kysely, supabase-js или null (нет базы — память процесса). */
export function bookBackend(): BookBackend | null {
  const sql = sqlFor("book", familyRegion());
  if (sql) return { kind: "sql", sql };
  const db = getDbOrNullFor(familyRegion());
  return db ? { kind: "supabase", db } : null;
}

/** Хранилище книги на базе или null (без базы — память процесса у вызывающего, как раньше). */
export function bookRepoOrNull(): BookRepo | null {
  const b = bookBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlBookRepo(b.sql) : new SupabaseBookRepo(b.db);
}

/** Хранилище книги для кода, которому клиент передали (сборщик, очередь): Kysely на пути SQL, иначе этот клиент. */
export function bookRepoFor(db: SupabaseClient): BookRepo {
  const sql = sqlFor("book", familyRegion());
  return sql ? new SqlBookRepo(sql) : new SupabaseBookRepo(db);
}

export { SqlBookRepo, SupabaseBookRepo };
export { SqlRefreshStore } from "./refresh-sql";
export type * from "./types";
