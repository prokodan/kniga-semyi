// А3б: область api (ручки семьи) — контрактные тесты «память = Kysely (PGlite)» для киоска, checkout, центра;
// поведение языков, ручек (followup/usage/probe), архивов; выбор адаптеров.
import { AKNC } from "@/lib/centers/ids";
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryDemoOrderStore } from "@/app/api/checkout/orders";
import { MemoryKioskStore } from "@/app/api/kiosk/_lib/store";
import { MemoryFamilyStore } from "@/lib/db/access";
import { SqlFamilyStore } from "@/lib/db/family/sql";
import { type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlArchiveSource } from "./archive/sql";
import { SqlCenterSource } from "./center/sql";
import { SqlDemoOrderStore } from "./checkout/sql";
import { SqlKioskStore } from "./kiosk/sql";
import { SqlLangsRepo } from "./langs/sql";
import { SqlRoutesRepo } from "./routes/sql";
import type { KioskStore } from "./kiosk/core";
import type { DemoOrderStore } from "./checkout/core";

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
beforeEach(() => {
  delete process.env.TOKEN_PEPPER;
});

const elder = (name = "Старейшина") => ({ name, name_ko: null, birth_year: 1948, birth_place: "Ташкент", photo: null });

// ---------------------------------------------------------------- киоск

function kioskContract(name: string, make: () => Promise<{ store: KioskStore }>) {
  describe(`KioskStore: ${name}`, () => {
    let store: KioskStore;
    beforeEach(async () => {
      ({ store } = await make());
    });

    it("волонтёры: добавить, без повторов по имени (без учёта регистра), найти, список по алфавиту", async () => {
      const a = await store.addVolunteer(AKNC, "Борис");
      const again = await store.addVolunteer(AKNC, "борис");
      expect(again.id).toBe(a.id);
      await store.addVolunteer(AKNC, "Анна");
      expect((await store.listVolunteers(AKNC)).map((v) => v.name)).toEqual(["Анна", "Борис"]);
      expect(await store.getVolunteer(AKNC, a.id)).toMatchObject({ id: a.id, name: "Борис", active: true });
      expect(await store.getVolunteer(AKNC, randomUUID())).toBeNull();
      expect(await store.getVolunteer(AKNC, "не-uuid")).toBeNull();
    });

    it("карточка старейшины: семья источника kiosk, getElder, согласие архива", async () => {
      const { family, storyteller } = await store.createElder(AKNC, { ...elder(), region: "KZ", gender: "f" });
      expect(family.source).toBe("kiosk");
      expect(storyteller.name).toBe("Старейшина");
      expect(await store.setArchiveConsent(AKNC, family.id, true)).toBe(true);
      expect(await store.setArchiveConsent(AKNC, randomUUID(), true)).toBe(false);
      expect(await store.setArchiveConsent(AKNC, "не-uuid", true)).toBe(false);
      expect(await store.getElder(AKNC, randomUUID())).toBeNull();
      expect(await store.getElder(AKNC, "не-uuid")).toBeNull();
    });

    it("очередь: свежая карточка в очереди, старая нет", async () => {
      const { family } = await store.createElder(AKNC, elder());
      expect(family.culture_packs).toEqual(["general", "koryo"]); // А5: у АКНЦ традиции прежние — корейские
      const q = await store.queue(AKNC, new Date(Date.now() - 3_600_000));
      expect(q.map((i) => i.familyId)).toContain(family.id);
      const item = q.find((i) => i.familyId === family.id)!;
      expect(item).toMatchObject({ name: "Старейшина", archive: false, consent: false, volunteer: null });
      expect(item.stories).toEqual({ total: 0, ready: 0, working: 0, failed: 0, skipped: 0 });
      expect((await store.queue(AKNC, new Date(Date.now() + 3_600_000))).map((i) => i.familyId)).not.toContain(family.id);
    });
  });
}

kioskContract("память", async () => ({ store: new MemoryKioskStore(new MemoryFamilyStore()) }));
kioskContract("Kysely (PGlite)", async () => {
  await db.deleteFrom("families").execute();
  await db.deleteFrom("kiosk_volunteers").execute();
  return { store: new SqlKioskStore(db, new SqlFamilyStore(db)) };
});

// #2076: вход по общему PIN с выключенным centers_v1 — строки центра с ключом нет, повтор узнаётся по id книги
describe("#2076: повтор карточки с тем же ключом — та же книга, другой ключ и карточка без ключа — новые", () => {
  for (const [name, make] of [
    ["память", async (): Promise<KioskStore> => new MemoryKioskStore(new MemoryFamilyStore())],
    [
      "Kysely (PGlite)",
      async (): Promise<KioskStore> => {
        await db.deleteFrom("families").execute();
        return new SqlKioskStore(db, new SqlFamilyStore(db), false);
      },
    ],
  ] as const)
    it(name, async () => {
      const store = await make();
      const idem = randomUUID();
      const [a, b] = [await store.createElder(AKNC, { ...elder(), idem }), await store.createElder(AKNC, { ...elder(), idem })];
      expect([b.family.id, b.storyteller.id]).toEqual([a.family.id, a.storyteller.id]);
      const other = [await store.createElder(AKNC, { ...elder(), idem: randomUUID() }), await store.createElder(AKNC, elder())];
      expect(new Set([a, ...other].map((x) => x.family.id)).size).toBe(3);
      expect(await store.queue(AKNC, new Date(Date.now() - 3_600_000))).toHaveLength(3);
      // нажали два раза подряд, пока первый ещё пишет
      const twice = randomUUID();
      const race = await Promise.all([store.createElder(AKNC, { ...elder(), idem: twice }), store.createElder(AKNC, { ...elder(), idem: twice })]);
      expect(race[1].family.id).toBe(race[0].family.id);
    });
});

// ---------------------------------------------------------------- checkout

function ordersContract(name: string, make: () => Promise<{ store: DemoOrderStore; family: () => Promise<string> }>) {
  describe(`DemoOrderStore: ${name}`, () => {
    it("сохранить, найти оплаченный с теми же допами (порядок не важен), последний оплаченный", async () => {
      const { store, family } = await make();
      const fam = await family();
      const row = { family_id: fam, product: "digital" as const, amount_kzt: 5000, extras: ["b", "a"], status: "paid_demo" as const, provider: "demo", paid_at: new Date().toISOString() };
      const id = await store.save(row);
      expect(id).toBeTruthy();
      const found = await store.findPaid(fam, "digital", ["a", "b", "a"]);
      expect(found).toMatchObject({ id, family_id: fam, amount_kzt: 5000, extras: ["a", "b"], status: "paid_demo" });
      expect(await store.findPaid(fam, "print", ["a", "b"])).toBeNull();
      expect(await store.findPaid(fam, "digital", ["a"])).toBeNull();
      const id2 = await store.save({ ...row, extras: [], amount_kzt: 100 });
      expect((await store.latestPaid(fam))?.id).toBe(id2);
      expect(await store.latestPaid(await family())).toBeNull();
    });
  });
}
ordersContract("память", async () => ({ store: new MemoryDemoOrderStore(), family: async () => randomUUID() }));
ordersContract("Kysely (PGlite)", async () => {
  await db.deleteFrom("demo_orders").execute();
  await db.deleteFrom("families").execute();
  return { store: new SqlDemoOrderStore(db), family: async () => (await db.insertInto("families").values({ name: "Т" }).returning("id").executeTakeFirstOrThrow()).id };
});

// ---------------------------------------------------------------- центр

describe("SqlCenterSource", () => {
  it("волонтёры: добавить / выключить, ошибки; rows — только семьи киоска, длительность — число", async () => {
    await db.deleteFrom("families").execute();
    await db.deleteFrom("kiosk_volunteers").execute();
    const sql = new SqlCenterSource(db);
    for (const src of [sql]) {
      const v = await src.addVolunteer(AKNC, "Вера");
      expect(v).toMatchObject({ name: "Вера", active: true });
      expect((await src.addVolunteer(AKNC, "вера")).id).toBe(v.id);
      expect(await src.setVolunteerActive(AKNC, v.id, false)).toMatchObject({ id: v.id, active: false });
      await expect(src.setVolunteerActive(AKNC, randomUUID(), true)).rejects.toMatchObject({ code: "not_found" });
    }
    // в базе: семья киоска + обычная семья; история с дробной длительностью
    const kiosk = await new SqlKioskStore(db, new SqlFamilyStore(db)).createElder(AKNC, elder());
    await new SqlFamilyStore(db).createFamily({ name: "Обычная", gift_date: null, contact: null, storyteller: { name: "Он", name_ko: null, birth_year: null, birth_place: null }, photo: null });
    await new SqlFamilyStore(db).createStory(kiosk.family.id, { storyteller_id: kiosk.storyteller.id, question_id: "q1", block: "childhood", audio_path: "a.m4a", duration_sec: 12.5, session_id: null, parent_story_id: null });
    const rows = await sql.rows(AKNC);
    expect(rows.families.map((f) => f.id)).toEqual([kiosk.family.id]);
    expect(rows.stories).toHaveLength(1);
    expect(rows.stories[0]!.duration_sec).toBe(12.5);
    expect(typeof rows.stories[0]!.duration_sec).toBe("number");
  });
});

// ---------------------------------------------------------------- архивы

describe("SqlArchiveSource", () => {
  it("киоск: только семьи киоска с согласием архива; ready-главы основной ветки; без согласия — нет", async () => {
    await db.deleteFrom("families").execute();
    const kiosk = new SqlKioskStore(db, new SqlFamilyStore(db));
    const a = await kiosk.createElder(AKNC, elder("А"));
    const b = await kiosk.createElder(AKNC, elder("Б"));
    await kiosk.setArchiveConsent(AKNC, a.family.id, true);
    const fam = new SqlFamilyStore(db);
    const s1 = await fam.createStory(a.family.id, { storyteller_id: a.storyteller.id, question_id: "q1", block: "childhood", audio_path: "a", duration_sec: 1, session_id: null, parent_story_id: null });
    const s2 = await fam.createStory(a.family.id, { storyteller_id: a.storyteller.id, question_id: "q2", block: "childhood", audio_path: "b", duration_sec: 1, session_id: null, parent_story_id: null });
    await db.updateTable("stories").set({ status: "ready", title: "Глава" }).where("id", "=", s1.id).execute();
    const src = new SqlArchiveSource(db);
    const families = await src.showFamilies(AKNC);
    expect(families.map((f) => f.id)).toEqual([a.family.id]);
    expect(families.map((f) => f.id)).not.toContain(b.family.id);
    const content = await src.showContent(AKNC, [a.family.id]);
    expect(content.stories.map((s) => s.id)).toEqual([s1.id]);
    expect(content.stories.map((s) => s.id)).not.toContain(s2.id);
    expect(content.storytellers.map((s) => s.family_id)).toEqual([a.family.id]);
    expect(await src.showContent(AKNC, [])).toEqual({ storytellers: [], stories: [] });
    const center = await src.centerContent(AKNC, [a.family.id]);
    expect(typeof center.stories[0]!.duration_sec).toBe("number");
  });

  it("К1 «Показ 2.0»: киоск с согласием и демо из списка; без согласия, чужие и «демо» не из списка — нет", async () => {
    await db.deleteFrom("families").execute();
    const kiosk = new SqlKioskStore(db, new SqlFamilyStore(db));
    const fam = new SqlFamilyStore(db);
    const withConsent = await kiosk.createElder(AKNC, elder("А"));
    const noConsent = await kiosk.createElder(AKNC, elder("Б"));
    await kiosk.setArchiveConsent(AKNC, withConsent.family.id, true);
    const mk = () => fam.createFamily({ name: "Т", gift_date: null, contact: null, storyteller: { name: "Он", name_ko: null, birth_year: null, birth_place: null }, photo: null });
    const foreign = await mk();
    const demo = await mk();
    const fakeDemo = await mk();
    await db.updateTable("families").set({ is_demo: true }).where("id", "in", [demo.family.id, fakeDemo.family.id]).execute();
    // семья, а не киоск, с галочкой архива — не центр (orgOfSource), в показ не идёт
    await db.updateTable("families").set({ archive_consent: true }).where("id", "=", foreign.family.id).execute();
    const src = new SqlArchiveSource(db);
    const ids = (await src.show2Families(AKNC, [demo.family.id])).map((f) => f.id).sort();
    expect(ids).toEqual([withConsent.family.id, demo.family.id].sort());
    for (const no of [noConsent.family.id, foreign.family.id, fakeDemo.family.id]) expect(ids).not.toContain(no);
    expect((await src.show2Families(AKNC, [])).map((f) => f.id)).toEqual([withConsent.family.id]);
  });
});

// ---------------------------------------------------------------- языки

describe("SqlLangsRepo", () => {
  it("языки книги, готовые главы, «переводится» только для ready, согласие и демо-заказ", async () => {
    await db.deleteFrom("families").execute();
    const fam = new SqlFamilyStore(db);
    const { family, storyteller } = await fam.createFamily({ name: "Т", gift_date: null, contact: null, storyteller: { name: "Он", name_ko: null, birth_year: null, birth_place: null }, photo: null });
    const mk = (q: string) => fam.createStory(family.id, { storyteller_id: storyteller.id, question_id: q, block: "childhood", audio_path: q, duration_sec: 1, session_id: null, parent_story_id: null });
    const [r, u] = [await mk("q1"), await mk("q2")];
    await db.updateTable("stories").set({ status: "ready", text_ru: "текст" }).where("id", "=", r.id).execute();
    const repo = new SqlLangsRepo(db);
    await repo.setBookLangs(family.id, ["ru", "kk"]);
    expect((await fam.getFamilyById(family.id))?.family.book_langs).toEqual(["ru", "kk"]);
    const ready = await repo.readyStories(family.id);
    expect(ready.map((s) => s.id)).toEqual([r.id]);
    await repo.markTranslating([r.id, u.id]);
    const st = await db.selectFrom("stories").select(["id", "status"]).where("family_id", "=", family.id).execute();
    expect(Object.fromEntries(st.map((s) => [s.id, s.status]))).toEqual({ [r.id]: "translating", [u.id]: "uploaded" });
    await repo.markTranslating([]);
    await repo.saveConsent({ family_id: family.id, storyteller_id: storyteller.id, reason: "add", from_langs: ["ru"], langs: ["ru", "kk"], text: "согласен" });
    expect((await db.selectFrom("book_lang_consents").select("langs").where("family_id", "=", family.id).executeTakeFirstOrThrow()).langs).toEqual(["ru", "kk"]);
    // #1932: прежние пары — только из смен семьи, последняя первой; докупка («add») и чужая семья не в счёт
    await repo.saveConsent({ family_id: family.id, storyteller_id: storyteller.id, reason: "change", from_langs: ["kk", "en"], langs: ["ru"], text: "согласен" });
    await db.updateTable("book_lang_consents").set({ agreed_at: "2026-01-01T00:00:00Z" }).where("family_id", "=", family.id).where("reason", "=", "change").execute();
    await repo.saveConsent({ family_id: family.id, storyteller_id: storyteller.id, reason: "change", from_langs: ["ru"], langs: ["ru", "kk"], text: "согласен" });
    expect(await repo.earlierLangs(family.id)).toEqual([["ru"], ["kk", "en"]]);
    expect(await repo.earlierLangs("00000000-0000-4000-8000-000000000000")).toEqual([]);
    const oid = await repo.saveOrder({ family_id: family.id, product: "lang", amount_kzt: 1000, extras: ["lang:kk"], status: "paid_demo", provider: "demo", paid_at: new Date().toISOString() });
    expect(oid).toBeTruthy();
  });

  // Л1d (флаг lang_live): язык вопросов — storytellers.spoken_langs; записанные истории и чужая семья не затронуты
  it("язык вопросов: пишется рассказчику своей семьи, чужой семье — нет, истории не меняются", async () => {
    await db.deleteFrom("families").execute();
    const fam = new SqlFamilyStore(db);
    const mkFam = () => fam.createFamily({ name: "Т", gift_date: null, contact: null, storyteller: { name: "Он", name_ko: null, birth_year: null, birth_place: null }, photo: null });
    const a = await mkFam();
    const b = await mkFam();
    const story = await fam.createStory(a.family.id, { storyteller_id: a.storyteller.id, question_id: "q1", block: "childhood", audio_path: "q1", duration_sec: 1, session_id: null, parent_story_id: null });
    const repo = new SqlLangsRepo(db);
    const before = await db.selectFrom("stories").selectAll().where("id", "=", story.id).executeTakeFirstOrThrow();
    await repo.setSpokenLangs(a.family.id, a.storyteller.id, ["kk"]);
    expect((await fam.getFamilyById(a.family.id))?.storytellers[0]?.spoken_langs).toEqual(["kk"]);
    expect(await db.selectFrom("stories").selectAll().where("id", "=", story.id).executeTakeFirstOrThrow()).toEqual(before);
    await repo.setSpokenLangs(b.family.id, a.storyteller.id, ["ru"]); // рассказчик чужой семьи — не пишем
    expect((await fam.getFamilyById(a.family.id))?.storytellers[0]?.spoken_langs).toEqual(["kk"]);
    expect((await fam.getFamilyById(b.family.id))?.storytellers[0]?.spoken_langs).toEqual(["ru", "koryo"]);
  });
});

// ---------------------------------------------------------------- ручки

describe("SqlRoutesRepo", () => {
  it("followup: история и сессия; не uuid и неизвестный id — null; первый рассказчик", async () => {
    await db.deleteFrom("families").execute();
    const fam = new SqlFamilyStore(db);
    const { family, storyteller } = await fam.createFamily({ name: "Т", gift_date: null, contact: null, storyteller: { name: "Он", name_ko: null, birth_year: null, birth_place: null }, photo: null });
    const s = await fam.createStory(family.id, { storyteller_id: storyteller.id, question_id: "q1", block: "childhood", audio_path: "a", duration_sec: 1, session_id: null, parent_story_id: null });
    const repo = new SqlRoutesRepo(db);
    expect(await repo.followupStory(s.id)).toMatchObject({ id: s.id, family_id: family.id, status: "uploaded", parent_story_id: null });
    expect(await repo.followupStory("не-uuid")).toBeNull();
    expect(await repo.followupStory(randomUUID())).toBeNull();
    expect(await repo.followupSession("не-uuid")).toBeNull();
    expect(await repo.followupSession(randomUUID())).toBeNull();
    expect(await repo.firstStorytellerId(family.id)).toBe(storyteller.id);
    expect(await repo.firstStorytellerId(randomUUID())).toBeNull();
  });

  it("расход ИИ пишется (cost — число→numeric), плохая строка возвращает текст ошибки; настройка озвучки", async () => {
    const repo = new SqlRoutesRepo(db);
    expect(await repo.insertUsage({ step: "edit", provider: "mock", model: "m", status: "ok", cost_usd: 0.0123, input_tokens: 10 })).toBeNull();
    const row = await db.selectFrom("ai_usage").select(["step", "cost_usd"]).where("step", "=", "edit").executeTakeFirstOrThrow();
    expect(Number(row.cost_usd)).toBeCloseTo(0.0123);
    expect(typeof (await repo.insertUsage({ step: "edit", provider: "mock", model: "m", status: "ok", cost_usd: 1, family_id: "не-uuid" }))).toBe("string");
    expect(await repo.deleteVoiceSetting("нет-такой")).toBe(0);
    expect(await repo.probeClips([])).toEqual([]);
    await repo.deleteClips([]);
  });
});

// ---------------------------------------------------------------- выбор адаптеров

describe("apiBackend(): выбор адаптера", () => {
  const savedEnv = { ...process.env };
  afterEach(() => {
    process.env = { ...savedEnv };
    vi.resetModules();
  });
  async function pick(env: Record<string, string | undefined>) {
    for (const k of ["DATABASE_URL", "FLAGS_ON", "VERCEL_ENV", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) delete process.env[k];
    Object.assign(process.env, env);
    vi.resetModules();
    const m = await import("./index");
    return m.centerDbSource()?.constructor.name ?? null;
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
  const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

  it("Preview + repo_sql (FLAGS_ON=*) + DATABASE_URL → Kysely; иначе supabase-js; без базы — null", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toBe("SqlCenterSource");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toBe("SupabaseCenterSource");
    expect(await pick({})).toBeNull();
  });
  it("В2: Production и FLAGS_ON=none (api: prod true) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js", async () => {
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toBe("SqlCenterSource");
    expect(await pick({ FLAGS_ON: "none", DATABASE_URL: URL_, ...SB })).toBe("SqlCenterSource");
    expect(await pick({ VERCEL_ENV: "production", ...SB })).toBe("SupabaseCenterSource");
    expect(await pick({ FLAGS_ON: "none", ...SB })).toBe("SupabaseCenterSource");
  });
});
