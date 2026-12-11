import "server-only";
// S1б: хранилище входа. Новая область — только Kysely (старого пути supabase-js у неё нет), поэтому в SQL_AREAS
// стоит prod: true: флаг repo_sql на неё не влияет. Без DATABASE_URL: локально и в тестах — память процесса;
// на превью и в проде — null (вход «не настроен»: экран входа так и скажет, в лог сервера — имена недостающих переменных).
import { MemoryAuthStore, type AuthStore } from "@/lib/auth/store";
import { appEnv } from "@/lib/hosting";
import { getFamilyStore } from "@/lib/db/access";
import { regionsRouting } from "@/lib/db";
import { isSqlConfigured, sqlFor } from "@/lib/db/sql";
import { MemoryMailLog, type MailLogStore } from "@/lib/mail/log";
import { SqlMailLog } from "./mail-log";
import { SqlAuthStore } from "./sql";

const g = globalThis as { __authMemory?: MemoryAuthStore; __mailLogMemory?: MemoryMailLog };

export function authStore(): AuthStore | null {
  const db = isSqlConfigured() ? sqlFor("auth") : null;
  if (db) return new SqlAuthStore(db, authOpts());
  if (appEnv() !== "development") return null;
  // локально без DATABASE_URL: аккаунты в памяти процесса, семьи — из того же FamilyStore, что у страниц
  return (g.__authMemory ??= new MemoryAuthStore(async (id) => {
    const v = await getFamilyStore().getFamilyById(id);
    return v ? { id: v.family.id, name: v.family.name, contact: v.family.contact, created_at: v.family.created_at } : null;
  }));
}

/**
 * А2ж (#1067): хранилище входа РЕГИОНА аккаунта (не выкладки) — вход на глобальном хосте, когда аккаунт живёт в другом
 * регионе: код выдаёт и проверяет база региона (Kysely на `<ПРЕФИКС>DATABASE_URL`). eu — authStore(). Регион не активен /
 * не настроен — RegionUnavailableError (из sqlFor), адреса нет — null.
 */
export function authStoreFor(region: string): AuthStore | null {
  if (region === "eu") return authStore();
  const db = sqlFor("auth", region);
  return db ? new SqlAuthStore(db, authOpts()) : null;
}

/** А6-2 (#1114 п. 2): участник, объединённый переездом, — роль после кода. Колонка — миграция 20261213090000; без флага не читаем. */
const authOpts = () => ({ mergeGate: regionsRouting() });

/** S1в: журнал писем (mail_log) — в той же базе, что вход. Без DATABASE_URL: локально память, на превью и в проде — null (журнал не пишем). */
export function mailLogStore(): MailLogStore | null {
  const db = isSqlConfigured() ? sqlFor("auth") : null;
  if (db) return new SqlMailLog(db);
  return appEnv() === "development" ? (g.__mailLogMemory ??= new MemoryMailLog()) : null;
}

export { SqlAuthStore, SqlMailLog };
