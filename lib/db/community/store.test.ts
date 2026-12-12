// Л3 (#1185): контракт хранилища приглашений центра и обратной связи — память и Kysely (PGlite с миграциями).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { familyShort } from "@/lib/community/feedback";
import { MemoryCommunityStore, ORG_STUCK, type CommunityStore } from "@/lib/community/store";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlCommunityStore } from "./sql";

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

async function family(): Promise<string> {
  const id = crypto.randomUUID();
  await db.insertInto("families").values({ id, name: "Тест" }).execute();
  return id;
}

const stores: [string, () => CommunityStore][] = [
  ["память", () => new MemoryCommunityStore()],
  ["Kysely", () => new SqlCommunityStore(db)],
];

describe.each(stores)("Л3: хранилище community — %s", (_name, make) => {
  it("книга по ссылке центра: связь одна, повтор без ошибки, счётчик по центру", async () => {
    const s = make();
    const a = await family();
    const b = await family();
    const before = await s.orgBooks("akcc", new Date(Date.now() - 86_400_000));
    await s.linkOrg(a, "akcc");
    await s.linkOrg(a, "akcc");
    await s.linkOrg(b, "akcc");
    expect(await s.orgOf(a)).toBe("akcc");
    expect(await s.orgOf(crypto.randomUUID())).toBeNull();
    const after = await s.orgBooks("akcc", new Date(Date.now() - 86_400_000));
    expect(after.total - before.total).toBe(2);
    expect(after.today - before.today).toBe(2);
    expect((await s.orgBooks("akcc", new Date(Date.now() + 60_000))).today).toBe(0);
    expect((await s.orgBooks("other", new Date(0))).total).toBe(0);
  });

  it("feedback: строка с 8 знаками id, новые сверху", async () => {
    const s = make();
    const first = await s.addFeedback({ familyShort: "a1b2c3d4", page: "book", kind: "open", message: "", device: "iPhone · iOS 17 · Safari 17" });
    await new Promise((r) => setTimeout(r, 5));
    const second = await s.addFeedback({ familyShort: null, page: "record", kind: "other", message: "не нажимается", device: "Android 14 · Chrome 120" });
    expect(first.id).toMatch(/^[0-9a-f-]{36}$/);
    const list = await s.listFeedback(10);
    expect(list[0]!.id).toBe(second.id);
    expect(list.map((r) => r.id)).toContain(first.id);
    expect(list.find((r) => r.id === first.id)).toMatchObject({ family_short: "a1b2c3d4", page: "book", kind: "open", message: "" });
  });
});

describe("Л3: миграция org_families / feedback", () => {
  it("права service_role и RLS у обеих таблиц; удаление семьи удаляет связь с центром", async () => {
    for (const t of ["org_families", "feedback"]) {
      const r = await pg.query<{ ok: boolean; rls: boolean }>(
        `select has_table_privilege('service_role', 'public.${t}', 'select,insert,update,delete') as ok, relrowsecurity as rls from pg_class where relname = '${t}'`,
      );
      expect(r.rows[0], t).toEqual({ ok: true, rls: true });
    }
    const id = await family();
    await new SqlCommunityStore(db).linkOrg(id, "akcc");
    await db.deleteFrom("families").where("id", "=", id).execute();
    expect(await new SqlCommunityStore(db).orgOf(id)).toBeNull();
  });

  it("feedback: чужая страница, вид и не-короткий id не принимаются базой", async () => {
    const s = new SqlCommunityStore(db);
    await expect(s.addFeedback({ familyShort: "a1b2c3d4-0000", page: "book", kind: "open", message: "", device: "" })).rejects.toThrow();
    // @ts-expect-error — неизвестная страница
    await expect(s.addFeedback({ familyShort: null, page: "admin", kind: "open", message: "", device: "" })).rejects.toThrow();
  });
});

// Т16 (13.12): воронка теста центра — те же вехи, что в bot_family_milestones (согласие, первая запись, «Корни»), на Kysely.
describe("Т16: orgFunnel на PGlite", () => {
  const NOW = new Date("2026-12-13T10:00:00Z");
  const ago = (min: number) => new Date(NOW.getTime() - min * 60_000).toISOString();
  const H = 60;

  /** Книга центра: семья + связь org_families с заданным временем создания. */
  async function book(org: string, minutesAgo: number, opts: { demo?: boolean; link?: boolean } = {}): Promise<string> {
    const id = crypto.randomUUID();
    await db.insertInto("families").values({ id, name: "Тест", is_demo: opts.demo ?? false, created_at: ago(minutesAgo) }).execute();
    if (opts.link !== false) await db.insertInto("org_families").values({ family_id: id, org_ref: org, created_at: ago(minutesAgo) }).execute();
    return id;
  }
  async function teller(familyId: string, consent = false): Promise<string> {
    const id = crypto.randomUUID();
    await db.insertInto("storytellers").values({ id, family_id: familyId, name: "Рассказчик", consent_at: consent ? ago(1) : null }).execute();
    return id;
  }
  async function story(familyId: string, tellerId: string, o: { status?: "ready" | "editing" | "skipped"; audio?: boolean; sec?: number; parent?: string; updatedMinAgo?: number } = {}) {
    const id = crypto.randomUUID();
    await db
      .insertInto("stories")
      .values({
        id,
        family_id: familyId,
        storyteller_id: tellerId,
        status: o.status ?? "ready",
        audio_url: o.audio === false ? null : `audio/${id}.m4a`,
        duration_sec: o.sec ?? 60,
        parent_story_id: o.parent ?? null,
        created_at: ago(o.updatedMinAgo ?? 5),
        updated_at: ago(o.updatedMinAgo ?? 5),
      })
      .execute();
    return id;
  }
  async function chapter(familyId: string, tellerId: string, block: string, status = "ready") {
    await db.insertInto("book_chapters").values({ family_id: familyId, storyteller_id: tellerId, block, source_hash: crypto.randomUUID(), status }).execute();
  }

  it("считает вехи по книгам центра; демо, чужой центр и несвязанные семьи не входят", async () => {
    const org = "akcc_t16"; // свой код центра: тест не зависит от остальных строк базы
    const a = await book(org, 30 * H); // согласие галочкой, голос, «Корни» + ещё глава
    const b = await book(org, 30 * H); // согласие голосом рассказчика, записей нет → застрял
    const c = await book(org, 2 * H); // записал, рассказ в обработке 30 мин → застрял в обработке
    await book(org, 40 * H); // ничего → застрял
    const demo = await book(org, H, { demo: true });
    const other = await book("other_t16", H);
    const loose = await book(org, H, { link: false });

    await db.insertInto("family_consents").values({ family_id: a, policy_version: "1", consent_version: "1", method: "start" }).execute();
    const ta = await teller(a);
    await teller(b, true);
    const tc = await teller(c);
    const td = await teller(demo);
    const to = await teller(other);
    const tl = await teller(loose);

    await story(a, ta, { sec: 120 });
    await story(a, ta, { sec: 60, parent: (await db.selectFrom("stories").select("id").where("family_id", "=", a).executeTakeFirstOrThrow()).id }); // уточнение: ответ голосом, но не первая запись
    await story(a, ta, { status: "skipped", sec: 600 }); // пропуск — не ответ
    await story(c, tc, { status: "editing", sec: 60, updatedMinAgo: 30 });
    await story(demo, td, { sec: 600 });
    await story(other, to, { sec: 600 });
    await story(loose, tl, { sec: 600 });
    await chapter(a, ta, "roots");
    await chapter(a, ta, "childhood");
    await chapter(a, ta, "war", "assembling"); // не готова
    await chapter(other, to, "roots");

    const fb = (family: string | null, page: "book" | "record" | "cabinet", minutesAgo: number) =>
      db.insertInto("feedback").values({ family_short: family ? familyShort(family) : null, page, kind: "open", message: "ТЕКСТ СЕМЬИ", device: "iPhone", created_at: ago(minutesAgo) }).execute();
    await fb(a, "book", 10);
    await fb(c, "book", 20);
    await fb(a, "record", 30);
    await fb(a, "cabinet", 25 * H); // старше суток
    await fb(other, "book", 10); // чужая книга
    await fb(null, "record", 10); // без книги

    const f = await new SqlCommunityStore(db).orgFunnel(org, NOW);
    expect(f.books).toEqual({ total: 4, today: 1 });
    expect(f.consent).toBe(2);
    expect(f.firstRecord).toBe(2);
    expect(f.roots).toBe(1);
    expect(f.chapters).toBe(2);
    expect(f.voice).toEqual({ answers: 3, minutes: 4 }); // 120 + 60 + 60 с = 4 мин; пропуск не в счёт
    expect(f.feedbackDay).toEqual({ book: 2, record: 1, cabinet: 0 });
    expect(f.stuck).toEqual({ noFirstRecord: 2, processing: 1 });
    expect(JSON.stringify(f)).not.toContain("ТЕКСТ СЕМЬИ");
  });

  it("порог «застряли»: без записи — старше суток, рассказ в обработке — старше ORG_STUCK.processingMin минут", async () => {
    const org = "akcc_t16b";
    const young = await book(org, ORG_STUCK.noRecordHours * H - 5); // ещё нет суток
    const old = await book(org, ORG_STUCK.noRecordHours * H + 5);
    const t = await teller(young);
    await story(young, t, { status: "editing", updatedMinAgo: ORG_STUCK.processingMin - 1 }); // обработка идёт меньше порога
    const f = await new SqlCommunityStore(db).orgFunnel(org, NOW);
    expect(f.stuck).toEqual({ noFirstRecord: 1, processing: 0 });
    const t2 = await teller(old);
    await story(old, t2, { status: "editing", updatedMinAgo: ORG_STUCK.processingMin + 1 });
    const g = await new SqlCommunityStore(db).orgFunnel(org, NOW);
    expect(g.stuck).toEqual({ noFirstRecord: 0, processing: 1 });
  });

  it("центр без книг — нули без ошибок; сообщения без книг центра не считаются", async () => {
    const f = await new SqlCommunityStore(db).orgFunnel("akcc_t16_empty", NOW);
    expect(f).toEqual({
      books: { total: 0, today: 0 },
      consent: 0,
      firstRecord: 0,
      roots: 0,
      chapters: 0,
      voice: { answers: 0, minutes: 0 },
      feedbackDay: { book: 0, record: 0, cabinet: 0 },
      stuck: { noFirstRecord: 0, processing: 0 },
    });
  });

  it("память процесса данных не знает — null (бот скажет «нет данных»), а не нули", async () => {
    expect(await new MemoryCommunityStore().orgFunnel()).toBeNull();
  });
});
