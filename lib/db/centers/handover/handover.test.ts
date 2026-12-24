// Ц6: контракт передачи, отвязки и ухода центра — «память = Kysely (PGlite)», одни и те же проверки. Имена вымышленные.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AKNC } from "@/lib/centers/ids";
import { MemoryFamilyStore } from "@/lib/db/access";
import { SqlFamilyStore } from "@/lib/db/family/sql";
import type { FamilyStore } from "@/lib/db/family/types";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { NewEntitlement } from "@/lib/payments/store";
import type { HandoverKind, OrgBookRow, OrgTabletRow } from "@/lib/types";
import { MemoryCenterBooksStore, SqlCenterBooksStore, type CenterBooksStore } from "../books";
import { MemoryCenterStore } from "../memory";
import { SqlCenterStore } from "../sql";
import { testAccount } from "../testing/world";
import type { CenterStore, NewCenterBook } from "../types";
import { MemoryHandoverStore, SqlHandoverStore, type HandoverStore } from "./index";

vi.mock("server-only", () => ({}));

const DAY = 86_400_000;
const PEPPER = "p".repeat(40);
let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "centers_v1");
  vi.stubEnv("TOKEN_PEPPER", PEPPER);
});
afterEach(() => vi.unstubAllEnvs());

const staff = { kind: "staff" as const, ref: null };
const family = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Пример Рассказчик", name_ko: null, birth_year: 1941, birth_place: null } };
const book = (over: Partial<NewCenterBook> = {}): NewCenterBook => ({ family, origin: "kiosk", actor: { kind: "pin" }, ...over });

interface FamilyNow {
  source: string;
  archive: boolean;
  owner: string | null;
  link: string | null;
  rights: number;
}

interface Made {
  center: CenterStore;
  books: CenterBooksStore;
  store: HandoverStore;
  /** Новый центр: у каждой проверки свой */
  org(): Promise<string>;
  account(): Promise<string>;
  legacy(archive: boolean): Promise<string>;
  now(familyId: string): Promise<FamilyNow>;
  row(orgBookId: string): Promise<OrgBookRow>;
  consents(orgBookId: string): Promise<string[]>;
  actions(orgId: string): Promise<string[]>;
  back(id: string, days: number): Promise<void>;
  tablet(orgId: string, familyId: string): Promise<() => Promise<{ revoked: boolean; family: string | null }>>;
}

let n = 0;
const orgId = () => `ctesth${String(++n).padStart(7, "0")}`;

function memory(): Made {
  const families = new MemoryFamilyStore(new Map());
  const owners = new Map<string, string>();
  const accounts = new Set<string>();
  const rights: NewEntitlement[] = [];
  const tablets: OrgTabletRow[] = [];
  const grant = async (r: NewEntitlement) => void rights.push(r);
  const ownerOf = (f: string) => owners.get(f) ?? null;
  const center = new MemoryCenterStore({
    families: () => families.families,
    create: () => families,
    ownerOf,
    setOwner: (f, a) => void owners.set(f, a),
    consents: () => ({ add: async () => undefined }) as never,
    grant,
  });
  const store = new MemoryHandoverStore(center, {
    families: () => families.families,
    tellers: () => families.storytellers.values(),
    ownerOf,
    setOwner: async (f, a) => !owners.has(f) && Boolean(owners.set(f, a)),
    hasAccount: (id) => accounts.has(id),
    hasBookRight: async (f) => rights.some((r) => r.family_id === f && r.sku.startsWith("book.")),
    grant,
    tablets: () => tablets,
  });
  return {
    center,
    store,
    books: new MemoryCenterBooksStore(center, { family: (id) => families.families.get(id) ?? null, tellers: () => families.storytellers.values(), stories: () => [], ownerOf }),
    async org() {
      return center.addOrg({ id: orgId(), name: "Пример", billing: "free" }).id;
    },
    async account() {
      const id = randomUUID();
      accounts.add(id);
      return id;
    },
    async legacy(archive) {
      const { family: f } = await families.createFamily(family);
      Object.assign(families.families.get(f.id)!, { source: "kiosk", archive_consent: archive });
      return f.id;
    },
    async now(id) {
      const f = families.families.get(id)!;
      return { source: f.source, archive: f.archive_consent, owner: ownerOf(id), link: f.access_token, rights: rights.filter((r) => r.family_id === id).length };
    },
    row: async (id) => ({ ...center.rows.get(id)! }),
    consents: async (id) => center.consentLog.filter((c) => c.org_book_id === id).map((c) => c.by),
    actions: async (org) => center.events.filter((e) => e.orgId === org).map((e) => e.action),
    async back(id, days) {
      const h = center.handovers.get(id)!;
      h.claimed_at = new Date(Date.parse(h.claimed_at!) - days * DAY).toISOString();
    },
    async tablet(org, familyId) {
      const t = { id: randomUUID(), org_id: org, revoked_at: null, family_id: familyId, day_id: null } as unknown as OrgTabletRow;
      tablets.push(t);
      return async () => ({ revoked: Boolean(t.revoked_at), family: t.family_id });
    },
  };
}

function kysely(): Made {
  const families: FamilyStore = new SqlFamilyStore(db);
  return {
    center: new SqlCenterStore(db),
    store: new SqlHandoverStore(db),
    books: new SqlCenterBooksStore(db),
    async org() {
      const id = orgId();
      await pg.query("insert into orgs (id, name, kind, country, status, billing, active_at) values ($1, 'Пример', 'community', 'KZ', 'active', 'free', now())", [id]);
      return id;
    },
    account: () => testAccount(pg),
    async legacy(archive) {
      const { family: f } = await families.createFamily(family);
      await pg.query("update families set source = 'kiosk', archive_consent = $2 where id = $1", [f.id, archive]);
      return f.id;
    },
    async now(id) {
      const f = await db.selectFrom("families").select(["source", "archive_consent"]).where("id", "=", id).executeTakeFirstOrThrow();
      const owner = await db.selectFrom("family_members").select("account_id").where("family_id", "=", id).where("role", "=", "owner").executeTakeFirst();
      const links = await db.selectFrom("family_tokens").select("token_hash").where("family_id", "=", id).where("revoked_at", "is", null).execute();
      expect(links).toHaveLength(1);
      const rights = await db.selectFrom("entitlements").select("id").where("family_id", "=", id).execute();
      return { source: f.source, archive: f.archive_consent, owner: owner?.account_id ?? null, link: links[0]!.token_hash, rights: rights.length };
    },
    row: async (id) => (await db.selectFrom("org_books").selectAll().where("id", "=", id).executeTakeFirstOrThrow()) as unknown as OrgBookRow,
    consents: async (id) => (await db.selectFrom("org_show_consents").select("by").where("org_book_id", "=", id).orderBy("id").execute()).map((r) => r.by),
    actions: async (org) => (await db.selectFrom("org_events").select("action").where("org_id", "=", org).orderBy("id").execute()).map((r) => r.action),
    back: async (id, days) => void (await pg.query("update org_handovers set claimed_at = claimed_at - make_interval(days => $2) where id = $1", [id, days])),
    async tablet(org, familyId) {
      const { id } = await db.insertInto("org_tablets").values({ org_id: org, name: "Планшет", token_hash: randomUUID().replaceAll("-", "").repeat(2), family_id: familyId }).returning("id").executeTakeFirstOrThrow();
      return async () => {
        const t = await db.selectFrom("org_tablets").select(["revoked_at", "family_id"]).where("id", "=", id).executeTakeFirstOrThrow();
        return { revoked: Boolean(t.revoked_at), family: t.family_id };
      };
    },
  };
}

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("передача, отвязка, уход: %s", (_, make) => {
  let m: Made;
  let A: string;
  let B: string;
  beforeEach(async () => {
    m = make();
    A = await m.org();
    B = await m.org();
  });
  const add = async (org: string, over: Partial<NewCenterBook> = {}) => {
    const { book: b } = await m.center.createBook(org, book(over));
    return { ...b, family_id: b.family_id! };
  };
  const hash = () => randomUUID().replaceAll("-", "").repeat(2);
  const open = async (org: string, families: string[], o: { kind?: HandoverKind; ms?: number; team?: boolean } = {}) => {
    const tokenHmac = hash();
    const made = await m.store.open(org, { id: randomUUID(), tokenHmac, kind: o.kind ?? "card", familyIds: families, expiresAt: new Date(Date.now() + (o.ms ?? DAY)).toISOString(), by: null, actor: staff, team: o.team });
    return { made, tokenHmac, id: made.r === "ok" ? made.view.row.id : "" };
  };
  const now = () => new Date().toISOString();
  const who = (accountId: string) => ({ accountId, nameEnc: "v1.1.имя" });

  it("QR на планшете: книга сразу у семьи, ссылка новая, показ погашен, согласие спросят заново", async () => {
    const b = await add(A, { show: { staff: true, screen: true } });
    const before = await m.now(b.family_id);
    const me = await m.account();
    const h = await open(A, [b.family_id], { kind: "tablet" });
    const done = await m.store.claim(h.tokenHmac, who(me), now());
    if (done.r !== "done") throw new Error(done.r);
    expect(done.handed).toMatchObject({ orgId: A, accountId: me, books: [{ familyId: b.family_id, number: b.number }] });
    const after = await m.now(b.family_id);
    expect(after.owner).toBe(me);
    expect(after.link).not.toBe(before.link);
    expect(after.rights).toBe(1); // право было с первого дня, второго не выдаём
    expect(await m.row(b.id)).toMatchObject({ custody: "family", link_open: false, show_staff: false, show_screen: false });
    expect(await m.consents(b.id)).toEqual(["narrator", "handover"]);
    expect(await m.store.showUnasked(b.family_id)).toBe(true);
    await m.center.setShow(A, b.family_id, { staff: false, screen: false, by: "owner", actor: { kind: "family" } });
    expect(await m.store.showUnasked(b.family_id)).toBe(false);
    expect(await m.store.claim(h.tokenHmac, who(me), now())).toEqual({ r: "mine" });
    expect(await m.store.claim(h.tokenHmac, who(await m.account()), now())).toEqual({ r: "used" });
  });

  it("карточка: ждёт «Да, это семья», до него ничего не меняется; второй раз не подтвердить", async () => {
    const b = await add(A, { show: { staff: true, screen: false } });
    const me = await m.account();
    const h = await open(A, [b.family_id]);
    expect(await m.store.claim(h.tokenHmac, who(me), now())).toEqual({ r: "waiting", id: h.id, orgId: A });
    expect((await m.now(b.family_id)).owner).toBeNull();
    expect(await m.row(b.id)).toMatchObject({ custody: "center", show_staff: true });
    expect((await m.books.list(A, b.family_id))[0]!.handoverWaiting).toBe(true);
    expect(await m.store.latest(A, b.family_id)).toMatchObject({ row: { status: "waiting", claimed_account: me, claimed_name_enc: "v1.1.имя" }, books: [{ name: "Пример Рассказчик" }] });
    expect(await m.store.claim(h.tokenHmac, who(me), now())).toEqual({ r: "mine" });
    expect(await m.store.claim(h.tokenHmac, who(await m.account()), now())).toEqual({ r: "busy" });
    const done = await m.store.confirm(A, h.id, null, staff);
    expect(done).toMatchObject({ r: "done", handed: { accountId: me } });
    expect(await m.store.confirm(A, h.id, null, staff)).toEqual({ r: "gone" });
    expect((await m.now(b.family_id)).owner).toBe(me);
    expect((await m.store.latest(A, b.family_id))!.row).toMatchObject({ status: "done", claimed_name_enc: null });
    expect(await m.actions(A)).toEqual(expect.arrayContaining(["handover_created", "handover_claimed", "book_handed"]));
  });

  it("гонка: два человека с одной карточки и два нажатия «Да» — владелец один", async () => {
    const b = await add(A);
    const [one, two] = [await m.account(), await m.account()];
    const h = await open(A, [b.family_id]);
    const both = await Promise.all([m.store.claim(h.tokenHmac, who(one), now()), m.store.claim(h.tokenHmac, who(two), now())]);
    expect(both.map((r) => r.r).sort()).toEqual(["busy", "waiting"]);
    const yes = await Promise.all([m.store.confirm(A, h.id, null, staff), m.store.confirm(A, h.id, null, staff)]);
    expect(yes.map((r) => r.r).sort()).toEqual(["done", "gone"]);
    const t = await add(A);
    const qr = await open(A, [t.family_id], { kind: "tablet" });
    const race = await Promise.all([m.store.claim(qr.tokenHmac, who(one), now()), m.store.claim(qr.tokenHmac, who(two), now())]);
    expect(race.map((r) => r.r).sort()).toEqual(["done", "used"]);
  });

  it("чужой центр не видит, не подтверждает, не отзывает и не создаёт передачу", async () => {
    const b = await add(A);
    const h = await open(A, [b.family_id]);
    await m.store.claim(h.tokenHmac, who(await m.account()), now());
    expect(await m.store.latest(B, b.family_id)).toBeNull();
    expect(await m.store.linked(B, b.family_id)).toEqual([]);
    expect(await m.store.confirm(B, h.id, null, staff)).toEqual({ r: "gone" });
    expect(await m.store.refuse(B, h.id, null, staff)).toBeNull();
    expect(await m.store.revoke(B, h.id, staff)).toBe(false);
    expect((await open(B, [b.family_id])).made).toEqual({ r: "not_found" });
    expect((await m.now(b.family_id)).owner).toBeNull();
  });

  it("срок вышел, отозвали, выдали новый код — старый не действует и книгу не отдаёт", async () => {
    const b = await add(A);
    const me = who(await m.account());
    const old = await open(A, [b.family_id], { ms: -1000 });
    expect(await m.store.claim(old.tokenHmac, me, now())).toEqual({ r: "expired" });
    const first = await open(A, [b.family_id]);
    const second = await open(A, [b.family_id]);
    expect(await m.store.claim(first.tokenHmac, me, now())).toEqual({ r: "gone" });
    expect(await m.store.revoke(A, second.id, staff)).toBe(true);
    expect(await m.store.revoke(A, second.id, staff)).toBe(false);
    expect(await m.store.claim(second.tokenHmac, me, now())).toEqual({ r: "gone" });
    expect(await m.store.claim(hash(), me, now())).toEqual({ r: "gone" });
    expect((await m.now(b.family_id)).owner).toBeNull();
  });

  it("открытие страницы ничего не меняет, кроме отметки", async () => {
    const b = await add(A);
    const h = await open(A, [b.family_id]);
    await m.store.opened(h.tokenHmac, now());
    expect((await m.store.byHash(h.tokenHmac))!.row).toMatchObject({ status: "open", opened_at: expect.any(String), claimed_account: null });
  });

  it("«Нет, это не семья»: книга у центра, просивший помечен, можно выдать новый код", async () => {
    const b = await add(A);
    const me = await m.account();
    const h = await open(A, [b.family_id]);
    await m.store.claim(h.tokenHmac, who(me), now());
    expect(await m.store.refuse(A, h.id, null, staff)).toEqual({ id: h.id, orgId: A, claimedAccount: me });
    expect((await m.store.byHash(h.tokenHmac))!.row).toMatchObject({ status: "revoked", claimed_account: me, claimed_name_enc: null });
    expect(await m.row(b.id)).toMatchObject({ custody: "center" });
    expect((await open(A, [b.family_id])).made.r).toBe("ok");
  });

  it("связанные книги: вместе — одному, порознь — разным людям", async () => {
    const first = await add(A);
    const second = await add(A, { origin: "second", parent: { orgBookId: first.id, person: null } });
    const third = await add(A, { origin: "second", parent: { orgBookId: first.id, person: null } });
    expect((await m.store.linked(A, first.family_id)).map((b) => b.number).sort()).toEqual([second.number, third.number].sort());
    expect((await m.store.linked(A, third.family_id)).map((b) => b.number).sort()).toEqual([first.number, second.number].sort());
    const [one, two] = [await m.account(), await m.account()];
    const both = await open(A, [first.family_id, second.family_id], { kind: "tablet" });
    expect(await m.store.claim(both.tokenHmac, who(one), now())).toMatchObject({ r: "done", handed: { books: [{}, {}] } });
    const alone = await open(A, [third.family_id], { kind: "tablet" });
    await m.store.claim(alone.tokenHmac, who(two), now());
    expect([await m.now(first.family_id), await m.now(second.family_id), await m.now(third.family_id)].map((f) => f.owner)).toEqual([one, one, two]);
    expect(await m.store.linked(A, first.family_id)).toEqual([]);
  });

  it("новая передача одной из связанных книг гасит общую", async () => {
    const first = await add(A);
    const second = await add(A, { origin: "second", parent: { orgBookId: first.id, person: null } });
    const both = await open(A, [first.family_id, second.family_id]);
    await open(A, [second.family_id]);
    expect((await m.store.byHash(both.tokenHmac))!.row.status).toBe("revoked");
  });

  it("книгу у семьи передать нельзя; после передачи центр её не меняет", async () => {
    const b = await add(A);
    const h = await open(A, [b.family_id], { kind: "tablet" });
    await m.store.claim(h.tokenHmac, who(await m.account()), now());
    expect((await open(A, [b.family_id])).made).toEqual({ r: "not_center" });
    expect(await m.books.setPlan(A, b.family_id, "center", staff)).toBeNull();
    expect(await m.center.setShow(A, b.family_id, { staff: true, screen: null, by: "center_off", actor: staff })).toBeNull();
    expect(await m.center.setShow(A, b.family_id, { staff: true, screen: true, by: "narrator", actor: staff })).toBeNull();
  });

  it("старая книга АКНЦ без строки: при передаче получает номер и право, прежняя ссылка мертва", async () => {
    const id = await m.legacy(true);
    const link = (await m.now(id)).link;
    const h = await open(AKNC, [id], { kind: "tablet" });
    expect((await m.store.claim(h.tokenHmac, who(await m.account()), now())).r).toBe("done");
    const after = await m.now(id);
    expect(after).toMatchObject({ source: "kiosk", archive: false, rights: 1 });
    expect(after.link).not.toBe(link);
    expect((await m.center.rowsOf([id])).get(id)).toMatchObject({ org_id: AKNC, custody: "family", link_open: false });
  });

  it("отвязка: у центра остаётся номер, пометка киоска уходит; чужой человек отвязать не может", async () => {
    const id = await m.legacy(true);
    const me = await m.account();
    const h = await open(AKNC, [id], { kind: "tablet" });
    await m.store.claim(h.tokenHmac, who(me), now());
    await m.center.setShow(AKNC, id, { staff: true, screen: true, by: "owner", actor: { kind: "family" } });
    const tablet = await m.tablet(AKNC, id);
    expect(await m.store.detach(id, await m.account())).toBeNull();
    const gone = await m.store.detach(id, me);
    expect(gone).toMatchObject({ org_id: AKNC, number: expect.any(Number) });
    expect(await m.row(gone!.id)).toMatchObject({ family_id: null, custody: "detached", show_staff: false, show_screen: false });
    expect(await m.now(id)).toMatchObject({ source: "family", archive: false, owner: me, rights: 1 });
    expect(await tablet()).toMatchObject({ family: null });
    expect(await m.center.familyIds(AKNC)).not.toContain(id);
    expect((await m.books.gone(AKNC)).some((g) => g.id === gone!.id)).toBe(true);
    expect(await m.store.detach(id, me)).toBeNull();
  });

  it("ночью: код гаснет по сроку, на 7-й день напоминание один раз, на 30-й передача кончается", async () => {
    const [b1, b2] = [await add(A), await add(A)];
    const past = await open(A, [b1.family_id], { ms: -1000 });
    const h = await open(A, [b2.family_id]);
    const me = await m.account();
    await m.store.claim(h.tokenHmac, who(me), now());
    const sweep = () => m.store.sweep(now(), new Date(Date.now() - 7 * DAY).toISOString(), new Date(Date.now() - 30 * DAY).toISOString());
    expect(await sweep()).toMatchObject({ remind: [], ended: [] });
    expect((await m.store.byHash(past.tokenHmac))!.row.status).toBe("expired");
    await m.back(h.id, 8);
    expect((await sweep()).remind).toEqual([{ id: h.id, orgId: A, claimedAccount: me }]);
    expect((await sweep()).remind).toEqual([]);
    await m.back(h.id, 23);
    expect((await sweep()).ended).toEqual([{ id: h.id, orgId: A, claimedAccount: me }]);
    expect((await m.store.byHash(h.tokenHmac))!.row).toMatchObject({ status: "expired", claimed_name_enc: null });
    expect(await m.row(b2.id)).toMatchObject({ custody: "center" });
  });

  it("срок карточки не идёт, пока центр решает", async () => {
    const b = await add(A);
    const h = await open(A, [b.family_id], { ms: 400 });
    await m.store.claim(h.tokenHmac, who(await m.account()), now());
    await new Promise((r) => setTimeout(r, 450));
    expect((await m.store.confirm(A, h.id, null, staff)).r).toBe("done");
  });

  it("уход: 90 дней книги передают, потом закрываются; книги семей и старая ссылка АКНЦ не страдают", async () => {
    const [stays, handed] = [await add(A, { show: { staff: true, screen: true } }), await add(A)];
    const linked = await add(A, { linkOpen: true, show: { staff: true, screen: true } });
    const start = new Date(Date.now() - 100 * DAY).toISOString();
    expect(await m.store.leave(A, start, staff)).toBe("ok");
    expect(await m.store.leave(A, start, staff)).toBe("not_active");
    expect((await m.store.leavers()).map((o) => o.id)).toContain(A);
    await expect(m.center.createBook(A, book())).rejects.toThrow("org_closed");
    const me = await m.account();
    const h = await open(A, [handed.family_id], { kind: "tablet" }); // передать можно и сейчас
    expect((await m.store.claim(h.tokenHmac, who(me), now())).r).toBe("done");
    expect(await m.store.leaving(A)).toEqual({ left: 1 });
    const live = await open(A, [stays.family_id]);
    const tablet = await m.tablet(A, stays.family_id);
    expect(await m.store.close(A, new Date(Date.now() - 101 * DAY).toISOString(), now())).toBeNull();
    const before = new Date(Date.now() - 90 * DAY).toISOString();
    expect(await m.store.close(A, before, now())).toEqual({ orgId: A, books: 1 });
    expect(await m.store.close(A, before, now())).toBeNull();
    expect(await m.row(stays.id)).toMatchObject({ custody: "closed", show_staff: false, show_screen: false, closed_at: expect.any(String) });
    expect(await m.row(linked.id)).toMatchObject({ custody: "center", link_open: true, show_staff: false, show_screen: false });
    expect(await m.row(handed.id)).toMatchObject({ custody: "family" });
    expect(await tablet()).toEqual({ revoked: true, family: null });
    expect(await m.center.org(A)).toMatchObject({ status: "closed" });
    expect((await m.store.byHash(live.tokenHmac))!.row.status).toBe("expired");
    expect(await m.center.lockOf(stays.family_id)).toEqual({ orgId: A, custody: "closed" });
    expect(await m.center.lockOf(linked.family_id)).toBeNull();
    expect(await m.center.closedBook(A, stays.number)).toMatchObject({ id: stays.id, custody: "closed" }); // в списках центра её нет, по номеру — есть
    expect(await m.center.closedBook(A, handed.number)).toBeNull();
    expect((await m.center.books(A)).map((b) => b.id)).not.toContain(stays.id);
    // §15, случай 20: семья нашлась позже — книгу поднимает только команда
    expect((await open(A, [stays.family_id])).made).toEqual({ r: "org_closed" });
    const team = await open(A, [stays.family_id], { team: true });
    expect((await m.store.claim(team.tokenHmac, who(me), now())).r).toBe("waiting");
    expect((await m.store.confirm(A, team.id, null, { kind: "support" })).r).toBe("done");
    expect(await m.row(stays.id)).toMatchObject({ custody: "family" });
  });

  it("передумать можно только первые 30 дней", async () => {
    const early = await m.org();
    await m.store.leave(early, new Date(Date.now() - 29 * DAY).toISOString(), staff);
    expect(await m.store.stay(early, now(), 30 * DAY, staff)).toBe("ok");
    expect(await m.center.org(early)).toMatchObject({ status: "active", leaving_at: null });
    expect(await m.store.stay(early, now(), 30 * DAY, staff)).toBe("not_leaving");
    await m.store.leave(A, new Date(Date.now() - 31 * DAY).toISOString(), staff);
    expect(await m.store.stay(A, now(), 30 * DAY, staff)).toBe("late");
  });

  it("письмо о закрытии уходит один раз", async () => {
    expect(await m.store.once(A, "leave_mail", "day:60")).toBe(true);
    expect(await m.store.once(A, "leave_mail", "day:60")).toBe(false);
    expect(await m.store.once(A, "leave_mail", "day:83")).toBe(true);
  });
});

it("уход: неиспользованные подарки отозваны, неоплаченные счета отменены", async () => {
  const m = kysely();
  const org = await m.org();
  await pg.query("insert into org_links (org_id, kind, token_hmac, status) values ($1, 'gift', $2, 'created'), ($1, 'gift', $3, 'spent')", [org, "1".repeat(64), "2".repeat(64)]);
  await m.store.leave(org, new Date().toISOString(), staff);
  expect((await db.selectFrom("org_links").select("status").where("org_id", "=", org).orderBy("status").execute()).map((r) => r.status)).toEqual(["revoked", "spent"]);
});

it("старая ссылка: погасла при передаче — узнаём; живая, отозванная семьёй позже и чужая — нет", async () => {
  const m = kysely();
  const id = await m.legacy(true);
  const link = (await m.now(id)).link!;
  const at = () => new Date().toISOString();
  expect(await m.store.oldLink(link)).toBe(false);
  const code = "3".repeat(64);
  await m.store.open(AKNC, { id: randomUUID(), tokenHmac: code, kind: "tablet", familyIds: [id], expiresAt: new Date(Date.now() + DAY).toISOString(), by: null, actor: staff });
  expect((await m.store.claim(code, { accountId: await m.account(), nameEnc: null }, at())).r).toBe("done");
  expect(await m.store.oldLink(link)).toBe(true);
  const fresh = (await m.now(id)).link!;
  expect(await m.store.oldLink(fresh)).toBe(false);
  await pg.query("update family_tokens set revoked_at = now() + interval '2 days' where token_hash = $1", [fresh]);
  expect(await m.store.oldLink(fresh)).toBe(false);
  expect(await m.store.oldLink("4".repeat(64))).toBe(false);
});
