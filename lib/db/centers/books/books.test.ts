// Ц5: контракт списка книг, просьб о доступе и старейшин — «память = Kysely (PGlite)», одни и те же проверки. Имена вымышленные.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AKNC } from "@/lib/centers/ids";
import { MemoryFamilyStore } from "@/lib/db/access";
import { SqlAuthStore } from "@/lib/db/auth/sql";
import { SqlFamilyDeleteRows } from "@/lib/db/family-delete/sql";
import { SqlFamilyStore } from "@/lib/db/family/sql";
import type { FamilyStore } from "@/lib/db/family/types";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { Story } from "@/lib/types";
import { MemoryCenterStore } from "../memory";
import { SqlCenterStore } from "../sql";
import { A, B, seedCenters, testAccount } from "../testing/world";
import type { CenterStore, NewCenterBook } from "../types";
import { MemoryCenterBooksStore, SqlCenterBooksStore, type CenterBooksStore, type NewElderRow, type SecondRow } from "./index";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  await seedCenters(pg);
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1"));
afterEach(() => vi.unstubAllEnvs());

const staff = { kind: "staff" as const, ref: null };
const owner = { kind: "family" as const, ref: null };
const family = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Пример Рассказчик", name_ko: null, birth_year: 1941, birth_place: null } };
const book = (over: Partial<NewCenterBook> = {}): NewCenterBook => ({ family, origin: "kiosk", actor: { kind: "pin" }, ...over });
const elder = (over: Partial<NewElderRow> = {}): NewElderRow => ({ id: randomUUID(), nameEnc: "v1.1.имя", phoneEnc: "v1.1.телефон", visitOn: "2026-12-24", volunteerId: null, deleteAfter: "2027-03-24", by: null, actor: staff, ...over });

interface Made {
  center: CenterStore;
  store: CenterBooksStore;
  families: FamilyStore;
  legacy(archive: boolean): Promise<string>;
  own(familyId: string): Promise<string>;
  story(familyId: string, o: Partial<Pick<Story, "block" | "status" | "question_id" | "title">>): Promise<void>;
  askedAgo(familyId: string, days: number): Promise<void>;
  remove(familyId: string): Promise<void>;
  actions(orgId: string): Promise<string[]>;
}

function memory(): Made {
  const stories = new Map<string, Story>();
  const families = new MemoryFamilyStore(stories);
  const owners = new Map<string, string>();
  const center = new MemoryCenterStore({
    families: () => families.families,
    create: () => families,
    ownerOf: (f) => owners.get(f) ?? null,
    setOwner: (f, a) => void owners.set(f, a),
    consents: () => ({ add: async () => undefined }) as never,
    grant: async () => undefined,
  });
  for (const id of [A, B]) center.addOrg({ id, name: id === A ? "Центр А" : "Центр Б", billing: "free" });
  const store = new MemoryCenterBooksStore(center, {
    family: (id) => families.families.get(id) ?? null,
    tellers: () => families.storytellers.values(),
    stories: () => stories.values(),
    ownerOf: (f) => owners.get(f) ?? null,
  });
  return {
    center,
    store,
    families,
    async legacy(archive) {
      const { family: f } = await families.createFamily(family);
      Object.assign(families.families.get(f.id)!, { source: "kiosk", archive_consent: archive });
      return f.id;
    },
    async own(f) {
      const id = randomUUID();
      owners.set(f, id);
      return id;
    },
    async story(f, o) {
      const st = [...families.storytellers.values()].find((s) => s.family_id === f)!;
      const id = randomUUID();
      stories.set(id, { id, family_id: f, storyteller_id: st.id, question_id: null, parent_story_id: null, status: "ready", block: null, created_at: new Date().toISOString(), ...o } as Story);
    },
    async askedAgo(f, days) {
      [...center.rows.values()].find((r) => r.family_id === f)!.asked_at = new Date(Date.now() - days * 86_400_000).toISOString();
    },
    remove: async (f) => center.detachDeleted(f),
    actions: async (org) => center.events.filter((e) => e.orgId === org).map((e) => e.action),
  };
}

function kysely(): Made {
  const families = new SqlFamilyStore(db);
  return {
    center: new SqlCenterStore(db),
    store: new SqlCenterBooksStore(db),
    families,
    async legacy(archive) {
      const { family: f } = await families.createFamily(family);
      await pg.query("update families set source = 'kiosk', archive_consent = $2 where id = $1", [f.id, archive]);
      return f.id;
    },
    async own(f) {
      const id = await testAccount(pg);
      expect(await new SqlAuthStore(db).claimOwner(f, id, new Date().toISOString())).toBe("ok");
      return id;
    },
    async story(f, o) {
      const st = await db.selectFrom("storytellers").select("id").where("family_id", "=", f).executeTakeFirstOrThrow();
      await db.insertInto("stories").values({ family_id: f, storyteller_id: st.id, status: "ready", ...o }).execute();
    },
    askedAgo: async (f, days) => void (await pg.query("update org_books set asked_at = now() - make_interval(days => $2) where family_id = $1", [f, days])),
    remove: async (f) => void (await new SqlFamilyDeleteRows(db).deleteFamily(f, true)),
    actions: async (org) => (await pg.query<{ action: string }>("select action from org_events where org_id = $1 order by id", [org])).rows.map((r) => r.action),
  };
}

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("книги центра: %s", (_, make) => {
  let m: Made;
  beforeEach(() => void (m = make()));
  const make1 = async (org: string, over: Partial<NewCenterBook> = {}) => (await m.center.createBook(org, book(over))).book.family_id!;

  it("список — числа и имя: названий глав и текстов в нём нет; второй центр не видит ничего", async () => {
    const id = await make1(A, { plan: "later" });
    await m.story(id, { block: "roots", title: "Секретная глава" });
    await m.story(id, { block: "roots", status: "editing" });
    await m.story(id, { block: "childhood", status: "transcribing" });
    await m.story(id, { block: "love", status: "skipped" });
    const row = (await m.store.list(A)).find((r) => r.familyId === id)!;
    expect(row).toMatchObject({ name: "Пример Рассказчик", progress: { stories: 2, ready: 1, total: 8 }, hasOwner: false, handoverWaiting: false, asked: false });
    expect(row.row).toMatchObject({ org_id: A, plan: "later", custody: "center" });
    expect(JSON.stringify(row)).not.toContain("Секретная");
    expect(await m.store.list(A, id)).toHaveLength(1);
    expect(await m.store.list(B, id)).toEqual([]);
    expect((await m.store.list(B)).some((r) => r.familyId === id)).toBe(false);
  });

  it("старая книга АКНЦ видна без строки, и чтение строку не заводит (§3.5)", async () => {
    const id = await m.legacy(true);
    expect(await m.store.list(AKNC, id)).toEqual([expect.objectContaining({ familyId: id, row: null, archive: true })]);
    expect((await m.center.rowsOf([id])).size).toBe(0);
    expect(await m.store.list(A, id)).toEqual([]);
  });

  it("«кому книга» правит только свой центр и только пока книга у него", async () => {
    const id = await make1(A);
    expect(await m.store.setPlan(B, id, "now", staff)).toBeNull();
    expect(await m.store.setPlan(A, id, "now", staff)).toMatchObject({ plan: "now" });
    await m.own(id);
    expect(await m.store.setPlan(A, id, "later", staff)).toBeNull();
  });

  it("просьба: книга у семьи и без показа — да; у центра, с показом, чужая — нет", async () => {
    const wants = { staff: true, screen: false };
    const id = await make1(A);
    expect(await m.store.ask(A, id, wants, null, staff)).toBeNull(); // у центра: рассказчика спрашивают на планшете
    await m.own(id);
    expect(await m.store.ask(B, id, wants, null, staff)).toBeNull();
    expect(await m.store.ask(A, id, { staff: false, screen: false }, null, staff)).toBeNull();
    expect(await m.store.openRequest(id)).toBeNull();
    const made = await m.store.ask(A, id, wants, null, staff);
    if (made?.r !== "ok") throw new Error("не записана");
    expect(await m.store.openRequest(id)).toMatchObject({ id: made.requestId, orgId: A, center: "Центр А", wants });
    expect((await m.store.list(A, id))[0]!.asked).toBe(true);
    const shown = await make1(A, { ownerId: await ownerId(), show: { staff: true, screen: false }, origin: "gift" });
    expect(await m.store.ask(A, shown, { staff: false, screen: true }, null, staff)).toBeNull();
  });
  const ownerId = async () => (_ === "Kysely" ? testAccount(pg) : randomUUID());

  it("не чаще раза в 30 дней — и при двух одновременных нажатиях", async () => {
    const wants = { staff: true, screen: true };
    const id = await make1(A);
    await m.own(id);
    const both = await Promise.all([m.store.ask(A, id, wants, null, staff), m.store.ask(A, id, wants, null, staff)]);
    expect(both.map((b) => b?.r).sort()).toEqual(["ok", "wait"]);
    const wait = both.find((b) => b?.r === "wait");
    if (wait?.r !== "wait") throw new Error("нет ожидания");
    expect(Date.parse(wait.retryAt) - Date.parse(wait.askedAt)).toBe(30 * 86_400_000);
    await m.askedAgo(id, 29);
    expect((await m.store.ask(A, id, wants, null, staff))?.r).toBe("wait");
    await m.askedAgo(id, 31);
    expect((await m.store.ask(A, id, wants, null, staff))?.r).toBe("ok");
  });

  it("«Разрешить» включает ровно то, о чём просили; второй ответ на ту же просьбу ничего не меняет", async () => {
    const id = await make1(A);
    const me = await m.own(id);
    const made = await m.store.ask(A, id, { staff: true, screen: false }, null, staff);
    if (made?.r !== "ok") throw new Error("не записана");
    const answer = (yes: boolean) => ({ yes, by: "owner" as const, accountId: me, actor: owner });
    expect(await m.store.answer(await make1(A), made.requestId, answer(true))).toBe(false); // чужая книга
    expect(await m.store.answer(id, made.requestId, answer(true))).toBe(true);
    expect(await m.center.book(A, id)).toMatchObject({ show_staff: true, show_screen: false });
    expect(await m.store.openRequest(id)).toBeNull();
    expect(await m.store.answer(id, made.requestId, answer(false))).toBe(false);
    expect(await m.actions(A)).toEqual(expect.arrayContaining(["access_asked", "show_changed", "access_yes"]));
  });

  it("«Не сейчас» ничего не включает, просить снова — через те же 30 дней", async () => {
    const id = await make1(A);
    const me = await m.own(id);
    const made = await m.store.ask(A, id, { staff: true, screen: true }, null, staff);
    if (made?.r !== "ok") throw new Error("не записана");
    expect(await m.store.answer(id, made.requestId, { yes: false, by: "owner", accountId: me, actor: owner })).toBe(true);
    expect(await m.center.book(A, id)).toMatchObject({ show_staff: false, show_screen: false });
    expect((await m.store.ask(A, id, { staff: true, screen: true }, null, staff))?.r).toBe("wait");
  });

  it("старая книга АКНЦ без владельца: просьба заводит строку, отвечает тот, кто открыл ссылку", async () => {
    const open = await m.legacy(true);
    expect(await m.store.ask(AKNC, open, { staff: true, screen: false }, null, staff)).toBeNull();
    expect((await m.center.rowsOf([open])).size).toBe(0); // отказ строку не заводит
    const id = await m.legacy(false);
    const made = await m.store.ask(AKNC, id, { staff: false, screen: true }, null, staff);
    if (made?.r !== "ok") throw new Error("не записана");
    expect(await m.store.answer(id, made.requestId, { yes: true, by: "narrator", accountId: null, actor: owner })).toBe(true);
    expect(await m.center.book(AKNC, id)).toMatchObject({ show_staff: false, show_screen: true, origin: "legacy", link_open: true });
  });

  it("старейшины: свой центр, свой день; телефона на планшет нет; записанный больше не ждёт", async () => {
    const mine = elder();
    const later = elder({ visitOn: "2026-12-25" });
    expect(await m.store.addElder(A, mine)).toBe(true);
    expect(await m.store.addElder(A, later)).toBe(true);
    expect(await m.store.addElder(B, elder())).toBe(true);
    const today = await m.store.eldersToday(A, "2026-12-24");
    expect(today).toEqual([{ id: mine.id, name_enc: mine.nameEnc, visit_on: "2026-12-24", volunteer_id: null, birth_year: null }]);
    expect((await m.store.elders(A)).map((e) => e.id)).toEqual(expect.arrayContaining([mine.id, later.id]));

    expect(await m.store.updateElder(B, mine.id, { status: "cancelled" }, staff)).toBe(false);
    expect(await m.store.removeElder(B, mine.id, staff)).toBe(false);
    const { book: b } = await m.center.createBook(A, book({ elderId: mine.id }));
    expect(await m.store.eldersToday(A, "2026-12-24")).toEqual([]);
    const row = async (id: string) => (await m.store.elders(A)).find((e) => e.id === id);
    expect(await row(mine.id)).toMatchObject({ status: "recorded", org_book_id: b.id, phone_enc: mine.phoneEnc });
    expect(await m.store.updateElder(A, mine.id, { status: "cancelled" }, staff)).toBe(false);
    // чужая строка книгой не становится
    const foreign = elder();
    await m.store.addElder(B, foreign);
    await m.center.createBook(A, book({ elderId: foreign.id }));
    expect((await m.store.elders(B)).find((e) => e.id === foreign.id)).toMatchObject({ status: "waiting", org_book_id: null });

    await m.own(b.family_id!); // семья забрала книгу — телефон центру больше не нужен
    expect(await row(mine.id)).toMatchObject({ phone_enc: null });
    await m.remove(b.family_id!); // от книги остаётся номер
    expect(await row(mine.id)).toBeUndefined();
    expect(await m.store.gone(A)).toEqual(expect.arrayContaining([expect.objectContaining({ id: b.id, number: b.number, paid: "none" })]));
    expect(await m.store.removeElder(A, later.id, staff)).toBe(true);
  });

  // ── Ц9: вторая книга из древа (§10.2) ──
  const from = (familyId: string, person: string, over: Partial<SecondRow> = {}): SecondRow => ({ ...elder(), familyId, person, birthYear: 1938, ...over });
  const open = (org: string, over: Partial<NewCenterBook> = {}) => make1(org, { show: { staff: true, screen: false }, ...over });

  it("вторая книга: ждём из древа → записали → книги связаны, на планшете только имя и год", async () => {
    const id = await open(A);
    const person = randomUUID();
    const row = from(id, person);
    expect(await m.store.startSecond(A, row)).toBe("ok");
    expect(await m.store.startSecond(A, from(id, person))).toBe("waiting");
    expect((await m.store.eldersToday(A, "2026-12-24")).find((e) => e.id === row.id)).toEqual({ id: row.id, name_enc: row.nameEnc, visit_on: "2026-12-24", volunteer_id: null, birth_year: 1938 });
    expect((await m.store.secondPeople(A, id)).get(person)).toMatchObject({ waiting: row.id, familyId: null });
    const { book: b } = await m.center.createBook(A, book({ elderId: row.id }));
    const parent = (await m.center.book(A, id))!;
    expect(b).toMatchObject({ origin: "second", parent_id: parent.id, parent_person: person, custody: "center" });
    expect(b.show_staff).toBe(false); // согласие своё, от первой книги не переходит
    expect((await m.store.secondPeople(A, id)).get(person)).toMatchObject({ waiting: null, familyId: b.family_id, number: b.number });
    expect(await m.store.startSecond(A, from(id, person))).toBe("has_book");
    expect(await m.store.secondPeople(B, id)).toEqual(new Map());
  });

  it("вторая книга: два нажатия сразу — одна строка", async () => {
    const id = await open(A);
    const person = randomUUID();
    expect((await Promise.all([m.store.startSecond(A, from(id, person)), m.store.startSecond(A, from(id, person))])).sort()).toEqual(["ok", "waiting"]);
  });

  it("вторая книга закрыта: чужой центр, древо не показано сотрудникам, книга с владельцем", async () => {
    const id = await open(A);
    expect(await m.store.startSecond(B, from(id, randomUUID()))).toBe("closed");
    expect(await m.store.startSecond(A, from(await make1(A), randomUUID()))).toBe("closed");
    await m.own(id);
    expect(await m.store.startSecond(A, from(id, randomUUID()))).toBe("closed");
  });

  it("пока человека ждали, первую книгу забрала семья: его книга — обычная, без связи", async () => {
    const id = await open(A);
    const row = from(id, randomUUID());
    await m.store.startSecond(A, row);
    await m.own(id);
    const { book: b } = await m.center.createBook(A, book({ elderId: row.id }));
    expect(b).toMatchObject({ origin: "kiosk", parent_id: null, parent_person: null });
  });

  it("90 дней: не пришёл — строки нет целиком; записанный остаётся", async () => {
    const [old, fresh, came] = [elder({ deleteAfter: "2026-12-24" }), elder({ deleteAfter: "2026-12-25" }), elder({ deleteAfter: "2026-01-01" })];
    for (const e of [old, fresh, came]) await m.store.addElder(B, e);
    await m.center.createBook(B, book({ elderId: came.id }));
    const done = await m.store.purge("2026-12-24", new Date().toISOString());
    expect(done.elders).toBeGreaterThanOrEqual(1);
    const left = (await m.store.elders(B)).map((e) => e.id);
    expect(left).toEqual(expect.arrayContaining([fresh.id, came.id]));
    expect(left).not.toContain(old.id);
  });
});

it("Kysely: контакт получателя подарка стирается через срок после списания, живой подарок цел", async () => {
  const add = (hash: string, spent: string | null) =>
    pg.query("insert into org_links (org_id, kind, token_hmac, recipient_enc, status, spent_at) values ($1, 'gift', $2, 'v1.x', $3, $4)", [A, hash, spent ? "spent" : "created", spent]);
  await add("h-old", "2026-01-01T00:00:00Z");
  await add("h-new", "2026-12-20T00:00:00Z");
  await add("h-live", null);
  expect((await new SqlCenterBooksStore(db).purge("2026-12-24", "2026-09-25T00:00:00Z")).recipients).toBe(1);
  const left = (await pg.query<{ token_hmac: string }>("select token_hmac from org_links where recipient_enc is not null order by 1")).rows.map((r) => r.token_hmac);
  expect(left).toEqual(["h-live", "h-new"]);
});

it("Kysely: волонтёр чужого центра к старейшине не приставить", async () => {
  const v = (await pg.query<{ id: string }>("insert into kiosk_volunteers (name, org_id) values ('Волонтёр', $1) returning id", [B])).rows[0]!.id;
  const store = new SqlCenterBooksStore(db);
  expect(await store.addElder(A, elder({ volunteerId: v }))).toBe(false);
  expect(await store.addElder(B, elder({ volunteerId: v }))).toBe(true);
});
