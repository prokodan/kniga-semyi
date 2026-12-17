// А3-9: общий чтение story_texts на Kysely (вместо четырёх копий в entities, tale, pipeline, book): пусто, части по 200,
// ошибка (нет таблицы) — пусто, как loadStoryTexts на supabase-js.
import { PGlite } from "@electric-sql/pglite";
import type { PGlite as Pg } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Db } from "./core";
import { loadStoryTextsSql } from "./story-texts";
import { migratedPglite, pgliteDb } from "./testing/pglite";

let pg: Pg;
let db: Db;
const stories: string[] = [];

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  const f = await db.insertInto("families").values({ name: "Т" }).returning("id").executeTakeFirstOrThrow();
  const st = await db.insertInto("storytellers").values({ family_id: f.id, name: "Рассказчик-тест" }).returning("id").executeTakeFirstOrThrow();
  // 205 историй: больше одной части по 200
  for (let i = 0; i < 205; i++) {
    const s = await db
      .insertInto("stories")
      .values({ family_id: f.id, storyteller_id: st.id, status: "ready", title: `Глава ${i}`, text_ru: `Текст ${i}` })
      .returning("id")
      .executeTakeFirstOrThrow();
    stories.push(s.id);
  }
}, 120_000);
afterAll(async () => {
  await pg.close();
});

describe("loadStoryTextsSql", () => {
  it("пустой список — пусто, без запроса", async () => {
    expect(await loadStoryTextsSql(db, [])).toEqual([]);
  });

  it("строки story_texts (зеркало колонок stories): ru у каждой истории; ids больше 200 читаются частями без потерь", async () => {
    const rows = await loadStoryTextsSql(db, stories);
    const ru = rows.filter((r) => r.lang === "ru");
    expect(new Set(ru.map((r) => r.story_id)).size).toBe(205);
    expect(ru.find((r) => r.story_id === stories[204])).toMatchObject({ title: "Глава 204", text: "Текст 204" });
    expect(Object.keys(rows[0]!).sort()).toEqual(["is_original", "lang", "origin", "quote", "source_hash", "story_id", "text", "title"]);
  });

  it("чужие id и несуществующая история — просто нет строк", async () => {
    expect(await loadStoryTextsSql(db, ["00000000-0000-4000-8000-000000000000"])).toEqual([]);
  });

  it("нет таблицы (до migrate) — пусто, не исключение: читаем старые колонки", async () => {
    const bare = new PGlite();
    const { db: empty } = pgliteDb(bare);
    expect(await loadStoryTextsSql(empty, ["00000000-0000-4000-8000-000000000000"])).toEqual([]);
    await bare.close();
  });
});
