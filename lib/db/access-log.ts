import "server-only";
// А1е: порт журнала доступа (ADR 0001 — запросы к базе только в lib/db/**). access_log только дополняется: у роли
// приложения нет update / delete. Без Supabase (локально) — память процесса. Семья для раскрытия — только id и is_demo.
import { getDbOrNull } from "./index";
import { getFamilyStore, type MemoryFamilyStore } from "./access";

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
  const db = getDbOrNull();
  if (!db) {
    memoryAccessLog().push({ ...row, at: new Date().toISOString() });
    return;
  }
  const { error } = await db.from("access_log").insert(row);
  if (error) {
    console.error("[access_log] запись:", error.code ?? "", error.message.slice(0, 120));
    throw new Error("access_log");
  }
}

/** Есть ли семья и демо ли она (имя и токен не читаем). */
export async function familyDemoFlag(id: string): Promise<{ isDemo: boolean } | null> {
  const db = getDbOrNull();
  if (!db) {
    const f = (getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(id);
    return f ? { isDemo: Boolean(f.is_demo) } : null;
  }
  const { data, error } = await db.from("families").select("id, is_demo").eq("id", id).maybeSingle();
  if (error) throw new Error("families");
  return data ? { isDemo: Boolean((data as { is_demo: boolean | null }).is_demo) } : null;
}
