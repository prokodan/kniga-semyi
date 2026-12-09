// А1г № 2: порт очереди пересборки глав (таблица chapter_refresh) для таймера kick — один лёгкий запрос «очередь пустая?».
// Здесь (lib/db), не в lib/book: правило долга переносимости (AGENTS.md) — .from вне lib/db не добавляем.
// Без `import "server-only"`: клиент передаётся параметром; тесты гоняют модуль без Next.
import type { SupabaseClient } from "@supabase/supabase-js";

/** Строк в chapter_refresh нет (count без выборки строк). Сбой запроса — false: «не пусто», ничего не пропускаем. */
export async function chapterRefreshEmpty(db: SupabaseClient): Promise<boolean> {
  const { count, error } = await db.from("chapter_refresh").select("family_id", { count: "exact", head: true });
  return !error && count === 0;
}
