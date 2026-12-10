// А3-9: чтение story_texts на Kysely — одно место вместо четырёх копий (entities, tale, pipeline, book; #1002-соседство:
// на supabase-js то же делает loadStoryTexts, lib/db/book/texts.ts). Правило прежнее: нет таблицы (до migrate) или ошибка —
// пусто, читаем старые колонки stories, книга и страницы не падают. Пустой список не идёт в SQL (пустой `in ()` ломает pg);
// длинный — частями по 200 id, как loadStoryTexts. Без server-only: тесты в PGlite собирают тот же Kysely.
import type { StoryTextRow } from "@/lib/book/texts";
import type { DbOrTx } from "./core";

const CHUNK = 200;

/** story_texts для историй: story_id, lang, title, text, quote. Ошибка любой части — пусто целиком (как loadStoryTexts). */
export async function loadStoryTextsSql(db: DbOrTx, storyIds: readonly string[]): Promise<StoryTextRow[]> {
  if (storyIds.length === 0) return [];
  const rows: StoryTextRow[] = [];
  for (let i = 0; i < storyIds.length; i += CHUNK) {
    try {
      rows.push(
        ...((await db
          .selectFrom("story_texts")
          .select(["story_id", "lang", "title", "text", "quote"])
          .where("story_id", "in", storyIds.slice(i, i + CHUNK))
          .execute()) as StoryTextRow[]),
      );
    } catch {
      return [];
    }
  }
  return rows;
}
