// А3-9: хвосты lib/* — контракт «память = Kysely (PGlite)» для согласий и правок написания, приветствие «только первый раз»,
// поиск истории для сцены; «нет таблицы» — по коду Postgres, который узнаёт lib/spelling/store.ts. Выбор адаптера — areas-a36.test.ts.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MemoryConsentStore, type ConsentStore } from "@/lib/consent/store";
import type { Db } from "../sql/core";
import { migratedPglite, pgliteDb } from "../sql/testing/pglite";
import { SqlConsentStore, SqlSpellingDb, SqlStageDb, SqlWelcomeDb } from "./sql";
import { DbError } from "./types";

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

/** #1056: `now()` в PGlite (WASM) округляется до миллисекунды — две вставки подряд в 40–50 % случаев получают одно время, и порядок
 *  «по времени» решает случайный uuid. Тест, который читает «старые первыми», либо задаёт время явно, либо ждёт следующую миллисекунду. */
const nextMillisecond = () => new Promise<void>((r) => setTimeout(r, 5));

const family = async () => (await db.insertInto("families").values({ name: "Семья-тест" }).returning("id").executeTakeFirstOrThrow()).id;
const teller = async (familyId: string) => (await db.insertInto("storytellers").values({ family_id: familyId, name: "Рассказчик-тест" }).returning("id").executeTakeFirstOrThrow()).id;

function consentContract(name: string, make: () => Promise<{ s: ConsentStore; family: () => Promise<string> }>) {
  describe(`ConsentStore: ${name}`, () => {
    it("пусто → add возвращает строку recording → list по семье, чужая семья пуста", async () => {
      const { s, family: mk } = await make();
      const f = await mk();
      const other = await mk();
      expect(await s.list(f)).toEqual([]);
      const added = await s.add({ family_id: f, storyteller_id: null, policy_version: "v1", consent_version: "v1", method: "start" });
      expect(added).toMatchObject({ family_id: f, storyteller_id: null, kind: "recording", policy_version: "v1", consent_version: "v1", method: "start" });
      expect(added.id).toEqual(expect.any(String));
      expect(typeof added.created_at).toBe("string");
      await nextMillisecond(); // #1056: now() в PGlite — с точностью до миллисекунды, при равенстве порядок решает случайный uuid
      const later = await s.add({ family_id: f, storyteller_id: null, policy_version: "v1", consent_version: "v2", method: "screen" });
      expect((await s.list(f)).map((r) => r.id)).toEqual([added.id, later.id]);
      expect(await s.list(other)).toEqual([]);
    });
  });
}

consentContract("память", async () => ({ s: new MemoryConsentStore(), family: async () => crypto.randomUUID() }));
consentContract("Kysely", async () => ({ s: new SqlConsentStore(db), family }));

describe("SqlConsentStore: второе согласие (#1715)", () => {
  it("дано и отозвано — отдельные строки; отозвать согласие на запись база не даёт", async () => {
    const s = new SqlConsentStore(db);
    const f = await family();
    const base = { family_id: f, storyteller_id: null, policy_version: "1", consent_version: "3.0" };
    expect(await s.add({ ...base, method: "start" })).toMatchObject({ kind: "recording", action: "given" });
    await nextMillisecond();
    await s.add({ ...base, kind: "cross_border", method: "screen" });
    await nextMillisecond();
    expect(await s.add({ ...base, kind: "cross_border", action: "withdrawn", method: "cabinet" })).toMatchObject({ action: "withdrawn" });
    expect((await s.list(f)).map((r) => [r.kind, r.action])).toEqual([["recording", "given"], ["cross_border", "given"], ["cross_border", "withdrawn"]]);
    await expect(s.add({ ...base, kind: "recording", action: "withdrawn", method: "cabinet" })).rejects.toThrow(/сохранение согласия/);
  });

  it("колонки action ещё нет (выкладка раньше migrate) — согласия читаются и пишутся как раньше", async () => {
    const old = await migratedPglite();
    try {
      await old.exec("alter table family_consents drop constraint family_consents_action_check; alter table family_consents drop column action;");
      const odb = pgliteDb(old).db;
      const f = (await odb.insertInto("families").values({ name: "Семья-тест" }).returning("id").executeTakeFirstOrThrow()).id;
      const s = new SqlConsentStore(odb);
      await s.add({ family_id: f, storyteller_id: null, policy_version: "1", consent_version: "1", method: "start" });
      expect(await s.list(f)).toMatchObject([{ kind: "recording", action: "given" }]);
    } finally {
      await old.close();
    }
  }, 60_000);
});

describe("SqlConsentStore: ошибки", () => {
  it("несуществующая семья (внешний ключ) — «сохранение согласия: …»", async () => {
    await expect(new SqlConsentStore(db).add({ family_id: crypto.randomUUID(), storyteller_id: null, policy_version: "v1", consent_version: "v1", method: "start" })).rejects.toThrow(/^сохранение согласия: /);
  });
});

describe("SqlSpellingDb", () => {
  it("правки по времени (старые первыми), чужая семья пуста; поля как в FamilySpelling", async () => {
    const s = new SqlSpellingDb(db);
    const f = await family();
    expect(await s.list(f)).toEqual([]);
    await s.add(f, { entity_id: null, from_ru: "Кимм", to_ru: "Ким", from_ko: null, to_ko: null, source: "names" });
    await s.add(f, { entity_id: null, from_ru: null, to_ru: null, from_ko: "김씨", to_ko: "김", source: "tree" });
    // время — явно (как в #1031): иначе при равных миллисекундах порядок случайный
    const t0 = Date.now() - 60_000;
    await db.updateTable("family_spellings").set({ created_at: new Date(t0).toISOString() }).where("family_id", "=", f).where("source", "=", "names").execute();
    await db.updateTable("family_spellings").set({ created_at: new Date(t0 + 1000).toISOString() }).where("family_id", "=", f).where("source", "=", "tree").execute();
    const list = await s.list(f);
    expect(list.map((r) => [r.from_ru, r.from_ko, r.source])).toEqual([["Кимм", null, "names"], [null, "김씨", "tree"]]);
    expect(list[0]).toMatchObject({ family_id: f, entity_id: null, to_ru: "Ким", to_ko: null });
    expect(await s.list(await family())).toEqual([]);
  });

  it("несуществующая семья — DbError с кодом 23503; нет таблицы — DbError с кодом 42P01 (его узнаёт lib/spelling/store.ts)", async () => {
    const s = new SqlSpellingDb(db);
    await expect(s.add(crypto.randomUUID(), { entity_id: null, from_ru: "а", to_ru: "б", from_ko: null, to_ko: null, source: "names" })).rejects.toMatchObject({ code: "23503" });
    await db.schema.alterTable("family_spellings").renameTo("family_spellings_x").execute();
    try {
      const err = await s.list(crypto.randomUUID()).catch((e: unknown) => e);
      expect(err).toBeInstanceOf(DbError);
      expect((err as DbError).code).toBe("42P01");
      expect((err as DbError).message).toMatch(/family_spellings/);
    } finally {
      await db.schema.alterTable("family_spellings_x").renameTo("family_spellings").execute();
    }
  });
});

describe("SqlWelcomeDb: только первый раз", () => {
  it("каждая колонка пишется один раз; вторая запись не перетирает; соседняя колонка независима", async () => {
    const w = new SqlWelcomeDb(db);
    const f = await family();
    await w.markOnce(f, "welcome_autoplayed_at", "2026-12-10T10:00:00.000Z");
    await w.markOnce(f, "welcome_autoplayed_at", "2026-12-10T11:00:00.000Z");
    const a = await db.selectFrom("families").select(["welcome_autoplayed_at", "welcome_done_at"]).where("id", "=", f).executeTakeFirstOrThrow();
    expect(a.welcome_autoplayed_at).toBe("2026-12-10T10:00:00.000Z");
    expect(a.welcome_done_at).toBeNull();
    await w.markOnce(f, "welcome_done_at", "2026-12-10T12:00:00.000Z");
    await w.markOnce(f, "welcome_done_at", "2026-12-10T13:00:00.000Z");
    const b = await db.selectFrom("families").select(["welcome_autoplayed_at", "welcome_done_at"]).where("id", "=", f).executeTakeFirstOrThrow();
    expect(b).toEqual({ welcome_autoplayed_at: "2026-12-10T10:00:00.000Z", welcome_done_at: "2026-12-10T12:00:00.000Z" });
  });

  it("несуществующая семья — не ошибка, ничего не меняется (как у supabase-js)", async () => {
    await expect(new SqlWelcomeDb(db).markOnce(crypto.randomUUID(), "welcome_done_at", "2026-12-10T10:00:00.000Z")).resolves.toBeUndefined();
  });
});

describe("SqlStageDb", () => {
  it("история → семья, вопрос, блок, родитель; нет истории или не uuid — null, без исключения", async () => {
    const f = await family();
    const t = await teller(f);
    const main = await db.insertInto("stories").values({ family_id: f, storyteller_id: t, status: "ready", question_id: "roots-01", block: "roots" }).returning("id").executeTakeFirstOrThrow();
    const child = await db.insertInto("stories").values({ family_id: f, storyteller_id: t, status: "ready", parent_story_id: main.id }).returning("id").executeTakeFirstOrThrow();
    const s = new SqlStageDb(db);
    expect(await s.story(main.id)).toEqual({ family_id: f, question_id: "roots-01", block: "roots", parent_story_id: null });
    expect(await s.story(child.id)).toEqual({ family_id: f, question_id: null, block: null, parent_story_id: main.id });
    expect(await s.story(crypto.randomUUID())).toBeNull();
    expect(await s.story("не-uuid")).toBeNull();
  });
});
