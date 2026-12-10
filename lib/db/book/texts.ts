// А3-5: story_texts на supabase-js — прежний loadStoryTexts (было lib/book/texts.ts), перенесён без изменений: его зовут с
// готовым клиентом бот, скрипты, сказки, киоск и центр (их области — № 6–9). Путь Kysely области book — sql.ts (storyTexts).
// Без `import "server-only"`: модуль берут скрипты (tsx) и тесты без Next.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { StoryTextRow } from "@/lib/book/texts";

/** story_texts для глав. Нет таблицы (до migrate) / ошибка — пусто: читаем старые колонки, книга не падает. */
export async function loadStoryTexts(db: SupabaseClient, storyIds: readonly string[]): Promise<StoryTextRow[]> {
  if (storyIds.length === 0) return [];
  const rows: StoryTextRow[] = [];
  for (let i = 0; i < storyIds.length; i += 200) {
    const { data, error } = await db.from("story_texts").select("story_id, lang, title, text, quote").in("story_id", storyIds.slice(i, i + 200));
    if (error) return [];
    rows.push(...((data ?? []) as StoryTextRow[]));
  }
  return rows;
}
