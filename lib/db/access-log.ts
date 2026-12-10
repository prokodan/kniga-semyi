import "server-only";
// А1е: порт журнала доступа (ADR 0001 — запросы к базе только в lib/db/**). access_log только дополняется: у роли
// приложения нет update / delete. Без Supabase (локально) — память процесса. Семья для раскрытия — только id и is_demo.
import { getFamilyStore, type MemoryFamilyStore } from "./access";
import { familyBackend } from "./family";
import { sqlAppendAccessLog, sqlFamilyDemoFlag } from "./family/sql";
import { supabaseAppendAccessLog, supabaseFamilyDemoFlag } from "./family/supabase";

export type AccessLogRow = {
  actor_kind: "family" | "org" | "operator" | "superadmin" | "system";
  actor_id: string;
  family_id: string | null;
  action: string;
  resource: string | null;
  reason_code: string | null;
  ticket: string | null;
  ip_hash: string | null;
};

const g = globalThis as { __accessLog?: (AccessLogRow & { at: string })[] };

/** Журнал в памяти (локально без Supabase). */
export function memoryAccessLog(): (AccessLogRow & { at: string })[] {
  return (g.__accessLog ??= []);
}

/** Строка access_log. Ошибка — исключение (вызывающий не открывает данные). Текст ошибки без данных семьи. */
export async function appendAccessLog(row: AccessLogRow): Promise<void> {
  const b = familyBackend(); // А3б: Kysely или supabase-js; null — памяти процесса
  if (!b) {
    memoryAccessLog().push({ ...row, at: new Date().toISOString() });
    return;
  }
  return b.kind === "sql" ? sqlAppendAccessLog(b.sql, row) : supabaseAppendAccessLog(b.db, row);
}

/** Есть ли семья и демо ли она (имя и токен не читаем). */
export async function familyDemoFlag(id: string): Promise<{ isDemo: boolean } | null> {
  const b = familyBackend();
  if (!b) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(id);
    return f ? { isDemo: Boolean(f.is_demo) } : null;
  }
  return b.kind === "sql" ? sqlFamilyDemoFlag(b.sql, id) : supabaseFamilyDemoFlag(b.db, id);
}
