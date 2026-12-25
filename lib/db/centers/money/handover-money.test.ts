// Ц7 + Ц6 (#1847): баланс центра, когда книгу передают, отвязывают или центр уходит, — «память = Kysely (PGlite)». Имена вымышленные.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryFamilyStore } from "@/lib/db/access";
import type { Db } from "@/lib/db/sql/core";
import { SqlFamilyDeleteRows } from "@/lib/db/family-delete/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryHandoverStore, SqlHandoverStore, type HandoverStore } from "../handover";
import { MemoryCenterStore } from "../memory";
import { SqlCenterStore } from "../sql";
import { testAccount } from "../testing/world";
import type { CenterStore, NewCenterBook } from "../types";
import { MemoryMoneyStore } from "./memory";
import { SqlMoneyStore } from "./sql";
import type { MoneyStore } from "./types";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "centers_v1");
  vi.stubEnv("TOKEN_PEPPER", "p".repeat(40));
});
afterEach(() => vi.unstubAllEnvs());

const manager = { kind: "manager" as const, ref: null };
const longAgo = () => new Date(Date.now() - 100 * 86_400_000).toISOString();
const now = () => new Date().toISOString();
const book = (over: Partial<NewCenterBook> = {}): NewCenterBook => ({
  family: { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1941, birth_place: null } },
  origin: "kiosk",
  actor: { kind: "pin", ref: null },
  ...over,
});
const link = (id = randomUUID() as string) => ({ id, tokenHmac: id, by: null, recipientEnc: "v1.1.x.x" });
let seq = 0;
const orgId = () => `cleave${String(++seq).padStart(8, "0")}`;

interface Made {
  center: CenterStore;
  money: MoneyStore;
  store: HandoverStore;
  org(): Promise<string>;
  account(): Promise<string>;
  chapter(familyId: string): Promise<void>;
  remove(familyId: string): Promise<void>;
  /** Подарок начали 100 дней назад */
  old(linkId: string): Promise<void>;
  /** Книгу передали (и отвязали) столько дней назад */
  handedAgo(bookId: string, days: number): Promise<void>;
  /** Сколько у семьи действующих прав на книгу */
  rights(familyId: string): Promise<number>;
}
const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

function memory(): Made {
  const families = new MemoryFamilyStore();
  const owners = new Map<string, string>();
  const chapters = new Map<string, string>();
  const rights: string[] = [];
  const ownerOf = (f: string) => owners.get(f) ?? null;
  const grant = async (g: { family_id: string }) => void rights.push(g.family_id);
  const center = new MemoryCenterStore({
    families: () => families.families,
    create: () => families,
    ownerOf,
    setOwner: (f, a) => void owners.set(f, a),
    consents: () => ({ add: async () => undefined }) as never,
    grant,
  });
  return {
    center,
    money: new MemoryMoneyStore(center, { firstChapter: async (f) => chapters.get(f) ?? null, grant: async (f) => void rights.push(f), has: async (f) => rights.includes(f), revoke: async () => undefined, linkOrg: async () => undefined, families: () => families }),
    store: new MemoryHandoverStore(center, {
      families: () => families.families,
      tellers: () => families.storytellers.values(),
      ownerOf,
      setOwner: async (f, a) => !owners.has(f) && Boolean(owners.set(f, a)),
      hasAccount: () => true,
      hasBookRight: async (f) => rights.includes(f),
      grant,
      tablets: () => [],
    }),
    org: async () => center.addOrg({ id: orgId(), name: "Пример", billing: "balance" }).id,
    account: async () => randomUUID(),
    chapter: async (f) => void chapters.set(f, now()),
    remove: (f) => center.detachDeleted(f, chapters.get(f) ?? null),
    old: async (id) => void Object.assign(center.links.get(id)!, { started_at: longAgo() }),
    async handedAgo(id, days) {
      const r = center.rows.get(id)!;
      Object.assign(r, { handed_at: ago(days), ...(r.detached_at ? { detached_at: ago(days) } : {}) });
    },
    rights: async (f) => rights.filter((x) => x === f).length,
  };
}

function kysely(): Made {
  return {
    center: new SqlCenterStore(db),
    money: new SqlMoneyStore(db),
    store: new SqlHandoverStore(db),
    async org() {
      const id = orgId();
      await pg.query("insert into orgs (id, name, kind, country, status, billing, active_at) values ($1, 'Пример', 'community', 'KZ', 'active', 'balance', now())", [id]);
      return id;
    },
    account: () => testAccount(pg),
    chapter: async (f) =>
      void (await pg.query("insert into book_chapters (family_id, storyteller_id, block, lang, status, source_hash) select $1, id, 'roots', 'ru', 'ready', 'x' from storytellers where family_id = $1", [f])),
    remove: async (f) => void (await new SqlFamilyDeleteRows(db).deleteFamily(f, false)),
    old: async (id) => void (await pg.query("update org_links set started_at = $2 where id = $1", [id, longAgo()])),
    handedAgo: async (id, days) => void (await pg.query("update org_books set handed_at = $2, detached_at = case when detached_at is null then null else $2::timestamptz end where id = $1", [id, ago(days)])),
    rights: async (f) => (await pg.query("select 1 from entitlements where family_id = $1 and revoked_at is null", [f])).rows.length,
  };
}

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("баланс при передаче, отвязке и уходе: %s", (_, make) => {
  let m: Made;
  beforeEach(() => void (m = make()));
  afterEach(async () => expect(await m.money.mismatches()).toBe(0));

  const fill = async (n: number) => {
    const org = await m.org();
    expect(await m.money.adjust(org, { id: randomUUID(), kind: "grant", unit: "book", n, reason: "тест" }, { kind: "support", ref: null })).toBe(true);
    return org;
  };
  const rest = async (org: string) => {
    const row = (await m.money.balance(org)).find((r) => r.unit === "book");
    return [row?.available ?? 0, row?.held ?? 0, await m.money.spent(org)];
  };
  const hand = async (org: string, familyId: string) => {
    const tokenHmac = randomUUID().replaceAll("-", "").repeat(2);
    const accountId = await m.account();
    await m.store.open(org, { id: randomUUID(), tokenHmac, kind: "tablet", familyIds: [familyId], expiresAt: new Date(Date.now() + 60_000).toISOString(), by: null, actor: manager });
    expect((await m.store.claim(tokenHmac, { accountId, nameEnc: null }, now())).r).toBe("done");
    return accountId;
  };

  it("уход: неиспользованный подарок вернулся на баланс сразу, начатая книга отложена, счёт и ссылка общины выключены", async () => {
    const org = await fill(3);
    const other = await fill(1);
    const [idle, used, theirs] = [link(), link(), link()];
    for (const l of [idle, used]) expect(await m.money.createGift(org, l, manager)).toBe("ok");
    await m.money.createGift(other, theirs, manager);
    await m.money.newCommunity(org, link(), manager);
    const { book: b } = await m.center.createBook(org, book({ origin: "gift", pay: "gift", linkId: used.id, ownerId: await m.account() }));
    await m.money.createInvoice(org, { lines: [], totalKzt: 1, demo: true, idem: randomUUID(), by: null }, manager);
    expect(await rest(org)).toEqual([1, 2, 0]);

    expect(await m.store.leave(org, now(), manager)).toBe("ok");
    expect(await rest(org)).toEqual([2, 1, 0]);
    expect((await m.money.links(org)).filter((l) => l.status !== "revoked").map((l) => l.id)).toEqual([used.id]);
    expect((await m.money.invoices(org)).map((i) => i.status)).toEqual(["cancelled"]);
    expect(await rest(other)).toEqual([0, 1, 0]); // чужой центр не задет
    expect((await m.money.links(other)).map((l) => l.status)).toEqual(["created"]);

    // задание не вернёт подарок второй раз, а начатую книгу спишет, когда появится глава
    expect(await m.money.charge(100)).toMatchObject({ returned: 0, spent: 0 });
    await m.chapter(b.family_id!);
    expect(await m.money.charge(100)).toMatchObject({ spent: 1 });
    expect(await rest(org)).toEqual([2, 0, 1]);
    // уходящий центр ничего нового не заводит; передумал — остаток на месте, а прежние ссылки не ожили
    expect(await m.money.createGift(org, link(), manager)).toBe("closed");
    expect(await m.store.stay(org, now(), 86_400_000, manager)).toBe("ok");
    expect(await rest(org)).toEqual([2, 0, 1]);
    expect((await m.money.links(org)).find((l) => l.id === idle.id)!.status).toBe("revoked");
  });

  it("передача семье до первой главы: баланс не меняется, списание одно — после главы", async () => {
    const org = await fill(2);
    const { book: b } = await m.center.createBook(org, book());
    await hand(org, b.family_id!);
    expect(await rest(org)).toEqual([1, 1, 0]);
    await m.chapter(b.family_id!);
    expect(await m.money.charge(100)).toMatchObject({ spent: 1 });
    expect(await m.money.charge(100)).toMatchObject({ spent: 0 });
    expect(await rest(org)).toEqual([1, 0, 1]);
  });

  // А2: решение Данила — отвязка сама по себе ничего не списывает
  it("отвязка до первой главы: книга отложена, а списана один раз — после первой главы", async () => {
    const org = await fill(2);
    const { book: b } = await m.center.createBook(org, book());
    const owner = await hand(org, b.family_id!);
    expect(await m.store.detach(b.family_id!, owner)).toMatchObject({ number: b.number });
    expect(await m.money.charge(100)).toMatchObject({ spent: 0, returned: 0 });
    expect(await rest(org)).toEqual([1, 1, 0]);

    await m.chapter(b.family_id!);
    const both = await Promise.all([m.money.charge(100), m.money.charge(100)]);
    expect(both.reduce((n, d) => n + d.spent, 0)).toBe(1);
    expect(await m.money.charge(100)).toMatchObject({ spent: 0 });
    expect(await rest(org)).toEqual([1, 0, 1]);
  });

  it("отвязка до первой главы: центр книгу не видит и вернуть её на баланс не может", async () => {
    const org = await fill(1);
    const { book: b } = await m.center.createBook(org, book());
    const owner = await hand(org, b.family_id!);
    await m.store.detach(b.family_id!, owner);
    const later = new Date(Date.now() + 200 * 86_400_000).toISOString();
    expect(await m.money.waiting(org, later)).toEqual([]);
    expect(await m.money.releaseBook(org, b.id, later, manager)).toBe(false);
    expect(await m.center.familyIds(org)).toEqual([]);
    expect(JSON.stringify(await m.money.history(org, 100))).not.toContain(b.family_id!);
    expect(await rest(org)).toEqual([0, 1, 0]);
  });

  it("#1849: передана без первой главы 90 дней — книга сама вернулась на баланс, право у семьи осталось; продолжили — отложена и списана один раз", async () => {
    const org = await fill(1);
    const { book: b } = await m.center.createBook(org, book());
    const f = b.family_id!;
    await hand(org, f);
    const had = await m.rights(f);
    await m.handedAgo(b.id, 89);
    expect(await m.money.charge(100)).toMatchObject({ returned: 0 });
    expect(await rest(org)).toEqual([0, 1, 0]);
    await m.handedAgo(b.id, 91);
    const both = await Promise.all([m.money.charge(100), m.money.charge(100)]);
    expect(both.reduce((n, d) => n + d.returned, 0)).toBe(1);
    expect(await m.money.charge(100)).toMatchObject({ returned: 0, spent: 0 });
    expect(await rest(org)).toEqual([1, 0, 0]);
    expect(await m.rights(f)).toBe(had);

    await m.chapter(f);
    expect(await m.money.charge(100)).toMatchObject({ again: 1 });
    expect(await m.money.charge(100)).toMatchObject({ again: 0, spent: 0 });
    expect(await rest(org)).toEqual([0, 0, 1]);
    expect(await m.rights(f)).toBe(had);
  });

  it("#1849: отвязана без первой главы 90 дней — вернулась; главу записали, а баланс пуст — ждёт пополнения и списывается потом", async () => {
    const org = await fill(1);
    const { book: b } = await m.center.createBook(org, book());
    const f = b.family_id!;
    await m.store.detach(f, await hand(org, f));
    await m.handedAgo(b.id, 91);
    expect(await m.money.charge(100)).toMatchObject({ returned: 1 });
    expect(await rest(org)).toEqual([1, 0, 0]);
    await m.center.createBook(org, book());
    await m.chapter(f);
    expect(await m.money.charge(100)).toMatchObject({ again: 0, failed: 0 });
    expect(await rest(org)).toEqual([0, 1, 0]);
    await m.money.adjust(org, { id: randomUUID(), kind: "grant", unit: "book", n: 1, reason: "тест" }, { kind: "support", ref: null });
    expect(await m.money.charge(100)).toMatchObject({ again: 1, failed: 0 });
    expect(await rest(org)).toEqual([0, 1, 1]);
    expect(await m.rights(f)).toBe(1);
  });

  it("#1849: книга у центра и книга с главой сами не возвращаются", async () => {
    const org = await fill(2);
    const [stays, told] = [(await m.center.createBook(org, book())).book, (await m.center.createBook(org, book())).book];
    await hand(org, told.family_id!);
    await m.chapter(told.family_id!);
    await m.handedAgo(told.id, 200);
    expect(await m.money.charge(100)).toMatchObject({ returned: 0, spent: 1 });
    expect(await rest(org)).toEqual([0, 1, 1]);
    expect(stays.paid).toBe("held");
  });

  it("отвязана, потом удалена семьёй до первой главы — книга вернулась на баланс, глава была — списана", async () => {
    const org = await fill(2);
    const [a, b] = [(await m.center.createBook(org, book())).book, (await m.center.createBook(org, book())).book];
    for (const x of [a, b]) await m.store.detach(x.family_id!, await hand(org, x.family_id!));
    await m.chapter(b.family_id!);
    await m.remove(a.family_id!);
    await m.remove(b.family_id!);
    expect(await m.money.charge(100)).toMatchObject({ spent: 0, returned: 0 });
    expect(await rest(org)).toEqual([1, 0, 1]);
  });

  it("подарок отвязан до первой главы: отозвать его нельзя и через 90 дней, списание — после главы", async () => {
    const org = await fill(1);
    const l = link();
    await m.money.createGift(org, l, manager);
    const me = await m.account();
    const { book: b } = await m.center.createBook(org, book({ origin: "gift", pay: "gift", linkId: l.id, ownerId: me }));
    expect(await m.store.detach(b.family_id!, me)).not.toBeNull();
    await m.old(l.id);
    expect(await m.money.charge(100)).toMatchObject({ spent: 0, returned: 0 });
    expect(await m.money.revokeGift(org, l.id, manager)).toBe("started");
    expect(await rest(org)).toEqual([0, 1, 0]);
    await m.chapter(b.family_id!);
    expect(await m.money.charge(100)).toMatchObject({ spent: 1 });
    expect((await m.money.links(org))[0]!.status).toBe("spent");
    expect(await rest(org)).toEqual([0, 0, 1]);
  });

  it("90-й день: остаток не сгорает и не уходит в минус", async () => {
    const org = await fill(2);
    await m.center.createBook(org, book());
    const day = new Date(Date.now() - 91 * 86_400_000).toISOString();
    await m.store.leave(org, day, manager);
    expect(await m.store.close(org, now(), now())).toMatchObject({ orgId: org, books: 1 });
    await m.money.charge(100);
    expect(await rest(org)).toEqual([1, 1, 0]);
  });
});
