// А3-5: story_texts на supabase-js — прежний loadStoryTexts (было lib/book/texts.ts), перенесён без изменений: его зовут с
// готовым клиентом бот, скрипты, сказки, киоск и центр (их области — № 6–9). Путь Kysely области book — sql.ts (storyTexts).
// Без `import "server-only"`: модуль берут скрипты (tsx) и тесты без Next.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { StoryTextRow } from "@/lib/book/texts";
import { plainSql } from "../plain";
import { loadStoryTextsSql } from "../sql/story-texts";

const BASE = "story_id, lang, title, text, quote";
/** Л4e: + оригинал на языке рассказа и правки (миграция 20261217180000); до migrate — прежний набор. */
const L4E = `${BASE}, origin, is_original, source_hash`;
// до migrate: помним 10 мин, потом пробуем колонки Л4e снова (миграция применяется после деплоя)
let missingAt = 0;
const missing = () => Date.now() - missingAt < 10 * 60_000;

/** story_texts для глав. Нет таблицы (до migrate) / ошибка — пусто: читаем старые колонки, книга не падает. */
export async function loadStoryTexts(db: SupabaseClient, storyIds: readonly string[]): Promise<StoryTextRow[]> {
  if (storyIds.length === 0) return [];
  const sql = await plainSql(db); // С2: обычный Postgres без Supabase
  if (sql) return loadStoryTextsSql(sql, storyIds);
  const rows: StoryTextRow[] = [];
  for (let i = 0; i < storyIds.length; i += 200) {
    const part = storyIds.slice(i, i + 200);
    type Res = { data: unknown[] | null; error: unknown };
    const read = (cols: string): PromiseLike<Res> => db.from("story_texts").select(cols).in("story_id", part) as unknown as PromiseLike<Res>;
    let { data, error } = await read(missing() ? BASE : L4E);
    if (error && !missing()) {
      ({ data, error } = await read(BASE));
      if (!error) missingAt = Date.now();
    }
    if (error) return [];
    rows.push(...((data ?? []) as unknown as StoryTextRow[]));
  }
  return rows;
}
