// А3-6: область decisions — контрактный тест «память = Kysely (PGlite)» для хранения решений семьи (lib/decisions/store.ts) и
// запросы «Решений» на Kysely: карточки «Проверьте слово», показ главы (book_chapters.review: NULL ≠ JSON null), анкета рассказчика,
// родители на древе. Все миграции прогоняются в PGlite (docs/REPOSITORY.md §3).
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { applyProfileFromStory, decideByFamily, parentEntityId } from "@/lib/decisions";
import { loadDecisions, saveDecision } from "@/lib/decisions/store";
import { loadWordChecks } from "@/lib/decisions/words-db";
import { SqlDecisionsDb } from "./sql";
import type { DecisionsDb } from "./types";

vi.mock("server-only", () => ({}));

// какой адаптер сейчас «в базе»: null — память процесса, иначе Kysely на PGlite
let backend: DecisionsDb | null = null;
vi.mock("@/lib/db/decisions", () => ({ decisionsDb: () => backend }));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const newFamily = async () => {
  const f = await db.insertInto("families").values({ name: "Семья Р." }).returning("id").executeTakeFirstOrThrow();
  const st = await db.insertInto("storytellers").values({ family_id: f.id, name: "Рассказчик" }).returning("id").executeTakeFirstOrThrow();
  return { familyId: f.id, storytellerId: st.id };
};

function contract(name: string, setup: () => Promise<string>) {
  describe(`решения семьи: ${name}`, () => {
    let familyId: string;
    beforeEach(async () => {
      familyId = await setup();
    });

    it("решение и данные пишутся порознь: ответ семьи и перевод рецепта друг друга не затирают", async () => {
      expect(await loadDecisions(familyId)).toEqual([]);
      expect(await saveDecision(familyId, "recipe", "r1", { payload: { hash: "h", tr: { ko: "x" } } })).toBe(true);
      expect(await saveDecision(familyId, "recipe", "r1", { choice: "hide" })).toBe(true);
      let row = (await loadDecisions(familyId)).find((d) => d.key === "r1")!;
      expect(row).toMatchObject({ kind: "recipe", key: "r1", choice: "hide", payload: { hash: "h", tr: { ko: "x" } } });
      expect(row.decided_at).toBeTruthy();
      expect(await saveDecision(familyId, "recipe", "r1", { choice: null })); // «показать» — снять решение
      row = (await loadDecisions(familyId)).find((d) => d.key === "r1")!;
      expect(row).toMatchObject({ choice: null, decided_at: null, payload: { hash: "h", tr: { ko: "x" } } });
      expect(await saveDecision(familyId, "recipe", "r1", { payload: { hash: "h2" } })).toBe(true);
      expect((await loadDecisions(familyId))[0]!.payload).toEqual({ hash: "h2" });
    });

    it("решения разных видов и ключей — отдельные строки", async () => {
      await saveDecision(familyId, "conflict", "k1", { choice: "keep" });
      await saveDecision(familyId, "profile", "k1", { choice: "keep" });
      await saveDecision(familyId, "conflict", "k2", { choice: "keep" });
      expect((await loadDecisions(familyId)).map((d) => `${d.kind}:${d.key}`).sort()).toEqual(["conflict:k1", "conflict:k2", "profile:k1"]);
    });
  });
}

contract("память", async () => {
  backend = null;
  return randomUUID();
});
contract("Kysely (PGlite)", async () => {
  backend = new SqlDecisionsDb(db);
  return (await newFamily()).familyId;
});

describe("SqlDecisionsDb: запросы «Решений»", () => {
  beforeEach(() => {
    backend = new SqlDecisionsDb(db);
  });

  it("«Проверьте слово»: карточки только у историй с неуверенными словами; ответ ищет рассказ своей семьи; отметка «правила семья»", async () => {
    const f = await newFamily();
    const other = await newFamily();
    const unsure = [{ heard: "Алма", suggestion: "Алмата", sentence: "Мы ехали в Алма.", confidence: "low" }];
    const s1 = await db.insertInto("stories").values({ family_id: f.familyId, storyteller_id: f.storytellerId, status: "ready", title: "Дорога", text_ru: "Мы ехали в Алма.", quote: "Цитата", asr_unsure: json(unsure) }).returning("id").executeTakeFirstOrThrow();
    await db.insertInto("stories").values({ family_id: f.familyId, storyteller_id: f.storytellerId, status: "ready", text_ru: "Без сомнений." }).execute();
    await db.insertInto("stories").values({ family_id: f.familyId, storyteller_id: f.storytellerId, status: "ready", text_ru: "Уточнение.", parent_story_id: s1.id, asr_unsure: json(unsure) }).execute();
    const d = new SqlDecisionsDb(db);
    expect((await d.wordStories(f.familyId)).map((s) => s.id)).toEqual([s1.id]);
    expect(await d.wordStories(other.familyId)).toEqual([]);
    expect((await loadWordChecks(f.familyId, [])).length).toBe(1);
    expect(await d.wordStory(f.familyId, s1.id)).toMatchObject({ id: s1.id, quote: "Цитата", title: "Дорога", asr_unsure: unsure });
    expect(await d.wordStory(other.familyId, s1.id)).toBeNull();
    await d.markFamilyEdited(s1.id);
    const origin = await db.selectFrom("story_texts").select("origin").where("story_id", "=", s1.id).where("lang", "=", "ru").executeTakeFirstOrThrow();
    expect(origin.origin).toBe("family");
  });

  it("показ главы: «вернуть как было» пишет настоящий NULL, не jsonb 'null'; чужая семья главу не видит", async () => {
    const f = await newFamily();
    const other = await newFamily();
    const ch = await db
      .insertInto("book_chapters")
      .values({ family_id: f.familyId, storyteller_id: f.storytellerId, block: "roots", lang: "ru", source_hash: "h1", status: "ready", text: "Глава.", review: json({ show: "chapter", by: "семья", at: "2026-12-10T00:00:00Z", hash: "h1", was: "ready" }) })
      .returning("id")
      .executeTakeFirstOrThrow();
    const d = new SqlDecisionsDb(db);
    expect(await d.chapterRow(other.familyId, ch.id)).toBeNull();
    expect(await d.chapterRow(f.familyId, ch.id)).toMatchObject({ id: ch.id, block: "roots", lang: "ru", status: "ready", source_hash: "h1", text: "Глава." });
    expect(await decideByFamily(f.familyId, { type: "chapter", id: ch.id }, "reset")).toMatchObject({ ok: true, message: "Вернули, как было.", chapter: { family_id: f.familyId, storyteller_id: f.storytellerId, block: "roots" } });
    const after = await pg.query<{ is_null: boolean }>("select review is null as is_null from book_chapters where id = $1", [ch.id]);
    expect(after.rows[0]!.is_null).toBe(true);
    expect(await decideByFamily(other.familyId, { type: "chapter", id: ch.id }, "reset")).toMatchObject({ ok: false, message: "Не нашли эту главу — обновите страницу." });
  });

  it("анкета «как в рассказе»: год и место рождения рассказчика своей семьи", async () => {
    const f = await newFamily();
    const conflict = (field: "birth_year" | "birth_place", value: string) => ({ field, profile: "—", story: { storyId: "s", block: "roots", chapter: "Корни", title: "Т", said: "…", value } }) as never;
    expect(await applyProfileFromStory(f.familyId, f.storytellerId, conflict("birth_year", "1949"))).toMatchObject({ ok: true });
    expect(await applyProfileFromStory(f.familyId, f.storytellerId, conflict("birth_place", "  Алматы  "))).toMatchObject({ ok: true });
    expect(await applyProfileFromStory(f.familyId, f.storytellerId, conflict("birth_year", "1700"))).toMatchObject({ ok: false });
    const st = await db.selectFrom("storytellers").select(["birth_year", "birth_place"]).where("id", "=", f.storytellerId).executeTakeFirstOrThrow();
    expect(st).toEqual({ birth_year: 1949, birth_place: "Алматы" });
    expect(await new SqlDecisionsDb(db).setStorytellerProfile(randomUUID(), f.storytellerId, { birth_year: 1960 })).toBeNull(); // чужая семья — ничего не меняет
    expect((await db.selectFrom("storytellers").select("birth_year").where("id", "=", f.storytellerId).executeTakeFirstOrThrow()).birth_year).toBe(1949);
  });

  it("родитель на древе, вписанный семьёй: рассказчик → человек → родители → имя и пол", async () => {
    const f = await newFamily();
    const me = await db.insertInto("family_entities").values({ family_id: f.familyId, kind: "person", name_ru: "Я", source: "family" }).returning("id").executeTakeFirstOrThrow();
    const mom = await db.insertInto("family_entities").values({ family_id: f.familyId, kind: "person", name_ru: "Мама Лиза", source: "family", gender: "f" }).returning("id").executeTakeFirstOrThrow();
    const dad = await db.insertInto("family_entities").values({ family_id: f.familyId, kind: "person", name_ru: "Папа Ким", source: "auto", gender: "m" }).returning("id").executeTakeFirstOrThrow();
    await db.insertInto("family_relations").values([{ family_id: f.familyId, from_entity_id: mom.id, to_entity_id: me.id, kind: "parent" }, { family_id: f.familyId, from_entity_id: dad.id, to_entity_id: me.id, kind: "parent" }]).execute();
    await db.updateTable("storytellers").set({ entity_id: me.id }).where("id", "=", f.storytellerId).execute();
    const d = new SqlDecisionsDb(db);
    expect(await d.parentIds(f.familyId, me.id)).toHaveLength(2);
    expect(await parentEntityId(d, f.familyId, f.storytellerId, { field: "mother", profile: "Мама Лиза" })).toBe(mom.id);
    expect(await parentEntityId(d, f.familyId, f.storytellerId, { field: "father", profile: "Папа Ким" })).toBeNull(); // не «семья» — не наше
    expect(await parentEntityId(d, f.familyId, f.storytellerId, { field: "mother", profile: "Другая" })).toBeNull();
    expect(await d.entitiesByIds(f.familyId, [])).toEqual([]);
    expect((await d.familyEntities(f.familyId)).map((e) => e.name_ru).sort()).toEqual(["Мама Лиза", "Папа Ким", "Я"]);
  });
});
