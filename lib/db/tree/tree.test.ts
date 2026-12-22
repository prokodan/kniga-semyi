// А3-6: область tree — контрактный тест «память = Kysely (PGlite)» для TreeRepo (чтение, люди, связи, рассказчик, пол) и
// особенности пути SQL: конфликт имени (23505) и пустой patch. Все миграции прогоняются в PGlite (docs/REPOSITORY.md §3).
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryTreeRepo } from "@/lib/tree/repo";
import { TreeConflictError, type NewPerson, type TreeRepo } from "@/lib/tree/store";
import type { Story, Storyteller } from "@/lib/types";
import { SqlTreeRepo, sqlEntityPhotoPath } from "./sql";
import { SupabaseTreeRepo } from "./supabase";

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

type World = { repo: TreeRepo; seed(): Promise<{ familyId: string; storytellerId: string; storyId: string }> };
const g = globalThis as { __entityMemory?: unknown; __treeMemory?: unknown; __familyMemoryStore?: { storytellers: Map<string, Storyteller>; stories: Map<string, Story> } };

const person = (familyId: string, name: string, o: Partial<NewPerson> = {}): NewPerson => ({
  id: randomUUID(),
  family_id: familyId,
  kind: "person",
  name_ru: name,
  name_ko: null,
  description: null,
  story_ids: [],
  source: "auto",
  birth_year: null,
  death_year: null,
  gender: null,
  ...o,
});

function contract(name: string, make: () => World) {
  describe(`TreeRepo: ${name}`, () => {
    let w: World;
    let repo: TreeRepo;
    let ids: { familyId: string; storytellerId: string; storyId: string };
    beforeEach(async () => {
      w = make();
      repo = w.repo;
      ids = await w.seed();
    });

    it("чтение: рассказчик, главы (без уточнений и отказов), пустой словарь и древо", async () => {
      const src = await repo.load(ids.familyId);
      expect(src.entities).toEqual([]);
      expect(src.relations).toEqual([]);
      expect(src.storytellers.map((s) => [s.id, s.name])).toEqual([[ids.storytellerId, "Рассказчик"]]);
      expect(src.chapters).toEqual([{ id: ids.storyId, storyteller_id: ids.storytellerId, facts: [{ type: "person", value: "Бабушка" }], question_id: "childhood-01", text_ru: "Текст." }]);
    });

    it("люди: вставка; то же имя (регистр не важен) — одному конфликт, в пачке пропуск; правка в занятое имя — конфликт", async () => {
      const a = person(ids.familyId, "Анна");
      expect(await repo.insertPeople([a])).toEqual([a.id]);
      await expect(repo.insertPeople([person(ids.familyId, "анна")])).rejects.toBeInstanceOf(TreeConflictError);
      const b = person(ids.familyId, "Борис");
      expect(await repo.insertPeople([person(ids.familyId, "АННА"), b])).toEqual([b.id]);
      await expect(repo.updatePerson(ids.familyId, b.id, { name_ru: "анна" })).rejects.toBeInstanceOf(TreeConflictError);
      await repo.updatePerson(ids.familyId, b.id, { name_ru: "Борис П.", gender: "m", birth_year: 1950 });
      await repo.updatePerson(ids.familyId, a.id, { same_as: b.id });
      const src = await repo.load(ids.familyId);
      expect(src.entities.map((e) => [e.name_ru, e.gender, e.birth_year, e.same_as]).sort()).toEqual([
        ["Анна", null, null, b.id],
        ["Борис П.", "m", 1950, null],
      ]);
    });

    it("связи: повтор не дублируется; удаление всех связей человека; чужая семья не затрагивается", async () => {
      const [a, b, c] = [person(ids.familyId, "А1"), person(ids.familyId, "Б1"), person(ids.familyId, "В1")];
      await repo.insertPeople([a, b, c]);
      const edge = (from: string, to: string) => ({ from_entity_id: from, to_entity_id: to, kind: "parent" as const, source: "auto" as const });
      await repo.insertEdges(ids.familyId, [edge(a.id, b.id), edge(b.id, c.id)]);
      await repo.insertEdges(ids.familyId, [edge(a.id, b.id)]);
      await repo.insertEdges(ids.familyId, []);
      expect((await repo.load(ids.familyId)).relations).toHaveLength(2);
      await repo.deleteEdgesOf(ids.familyId, []);
      expect((await repo.load(ids.familyId)).relations).toHaveLength(2);
      await repo.deleteEdgesOf("00000000-0000-4000-8000-000000000000", [a.id]);
      expect((await repo.load(ids.familyId)).relations).toHaveLength(2);
      await repo.deleteEdgesOf(ids.familyId, [b.id]);
      expect((await repo.load(ids.familyId)).relations).toEqual([]);
    });

    it("рассказчик: связь с человеком древа ставится один раз; пол рассказчика", async () => {
      const a = person(ids.familyId, "Рассказчица");
      const b = person(ids.familyId, "Другая");
      await repo.insertPeople([a, b]);
      await repo.linkStoryteller(ids.storytellerId, a.id);
      await repo.linkStoryteller(ids.storytellerId, b.id); // уже связан — не перезаписываем
      await repo.updateStorytellerGender!(ids.familyId, ids.storytellerId, "f");
      const st = (await repo.load(ids.familyId)).storytellers[0]!;
      expect(st.entity_id).toBe(a.id);
      expect(st.gender).toBe("f");
      await repo.updateStorytellerGender!("00000000-0000-4000-8000-000000000000", ids.storytellerId, "m"); // чужая семья
      expect((await repo.load(ids.familyId)).storytellers[0]!.gender).toBe("f");
    });
  });
}

contract("память", () => {
  g.__entityMemory = undefined;
  g.__treeMemory = undefined;
  g.__familyMemoryStore = { storytellers: new Map(), stories: new Map() };
  return {
    repo: new MemoryTreeRepo(),
    async seed() {
      const familyId = randomUUID();
      const storytellerId = randomUUID();
      const storyId = randomUUID();
      const now = new Date().toISOString();
      g.__familyMemoryStore!.storytellers.set(storytellerId, { id: storytellerId, family_id: familyId, name: "Рассказчик", name_ko: null, birth_year: null, death_year: null, birth_place: null, photo_url: null, consent_audio_url: null, consent_at: null, created_at: now, updated_at: now } as Storyteller);
      g.__familyMemoryStore!.stories.set(storyId, { id: storyId, family_id: familyId, storyteller_id: storytellerId, question_id: "childhood-01", text_ru: "Текст.", facts: [{ type: "person", value: "Бабушка" }], status: "ready", parent_story_id: null, created_at: now } as unknown as Story);
      // уточнение и отказ в главы не попадают
      g.__familyMemoryStore!.stories.set(randomUUID(), { id: randomUUID(), family_id: familyId, storyteller_id: storytellerId, status: "ready", parent_story_id: storyId, created_at: now } as unknown as Story);
      g.__familyMemoryStore!.stories.set(randomUUID(), { id: randomUUID(), family_id: familyId, storyteller_id: storytellerId, status: "skipped", parent_story_id: null, created_at: now } as unknown as Story);
      return { familyId, storytellerId, storyId };
    },
  };
});

contract("Kysely (PGlite)", () => ({
  repo: new SqlTreeRepo(db),
  async seed() {
    const f = await db.insertInto("families").values({ name: "Семья Т." }).returning("id").executeTakeFirstOrThrow();
    const st = await db.insertInto("storytellers").values({ family_id: f.id, name: "Рассказчик" }).returning("id").executeTakeFirstOrThrow();
    const story = await db
      .insertInto("stories")
      .values({ family_id: f.id, storyteller_id: st.id, question_id: "childhood-01", text_ru: "Текст.", facts: json([{ type: "person", value: "Бабушка" }]), status: "ready" })
      .returning("id")
      .executeTakeFirstOrThrow();
    await db.insertInto("stories").values({ family_id: f.id, storyteller_id: st.id, status: "ready", parent_story_id: story.id }).execute();
    await db.insertInto("stories").values({ family_id: f.id, storyteller_id: st.id, status: "skipped" }).execute();
    return { familyId: f.id, storytellerId: st.id, storyId: story.id };
  },
}));

describe("SqlTreeRepo: особенности пути SQL", () => {
  it("assembler: true — как у прежнего supabase-пути (память поля не ставит)", async () => {
    const f = await db.insertInto("families").values({ name: "Семья А." }).returning("id").executeTakeFirstOrThrow();
    expect((await new SqlTreeRepo(db).load(f.id)).assembler).toBe(true);
  });

  it("пустой patch — не запрос (пустой set в SQL — ошибка); недостающая запись — тихо", async () => {
    const f = await db.insertInto("families").values({ name: "Семья П." }).returning("id").executeTakeFirstOrThrow();
    const repo = new SqlTreeRepo(db);
    const a = person(f.id, "Пётр");
    await repo.insertPeople([a]);
    await repo.updatePerson(f.id, a.id, {});
    await repo.updatePerson(f.id, a.id, { name_ko: undefined });
    await repo.updatePerson(f.id, randomUUID(), { gender: "f" });
    expect((await repo.load(f.id)).entities[0]!.name_ru).toBe("Пётр");
  });

  it("фото человека: путь; нет человека, нет фото или чужая семья — null", async () => {
    const f = await db.insertInto("families").values({ name: "Семья Ф." }).returning("id").executeTakeFirstOrThrow();
    const repo = new SqlTreeRepo(db);
    const a = person(f.id, "С фото", { photo_url: "p/a.jpg" });
    const b = person(f.id, "Без фото");
    await repo.insertPeople([a, b]);
    expect(await sqlEntityPhotoPath(db, f.id, a.id)).toBe("p/a.jpg");
    expect(await sqlEntityPhotoPath(db, f.id, b.id)).toBeNull();
    expect(await sqlEntityPhotoPath(db, randomUUID(), a.id)).toBeNull();
  });

  it("ошибка базы — «древо, <что>: …» без данных семьи (нет такой семьи → нарушение ключа)", async () => {
    const repo = new SqlTreeRepo(db);
    await expect(repo.insertPeople([person(randomUUID(), "Сирота")])).rejects.toThrow(/^древо, человек: /);
    await expect(repo.insertEdges(randomUUID(), [{ from_entity_id: randomUUID(), to_entity_id: randomUUID(), kind: "parent", source: "auto" }])).rejects.toThrow(/^древо, связи: /);
  });
});

// Р1г (#1689, флаг tree_order): чтение — с order by, порядок строк не зависит от того, когда их правили
describe("порядок строк базы", () => {
  it("Kysely: с флагом — имя, id; связи, главы и рассказчики — по дате и id", async () => {
    const f = await db.insertInto("families").values({ name: "Семья О.", labs: ["tree_order"] }).returning("id").executeTakeFirstOrThrow();
    const repo = new SqlTreeRepo(db);
    const [v, a, b] = ["В", "А", "Б"].map((n) => person(f.id, n)) as [NewPerson, NewPerson, NewPerson];
    await repo.insertPeople([v, a, b]);
    const rel = (to: NewPerson) => ({ from_entity_id: a.id, to_entity_id: to.id, kind: "parent" as const, source: "auto" as const });
    await repo.insertEdges(f.id, [rel(v), rel(b)]); // одна пачка — одна дата
    const at = new Date("2026-01-01T00:00:00Z").toISOString();
    const st = await db.insertInto("storytellers").values(["1", "2", "3"].map((name) => ({ family_id: f.id, name, created_at: at }))).returning("id").execute();
    const ch = await db.insertInto("stories").values(["1", "2", "3"].map(() => ({ family_id: f.id, storyteller_id: st[0]!.id, status: "ready" as const, created_at: at }))).returning("id").execute();
    const want = { people: ["А", "Б", "В"], links: [b.id, v.id].sort(), st: st.map((x) => x.id).sort(), ch: ch.map((x) => x.id).sort() };
    const read = async () => {
      const src = await repo.load(f.id);
      return { people: src.entities.map((e) => e.name_ru), links: src.relations.map((r) => r.to_entity_id), st: src.storytellers.map((x) => x.id), ch: src.chapters.map((c) => c.id) };
    };
    expect(await read()).toEqual(want);
    await repo.updatePerson(f.id, a.id, { gender: "f" }); // правка переносит строку в конец таблицы
    expect(await read()).toEqual(want);
  });

  it.each([
    [["tree_order"], { family_entities: ["name_ru", "id"], storytellers: ["created_at", "id"], stories: ["created_at", "id"], family_relations: ["created_at", "from_entity_id", "to_entity_id", "kind"] }],
    [["!tree_order"], { family_entities: [], storytellers: ["created_at"], stories: ["created_at"], family_relations: [] }],
  ])("supabase-js: метки семьи %j", async (labs, want) => {
    const asked: Record<string, string[]> = {};
    const table = (name: string) => {
      const q: Record<string, unknown> = {
        order: (col: string) => (asked[name]!.push(col), q),
        maybeSingle: async () => ({ data: { labs, source: "family" }, error: null }),
        then: (ok: (r: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok),
      };
      for (const m of ["select", "eq", "is", "neq"]) q[m] = () => q;
      asked[name] = [];
      return q;
    };
    await new SupabaseTreeRepo({ from: table } as unknown as ConstructorParameters<typeof SupabaseTreeRepo>[0]).load(randomUUID());
    expect(asked).toEqual({ families: [], ...want });
  });
});
