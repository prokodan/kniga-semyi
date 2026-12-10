// А3-6: область entities — контрактный тест «память = Kysely (PGlite)» для EntityRepo (словарь имён и главы при замене имени) и
// особенности пути SQL: facts только через json(), error: null — настоящий NULL, пустой patch, текст главы из story_texts.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryEntityRepo } from "@/lib/entities/repo";
import { EntityError, type EntityRepo, type NewEntity } from "@/lib/entities/service";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { Story } from "@/lib/types";
import { SqlEntityRepo } from "./sql";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

type World = { repo: EntityRepo; family(): Promise<{ familyId: string; storyteller: string }>; chapter(f: { familyId: string; storyteller: string }, o: { title: string; text: string; at: string; status?: string; parent?: string; facts?: unknown[] }): Promise<string> };

const entity = (familyId: string, name: string, o: Partial<NewEntity> = {}): NewEntity => ({ family_id: familyId, kind: "person", name_ru: name, name_ko: null, description: null, story_ids: [], source: "auto", ...o });

function contract(name: string, make: () => World) {
  describe(`EntityRepo: ${name}`, () => {
    let w: World;
    let repo: EntityRepo;
    let f: { familyId: string; storyteller: string };
    beforeEach(async () => {
      w = make();
      repo = w.repo;
      f = await w.family();
    });

    it("словарь: вставка, список (своя семья), правка, удаление", async () => {
      const a = await repo.insert(entity(f.familyId, "Анна", { name_ko: "안나", description: "мама", story_ids: [] }));
      expect(a).toMatchObject({ family_id: f.familyId, kind: "person", name_ru: "Анна", name_ko: "안나", description: "мама", source: "auto" });
      expect(a.id).toBeTruthy();
      const other = await w.family();
      await repo.insert(entity(other.familyId, "Чужая"));
      expect((await repo.list(f.familyId)).map((e) => e.name_ru)).toEqual(["Анна"]);
      const upd = await repo.update(a.id, { name_ru: "Анна П.", source: "family", gender: "f" });
      expect(upd).toMatchObject({ id: a.id, name_ru: "Анна П.", source: "family", gender: "f" });
      await repo.remove(a.id);
      expect(await repo.list(f.familyId)).toEqual([]);
    });

    it("имя занято (регистр не важен) — conflict при вставке и правке; правка несуществующей — not_found", async () => {
      const a = await repo.insert(entity(f.familyId, "Анна"));
      const b = await repo.insert(entity(f.familyId, "Борис"));
      await expect(repo.insert(entity(f.familyId, "АННА"))).rejects.toMatchObject({ code: "conflict", message: "Такое имя уже есть в словаре — объедините записи" });
      await expect(repo.update(b.id, { name_ru: "анна" })).rejects.toBeInstanceOf(EntityError);
      await repo.update(b.id, { name_ru: "Борис Б." });
      await expect(repo.update(randomUUID(), { description: "нет такой" })).rejects.toMatchObject({ code: "not_found" });
      expect(a.id).not.toBe(b.id);
    });

    it("главы: свои, без уточнений и отказов, по порядку создания; запись патча (текст, facts, сброс ошибки)", async () => {
      const second = await w.chapter(f, { title: "Вторая", text: "Текст два.", at: "2026-01-02T00:00:00Z" });
      const first = await w.chapter(f, { title: "Первая", text: "Текст один.", at: "2026-01-01T00:00:00Z", facts: [{ type: "person", value: "Анна" }] });
      await w.chapter(f, { title: "Уточнение", text: "…", at: "2026-01-03T00:00:00Z", parent: first });
      await w.chapter(f, { title: "Отказ", text: "…", at: "2026-01-04T00:00:00Z", status: "skipped" });
      const list = await repo.chapters(f.familyId);
      expect(list.map((c) => [c.id, c.title, c.text_ru, c.status])).toEqual([
        [first, "Первая", "Текст один.", "ready"],
        [second, "Вторая", "Текст два.", "ready"],
      ]);
      expect(list[0]!.facts).toEqual([{ type: "person", value: "Анна" }]);
      await repo.saveChapter(first, { text_ru: "Текст про Анну П.", title_ko: null, status: "translating", error: null, facts: [{ type: "person", value: "Анна П." }] });
      const after = (await repo.chapters(f.familyId)).find((c) => c.id === first)!;
      expect(after).toMatchObject({ text_ru: "Текст про Анну П.", title_ko: null, status: "translating", facts: [{ type: "person", value: "Анна П." }] });
      await repo.saveChapter(second, { title: "Вторая (правка)" });
      expect((await repo.chapters(f.familyId)).find((c) => c.id === second)).toMatchObject({ title: "Вторая (правка)", text_ru: "Текст два." });
    });
  });
}

contract("память", () => {
  const stories = new MemoryInterviewRepo();
  return {
    repo: new MemoryEntityRepo(new Map(), stories),
    async family() {
      return { familyId: randomUUID(), storyteller: randomUUID() };
    },
    async chapter(f, o) {
      const id = randomUUID();
      stories.stories.set(id, { id, family_id: f.familyId, storyteller_id: f.storyteller, title: o.title, text_ru: o.text, status: o.status ?? "ready", parent_story_id: o.parent ?? null, created_at: o.at, updated_at: o.at, facts: o.facts ?? [] } as unknown as Story);
      return id;
    },
  };
});

contract("Kysely (PGlite)", () => ({
  repo: new SqlEntityRepo(db),
  async family() {
    const fam = await db.insertInto("families").values({ name: "Семья Э." }).returning("id").executeTakeFirstOrThrow();
    const st = await db.insertInto("storytellers").values({ family_id: fam.id, name: "Рассказчик" }).returning("id").executeTakeFirstOrThrow();
    return { familyId: fam.id, storyteller: st.id };
  },
  async chapter(f, o) {
    const r = await db
      .insertInto("stories")
      .values({ family_id: f.familyId, storyteller_id: f.storyteller, title: o.title, text_ru: o.text, status: o.status as "ready" | "skipped" | undefined ?? "ready", parent_story_id: o.parent ?? null, created_at: o.at, facts: json(o.facts ?? []) })
      .returning("id")
      .executeTakeFirstOrThrow();
    return r.id;
  },
}));

describe("SqlEntityRepo: особенности пути SQL", () => {
  it("текст главы — по правилу story_texts → колонки (правка семьи в story_texts видна)", async () => {
    const fam = await db.insertInto("families").values({ name: "Семья С." }).returning("id").executeTakeFirstOrThrow();
    const st = await db.insertInto("storytellers").values({ family_id: fam.id, name: "Р." }).returning("id").executeTakeFirstOrThrow();
    const s = await db.insertInto("stories").values({ family_id: fam.id, storyteller_id: st.id, status: "ready", text_ru: "Из колонки.", title: "Т" }).returning("id").executeTakeFirstOrThrow();
    await db.updateTable("story_texts").set({ text: "Из story_texts." }).where("story_id", "=", s.id).where("lang", "=", "ru").execute();
    const repo = new SqlEntityRepo(db);
    expect((await repo.chapters(fam.id))[0]!.text_ru).toBe("Из story_texts.");
  });

  it("пустой patch словаря не идёт в SQL: вернётся запись как есть", async () => {
    const fam = await db.insertInto("families").values({ name: "Семья Н." }).returning("id").executeTakeFirstOrThrow();
    const repo = new SqlEntityRepo(db);
    const a = await repo.insert(entity(fam.id, "Нина"));
    expect(await repo.update(a.id, {})).toMatchObject({ id: a.id, name_ru: "Нина" });
    expect(await repo.update(a.id, { description: undefined })).toMatchObject({ id: a.id });
  });

  it("ошибка базы — «словарь: …» / «глава: …» без данных семьи", async () => {
    const repo = new SqlEntityRepo(db);
    await expect(repo.insert(entity(randomUUID(), "Сирота"))).rejects.toThrow(/^словарь: /);
    await expect(repo.saveChapter(randomUUID(), { status: "nope" as never })).rejects.toThrow(/^глава: /);
  });
});
