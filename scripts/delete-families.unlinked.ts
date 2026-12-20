// Ф1 (#1621): строки семьи без внешнего ключа на families — каскад удаления их не уносит, скрипт удаляет их сам после строки
// семьи (тот же порядок, что у задания кабинета families.deletion_due: onDeleted → audiobookShares().remove).
// Через PostgREST (как остальные строки скрипта) — не supabase-js `.from`, счётчик долга переносимости (ADR 0001) не растёт.
// В строках — только id семьи и числа (не содержимое).

/** Таблицы с family_id без FK: audiobook_shares — номер ссылки родных на аудиокнигу (Х1 #1570). */
export const UNLINKED = ["audiobook_shares"] as const;
export type UnlinkedTable = (typeof UNLINKED)[number];

/** Таблицы ещё нет (до migrate) — не ошибка: удалять нечего. */
const MISSING = /HTTP 404|PGRST204|PGRST205|42P01/;

/**
 * Удалить строки семьи из таблиц без FK. del — DELETE по фильтру `family_id=eq.<id>`. Таблицы нет — пропуск;
 * другая ошибка — наружу (отчёт «удалена, но остались хвосты» покажет leftovers).
 */
export async function deleteUnlinked(del: (table: UnlinkedTable, filter: string) => Promise<void>, familyId: string): Promise<UnlinkedTable[]> {
  const done: UnlinkedTable[] = [];
  for (const t of UNLINKED) {
    try {
      await del(t, `family_id=eq.${familyId}`);
      done.push(t);
    } catch (e) {
      if (!MISSING.test(e instanceof Error ? e.message : "")) throw e;
    }
  }
  return done;
}
