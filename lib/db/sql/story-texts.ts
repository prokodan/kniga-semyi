// А3-9: чтение story_texts на Kysely — одно место вместо четырёх копий (entities, tale, pipeline, book; #1002-соседство:
// на supabase-js то же делает loadStoryTexts, lib/db/book/texts.ts). Правило прежнее: нет таблицы (до migrate) или ошибка —
// пусто, читаем старые колонки stories, книга и страницы не падают. Пустой список не идёт в SQL (пустой `in ()` ломает pg);
// длинный — частями по 200 id, как loadStoryTexts. Без server-only: тесты в PGlite собирают тот же Kysely.
import type { StoryTextRow } from "@/lib/book/texts";
import type { DbOrTx } from "./core";

const CHUNK = 200;

/** Л4e: колонки оригинала и правок (миграция 20261217180000). Без них (до migrate) — прежний набор, история как до Л4e. */
const BASE = ["story_id", "lang", "title", "text", "quote"] as const;
const L4E = [...BASE, "origin", "is_original", "source_hash"] as const;
// до migrate: помним 10 мин, потом пробуем колонки Л4e снова (миграция применяется после деплоя)
let missingAt = 0;
const missing = () => Date.now() - missingAt < 10 * 60_000;

/** story_texts для историй: story_id, lang, title, text, quote (+ Л4e: origin, is_original, source_hash). Ошибка — пусто. */
export async function loadStoryTextsSql(db: DbOrTx, storyIds: readonly string[]): Promise<StoryTextRow[]> {
  if (storyIds.length === 0) return [];
  const rows: StoryTextRow[] = [];
  for (let i = 0; i < storyIds.length; i += CHUNK) {
    const part = storyIds.slice(i, i + CHUNK);
    const read = (cols: readonly (typeof L4E)[number][]) => db.selectFrom("story_texts").select([...cols]).where("story_id", "in", part).execute() as Promise<StoryTextRow[]>;
    try {
      rows.push(...(await read(missing() ? BASE : L4E)));
    } catch {
      if (missing()) return [];
      // до migrate колонок Л4e нет — прежний набор (10 мин)
      try {
        rows.push(...(await read(BASE)));
        missingAt = Date.now();
      } catch {
        return [];
      }
    }
  }
  return rows;
}
