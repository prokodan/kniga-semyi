import "server-only";
// А1е: порт журнала доступа (ADR 0001 — запросы к базе только в lib/db/**). access_log только дополняется: у роли
// приложения нет update / delete. Без Supabase (локально) — память процесса. Семья для раскрытия — только id и is_demo.
import { getFamilyStore, type MemoryFamilyStore } from "./access";
import { familyBackend } from "./family";
import { sqlAccessRowsSince, sqlAppendAccessLog, sqlFamilyDemoFlag, sqlRecentRead } from "./family/sql";
import { supabaseAccessRowsSince, supabaseAppendAccessLog, supabaseFamilyDemoFlag, supabaseRecentRead } from "./family/supabase";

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

/**
 * Т12 (А5-2): уже есть строка `read` этого сотрудника по этой семье и разделу с момента since (ISO)? Нужна, чтобы журнал не
 * заполнялся при каждой перезагрузке страницы (lib/privacy/reads). Ошибка базы — исключение: вызывающий пишет строку как обычно.
 */
export async function recentRead(k: { actor_id: string; family_id: string; resource: string }, since: string): Promise<boolean> {
  const b = familyBackend();
  if (!b) return memoryAccessLog().some((r) => r.action === "read" && r.actor_id === k.actor_id && r.family_id === k.family_id && r.resource === k.resource && r.at >= since);
  return b.kind === "sql" ? sqlRecentRead(b.sql, k, since) : supabaseRecentRead(b.db, k, since);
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

/** Сколько строк журнала читаем для суточной сводки бота (больше — сводка по первым; это порядок сотен в сутки). */
export const ACCESS_SUMMARY_LIMIT = 20_000;

/**
 * А5-2 (#1120): действие и семья строк журнала с момента `since` — для суточной сводки бота (числа считает lib/bot/access).
 * Ни ролей, ни причин, ни номеров обращений, ни id сотрудников не читаем. Ошибка базы — null (сводка пропускает блок).
 */
export async function accessRowsSince(since: string): Promise<{ action: string; family_id: string | null }[] | null> {
  try {
    const b = familyBackend();
    if (!b) {
      return memoryAccessLog()
        .filter((r) => r.at >= since)
        .map((r) => ({ action: r.action, family_id: r.family_id }));
    }
    return b.kind === "sql" ? await sqlAccessRowsSince(b.sql, since, ACCESS_SUMMARY_LIMIT) : await supabaseAccessRowsSince(b.db, since, ACCESS_SUMMARY_LIMIT);
  } catch {
    return null;
  }
}
