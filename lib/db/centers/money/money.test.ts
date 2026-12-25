// Ц7 (docs/v3/CENTERS.md §8, §14.3): деньги центра — «память = Kysely (PGlite)», одни и те же проверки. Отдельно для базы — 50
// одновременных книг, удаление книги семьёй и уход центра.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SqlFamilyDeleteRows } from "@/lib/db/family-delete/sql";
import { MemoryFamilyStore } from "@/lib/db/access";
import { withTx, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlPaymentsStore } from "@/lib/db/payments/sql";
import type { NewEntitlement } from "@/lib/payments/store";
import { MemoryCenterStore } from "../memory";
import { SqlCenterStore } from "../sql";
import { testAccount } from "../testing/world";
import type { CenterStore, NewCenterBook } from "../types";
import { closeMoney } from "./returns";
import { MemoryMoneyStore } from "./memory";
import { SqlMoneyStore } from "./sql";
import { daysAgo, type MoneyStore } from "./types";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 120_000);
afterAll(() => pg.close());
beforeEach(() => vi.stubEnv("FLAGS_ON", "centers_v1"));
afterEach(() => vi.unstubAllEnvs());

const manager = { kind: "manager" as const, ref: null };
const team = { kind: "support" as const, ref: null };
const elder = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1941, birth_place: null } };
const book = (over: Partial<NewCenterBook> = {}): NewCenterBook => ({ family: elder, origin: "kiosk", actor: { kind: "pin", ref: null }, ...over });
const uuid = () => crypto.randomUUID();
const link = (id = uuid()) => ({ id, tokenHmac: id, by: null, recipientEnc: "v1.1.x.x" });
let seq = 0;

interface Made {
  center: CenterStore;
  money: MoneyStore;
  org(billing?: "balance" | "free"): Promise<string>;
  account(): Promise<string>;
  chapter(familyId: string): Promise<void>;
  /** Книга и ссылка стали старше на столько дней */
  age(bookId: string, days: number): Promise<void>;
  rights(familyId: string): Promise<number>;
  paid(bookId: string): Promise<{ paid: string; first_chapter_at: string | null }>;
  remove(familyId: string): Promise<void>;
  booksNamed(name: string): Promise<number>;
}

function memory(): Made {
  const families = new MemoryFamilyStore();
  const grants: (NewEntitlement & { off?: boolean })[] = [];
  const chapters = new Map<string, string>();
  const center = new MemoryCenterStore({
    families: () => families.families,
    create: () => families,
    ownerOf: () => null,
    setOwner: () => undefined,
    consents: () => ({ add: async () => undefined }) as never,
    grant: async (g) => void grants.push({ ...g }),
  });
  const money = new MemoryMoneyStore(center, {
    firstChapter: async (f) => chapters.get(f) ?? null,
    grant: async (f, sku = "book.standard") => void grants.push({ family_id: f, sku, source: "org", order_id: null }),
    has: async (f, sku) => grants.some((g) => g.family_id === f && g.sku === sku && !g.off),
    revoke: async (f) => grants.filter((g) => g.family_id === f).forEach((g) => (g.off = true)),
    linkOrg: async () => undefined,
    families: () => families,
  });
  return {
    center,
    money,
    async org(billing = "balance") {
      const id = `cmoney${String(++seq).padStart(8, "0")}`;
      center.addOrg({ id, name: `Центр ${id}`, billing });
      return id;
    },
    account: async () => uuid(),
    chapter: async (f) => void chapters.set(f, new Date().toISOString()),
    async age(id, days) {
      center.rows.get(id)!.created_at = daysAgo(days);
      for (const l of center.links.values()) if (l.org_book_id === id) l.started_at = daysAgo(days);
    },
    rights: async (f) => grants.filter((g) => g.family_id === f && !g.off).length,
    paid: async (id) => center.rows.get(id)!,
    remove: (f) => center.detachDeleted(f),
    booksNamed: async (name) => [...families.families.values()].filter((f) => f.name === name).length,
  };
}

function kysely(): Made {
  return {
    center: new SqlCenterStore(db),
    money: new SqlMoneyStore(db),
    async org(billing = "balance") {
      const id = `cmoney${String(++seq).padStart(8, "0")}`;
      await pg.query("insert into orgs (id, name, kind, country, status, billing) values ($1, $2, 'community', 'KZ', 'active', $3)", [id, `Центр ${id}`, billing]);
      return id;
    },
    account: () => testAccount(pg),
    async chapter(f) {
      const st = (await pg.query<{ id: string }>("select id from storytellers where family_id = $1", [f])).rows[0]!.id;
      await pg.query("insert into book_chapters (family_id, storyteller_id, block, lang, status, source_hash) values ($1, $2, 'roots', 'ru', 'ready', 'x')", [f, st]);
    },
    async age(id, days) {
      await pg.query("update org_books set created_at = $2 where id = $1", [id, daysAgo(days)]);
      await pg.query("update org_links set started_at = $2 where org_book_id = $1", [id, daysAgo(days)]);
    },
    rights: async (f) => (await pg.query("select 1 from entitlements where family_id = $1 and revoked_at is null", [f])).rows.length,
    paid: async (id) => (await pg.query<{ paid: string; first_chapter_at: string | null }>("select paid, first_chapter_at from org_books where id = $1", [id])).rows[0]!,
    remove: async (f) => void (await new SqlFamilyDeleteRows(db).deleteFamily(f, false)),
    booksNamed: async (name) => (await pg.query("select 1 from families where name = $1", [name])).rows.length,
  };
}

describe.each([
  ["память", memory],
  ["Kysely", kysely],
])("деньги центра: %s", (_, make) => {
  let m: Made;
  beforeEach(() => void (m = make()));
  afterEach(async () => expect(await m.money.mismatches()).toBe(0)); // сумма журнала = остатку после любого сценария

  const fill = async (n: number) => {
    const org = await m.org();
    expect(await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n, reason: "тест" }, team)).toBe(true);
    return org;
  };
  const rest = async (org: string) => {
    const row = (await m.money.balance(org)).find((r) => r.unit === "book");
    return [row?.available ?? 0, row?.held ?? 0, await m.money.spent(org)];
  };
  const start = async (org: string, linkId: string) => (await m.center.createBook(org, book({ origin: "gift", pay: "gift", linkId, ownerId: await m.account() }))).book;

  it("книга: отложена → первая глава → списана; второй проход ничего не меняет", async () => {
    const org = await fill(2);
    const { book: b } = await m.center.createBook(org, book());
    expect(b.paid).toBe("held");
    expect(await rest(org)).toEqual([1, 1, 0]);
    expect(await m.money.charge(100)).toMatchObject({ spent: 0 }); // главы ещё нет
    await m.chapter(b.family_id!);
    expect(await m.money.charge(100)).toMatchObject({ spent: 1, failed: 0 });
    expect(await m.money.charge(100)).toMatchObject({ spent: 0 });
    expect(await rest(org)).toEqual([1, 0, 1]);
    expect(await m.paid(b.id)).toMatchObject({ paid: "spent" });
    expect((await m.paid(b.id)).first_chapter_at).toBeTruthy();
    expect((await m.money.history(org, 10)).map((x) => x.kind)).toEqual(["spend", "hold", "grant"]);
  });

  it("одновременно 50 книг при остатке 7 — ровно 7, остальным отказ и ничего не создано", async () => {
    const org = await fill(7);
    const done = await Promise.allSettled(Array.from({ length: 50 }, () => m.center.createBook(org, book())));
    expect(done.filter((d) => d.status === "fulfilled")).toHaveLength(7);
    expect(done.filter((d) => d.status === "rejected" && (d.reason as { code?: string }).code === "balance_empty")).toHaveLength(43);
    expect(await rest(org)).toEqual([0, 7, 0]);
    expect(await m.center.books(org)).toHaveLength(7);
  });

  it("баланс пуст: новую книгу не начать, начатая дописывается и списывается", async () => {
    const org = await fill(1);
    const { book: b } = await m.center.createBook(org, book());
    await expect(m.center.createBook(org, book())).rejects.toMatchObject({ code: "balance_empty" });
    await m.chapter(b.family_id!);
    expect(await m.money.charge(100)).toMatchObject({ spent: 1 });
    expect(await rest(org)).toEqual([0, 0, 1]);
    expect(await m.rights(b.family_id!)).toBe(1);
  });

  it("повтор с тем же ключом книги не откладывает вторую", async () => {
    const org = await fill(3);
    const idem = uuid();
    await m.center.createBook(org, book({ idem }));
    expect((await m.center.createBook(org, book({ idem }))).repeated).toBe(true);
    expect(await rest(org)).toEqual([2, 1, 0]);
  });

  it("у центра без баланса книги не откладываются, подарок — тоже", async () => {
    const org = await m.org("free");
    const l = link();
    expect(await m.money.createGift(org, l, manager)).toBe("ok");
    const b = await start(org, l.id);
    expect(b.paid).toBe("none");
    await m.chapter(b.family_id!);
    await m.money.charge(100);
    expect(await m.money.history(org, 10)).toEqual([]);
    expect((await m.paid(b.id)).first_chapter_at).toBeTruthy();
    expect(await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 1, reason: "нельзя" }, team)).toBe(false);
  });

  it("подарок: книга отложена при создании ссылки, статусы идут до «списана»", async () => {
    const org = await fill(2);
    const l = link();
    expect(await m.money.createGift(org, l, manager)).toBe("ok");
    expect(await m.money.createGift(org, l, manager)).toBe("ok"); // второе нажатие
    expect(await rest(org)).toEqual([1, 1, 0]);
    expect((await m.money.linkByHash(l.tokenHmac))!).toMatchObject({ status: "created", orgStatus: "active" });
    await m.money.markOpened(l.id);
    expect((await m.money.links(org))[0]).toMatchObject({ status: "opened", bookNumber: null });
    const b = await start(org, l.id);
    expect(b).toMatchObject({ paid: "held", custody: "family" });
    expect(await rest(org)).toEqual([1, 1, 0]); // та же книга, а не вторая
    expect((await m.money.links(org))[0]).toMatchObject({ status: "started", bookNumber: b.number });
    await m.money.markOpened(l.id);
    expect((await m.money.links(org))[0]!.status).toBe("started");
    await m.chapter(b.family_id!);
    await m.money.charge(100);
    expect((await m.money.links(org))[0]!.status).toBe("spent");
    expect(await rest(org)).toEqual([1, 0, 1]);
    expect(await m.money.revokeGift(org, l.id, manager)).toBe("started");
  });

  it("одна ссылка — одна книга: из двух одновременных начать может один", async () => {
    const org = await fill(5);
    const l = link();
    await m.money.createGift(org, l, manager);
    const two = await Promise.allSettled([start(org, l.id), start(org, l.id)]);
    expect(two.map((x) => x.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect(two.find((x) => x.status === "rejected")).toMatchObject({ reason: { code: "link_used" } });
    expect(await m.center.books(org)).toHaveLength(1);
    expect(await rest(org)).toEqual([4, 1, 0]);
  });

  it("подарок не создать на пустом балансе и по чужому id", async () => {
    const org = await fill(1);
    const l = link();
    expect(await m.money.createGift(org, l, manager)).toBe("ok");
    expect(await m.money.createGift(org, link(), manager)).toBe("empty");
    expect(await m.money.links(org)).toHaveLength(1);
    expect(await m.money.createGift(await fill(1), l, manager)).toBe("closed");
  });

  it("отзыв против начала: что-то одно, и баланс сходится", async () => {
    const org = await fill(1);
    const l = link();
    await m.money.createGift(org, l, manager);
    const [revoked, begun] = await Promise.allSettled([m.money.revokeGift(org, l.id, manager), start(org, l.id)]);
    if (begun.status === "fulfilled") {
      expect(revoked).toMatchObject({ value: "started" });
      expect(await rest(org)).toEqual([0, 1, 0]);
    } else {
      expect(revoked).toMatchObject({ value: "ok" });
      expect(begun).toMatchObject({ reason: { code: "link_used" } });
      expect(await rest(org)).toEqual([1, 0, 0]);
    }
    const other = await fill(1);
    expect(await m.money.revokeGift(other, l.id, manager)).toBe("gone"); // чужой центр
  });

  it("неиспользованный подарок отозван — книга вернулась; второй отзыв ничего не меняет", async () => {
    const org = await fill(1);
    const l = link();
    await m.money.createGift(org, l, manager);
    expect(await m.money.revokeGift(org, l.id, manager)).toBe("ok");
    expect(await m.money.revokeGift(org, l.id, manager)).toBe("gone");
    expect(await rest(org)).toEqual([1, 0, 0]);
    await expect(start(org, l.id)).rejects.toMatchObject({ code: "link_used" });
  });

  it("начатый подарок без первой главы отзывается через 90 дней, право снято; с главой — нельзя", async () => {
    const org = await fill(2);
    const [x, y] = [link(), link()];
    await m.money.createGift(org, x, manager);
    await m.money.createGift(org, y, manager);
    const [bx, by] = [await start(org, x.id), await start(org, y.id)];
    await m.age(bx.id, 89);
    expect(await m.money.revokeGift(org, x.id, manager)).toBe("started");
    await m.age(bx.id, 91);
    await m.age(by.id, 91);
    await m.chapter(by.family_id!);
    expect(await m.money.revokeGift(org, x.id, manager)).toBe("ok");
    expect(await m.money.revokeGift(org, y.id, manager)).toBe("started");
    expect(await m.rights(bx.family_id!)).toBe(0);
    expect(await m.rights(by.family_id!)).toBe(1);
    expect(await rest(org)).toEqual([1, 1, 0]);
    await m.money.charge(100);
    expect(await rest(org)).toEqual([1, 0, 1]);
  });

  it("«Освободить книгу»: только старая и без главы; её продолжили — отложена заново и списана", async () => {
    const org = await fill(1);
    const { book: b } = await m.center.createBook(org, book());
    const old = daysAgo(30);
    expect(await m.money.waiting(org, old)).toEqual([]);
    expect(await m.money.releaseBook(org, b.id, old, manager)).toBe(false);
    await m.age(b.id, 31);
    expect((await m.money.waiting(org, old)).map((w) => w.number)).toEqual([b.number]);
    expect(await m.money.releaseBook(await fill(1), b.id, old, manager)).toBe(false); // чужой центр
    expect(await m.money.releaseBook(org, b.id, old, manager)).toBe(true);
    expect(await m.money.releaseBook(org, b.id, old, manager)).toBe(false);
    expect(await rest(org)).toEqual([1, 0, 0]);
    expect(await m.rights(b.family_id!)).toBe(0);

    // книгу успела занять другая: освобождённая ждёт пополнения
    await m.center.createBook(org, book());
    await m.chapter(b.family_id!);
    expect(await m.money.charge(100)).toMatchObject({ spent: 0, again: 0 });
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 1, reason: "тест" }, team);
    expect(await m.money.charge(100)).toMatchObject({ again: 1 });
    expect(await rest(org)).toEqual([0, 1, 1]);
    expect(await m.rights(b.family_id!)).toBe(1);
    expect(await m.money.charge(100)).toMatchObject({ again: 0, spent: 0 });
  });

  it("семья удалила книгу до первой главы — книга вернулась на баланс, подарок погас", async () => {
    const org = await fill(2);
    const l = link();
    await m.money.createGift(org, l, manager);
    const [kiosk, gift] = [(await m.center.createBook(org, book())).book, await start(org, l.id)];
    expect(await rest(org)).toEqual([0, 2, 0]);
    await m.remove(kiosk.family_id!);
    await m.remove(gift.family_id!);
    expect(await rest(org)).toEqual([2, 0, 0]);
    expect((await m.money.links(org))[0]!.status).toBe("revoked");
  });

  it("счёт: повтор формы — тот же счёт; «Оплачено» дважды — книги один раз; оплаченный не отменить", async () => {
    const org = await m.org();
    const lines = [
      { sku: "center.set", title: "Комплект", qty: 2, unitKzt: 32_900, totalKzt: 65_800 },
      { sku: "center.book.30", title: "Книга", qty: 30, unitKzt: 10_430, totalKzt: 312_900 },
    ];
    const idem = uuid();
    const inv = (await m.money.createInvoice(org, { lines, totalKzt: 378_700, demo: true, idem, by: null }, manager))!;
    expect(inv).toMatchObject({ status: "issued", demo: true, total_kzt: 378_700, lines });
    expect((await m.money.createInvoice(org, { lines, totalKzt: 378_700, demo: true, idem, by: null }, manager))!.id).toBe(inv.id);
    expect(await m.money.createInvoice(await m.org(), { lines, totalKzt: 1, demo: true, idem, by: null }, manager)).toBeNull();
    expect(await m.money.balance(org)).toEqual([]);

    const twice = await Promise.all([m.money.payInvoice(inv.id, null, team), m.money.payInvoice(inv.id, null, team)]);
    expect(twice.sort()).toEqual(["already", "ok"]);
    const units = Object.fromEntries((await m.money.balance(org)).map((r) => [r.unit, r.available]));
    expect(units).toEqual({ book: 32, print: 2, audio: 2 });
    expect(await m.money.cancelInvoice(org, inv.id, manager)).toBe(false);
    expect(await m.money.teamInvoice(inv.id)).toMatchObject({ status: "paid", orgName: `Центр ${org}` });
    expect(await m.money.payInvoice(uuid(), null, team)).toBe("gone");
  });

  it("А2: доплата за печать к книге — один счёт на книгу, даже если нажали два руководителя сразу; отменили — можно новый", async () => {
    const org = await fill(2);
    const [a, b] = [(await m.center.createBook(org, book())).book.id, (await m.center.createBook(org, book())).book.id];
    const add = (bookId: string) => m.money.createInvoice(org, { lines: [{ sku: "center.print.add", title: "Печать", qty: 1, unitKzt: 7, totalKzt: 7, bookId }], totalKzt: 7, demo: true, idem: uuid(), by: null }, manager);
    const two = await Promise.all([add(a), add(a)]);
    expect(two[0]!.id).toBe(two[1]!.id);
    expect((await add(b))!.id).not.toBe(two[0]!.id);
    expect(await m.money.invoices(org)).toHaveLength(2);
    expect(await m.money.cancelInvoice(org, two[0]!.id, manager)).toBe(true);
    const again = (await add(a))!;
    expect(again.id).not.toBe(two[0]!.id);
    expect((await Promise.all([m.money.payInvoice(again.id, null, team), m.money.payInvoice(again.id, null, team)])).sort()).toEqual(["already", "ok"]);
    expect((await add(a))!).toMatchObject({ id: again.id, status: "paid" }); // за одну книгу второй раз не доплачивают
    expect(Object.fromEntries((await m.money.balance(org)).map((r) => [r.unit, r.available + r.held]))).toEqual({ book: 2, print: 1 });
  });

  it("А2: журнал книги — свои движения, счета и ссылки; чужой центр не видит ничего", async () => {
    const [org, other] = [await m.org(), await m.org()];
    const lines = [{ sku: "center.book", title: "Книга", qty: 2, unitKzt: 5, totalKzt: 10 }];
    const inv = (await m.money.createInvoice(org, { lines, totalKzt: 10, demo: true, idem: uuid(), by: null }, manager))!;
    await m.money.payInvoice(inv.id, null, team);
    const l = link();
    await m.money.createGift(org, l, manager);
    const gift = await start(org, l.id);
    const got = await m.money.bookLedger(org, gift.id);
    expect(got.moves.map((x) => [x.kind, x.d_available, x.link_id])).toEqual([["purchase", 2, null], ["hold", -1, l.id]]);
    expect(got.links).toEqual([l.id]);
    expect(got.invoices).toEqual({ [inv.id]: lines });
    expect(await m.money.bookLedger(other, gift.id)).toEqual({ moves: [], links: [], invoices: {} });
  });

  it("неоплаченный счёт отменяет свой центр; отменённый не оплатить", async () => {
    const [org, other] = [await m.org(), await m.org()];
    const inv = (await m.money.createInvoice(org, { lines: [{ sku: "center.book", title: "Книга", qty: 1, unitKzt: 1, totalKzt: 1 }], totalKzt: 1, demo: true, idem: uuid(), by: null }, manager))!;
    expect(await m.money.cancelInvoice(other, inv.id, manager)).toBe(false);
    expect(await m.money.invoice(other, inv.id)).toBeNull();
    expect(await m.money.cancelInvoice(org, inv.id, manager)).toBe(true);
    expect(await m.money.payInvoice(inv.id, null, team)).toBe("cancelled");
    expect(await m.money.balance(org)).toEqual([]);
  });

  it("исправление команды: в минус не уходит, тот же ключ — один раз", async () => {
    const org = await fill(3);
    expect(await m.money.adjust(org, { id: uuid(), kind: "correct", unit: "book", n: -4, reason: "ошибка" }, team)).toBe(false);
    const id = uuid();
    for (let i = 0; i < 2; i++) expect(await m.money.adjust(org, { id, kind: "correct", unit: "book", n: -2, reason: "ошибка" }, team)).toBe(true);
    expect(await rest(org)).toEqual([1, 0, 0]);
  });

  it("мало книг: предупреждаем один раз, пока баланс не пополнят выше порога", async () => {
    const org = await fill(3);
    const mine = async () => (await m.money.lowBalances()).filter((x) => x.orgId === org);
    expect(await mine()).toEqual([{ orgId: org, available: 3 }]);
    expect(await mine()).toEqual([]);
    await m.center.createBook(org, book());
    expect(await mine()).toEqual([]);
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 5, reason: "тест" }, team);
    expect(await mine()).toEqual([]);
    for (let i = 0; i < 4; i++) await m.center.createBook(org, book());
    expect(await mine()).toEqual([{ orgId: org, available: 3 }]);
  });

  it("ссылка общины одна: новая выключает прежнюю; скидка обещана книге и после выключения; центр видит только число", async () => {
    const [org, other] = [await m.org(), await m.org()];
    const [x, y] = [link(), link()];
    expect(await m.money.newCommunity(org, x, manager)).toBe("ok");
    const started = await m.money.startCommunity(x.id, org, book().family);
    const f = started.family.id;
    expect(started.family).toMatchObject({ source: "family", access_token: expect.stringMatching(/^[0-9a-f]{64}$/) });
    expect(started.storyteller.family_id).toBe(f);
    expect(await m.money.communityOf(f)).toEqual({ orgId: org, name: `Центр ${org}` });
    expect(await m.money.newCommunity(org, y, manager)).toBe("ok");
    expect((await m.money.links(org)).map((l) => [l.id, l.status]).sort()).toEqual([[x.id, "revoked"], [y.id, "created"]].sort());
    expect(await m.money.communityOf(f)).toMatchObject({ orgId: org });
    expect(await m.money.communityBooks(org)).toBe(1);
    expect(await m.money.communityBooks(other)).toBe(0);
    expect(await m.money.closeCommunity(org, manager)).toBe(true);
    expect(await m.money.closeCommunity(org, manager)).toBe(false);
    expect(await m.money.communityOf(uuid())).toBeNull();
  });

  it("#1849: ссылка общины не записалась — книги тоже нет", async () => {
    const name = `Книга ${uuid()}`;
    await expect(m.money.startCommunity(uuid(), "!", { ...book().family, name })).rejects.toThrow();
    expect(await m.booksNamed(name)).toBe(0);
  });

  // ── Ц9: допы книги, которая у центра (§9) ──

  const units = async (n: number, unit: "audio" | "tale" | "lang" = "audio") => {
    const org = await m.org();
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 2, reason: "тест" }, team);
    if (n) await m.money.adjust(org, { id: uuid(), kind: "grant", unit, n, reason: "тест" }, team);
    return org;
  };
  const left = async (org: string, unit: string) => (await m.money.balance(org)).find((r) => r.unit === unit)?.available ?? 0;
  const audio = (familyId: string) => ({ familyId, unit: "audio" as const, sku: "extra.audiobook" });

  it("доп дважды одновременно — одна единица, повтор ничего не тратит", async () => {
    const org = await units(3);
    const f = (await m.center.createBook(org, book())).book.family_id!;
    const had = await m.rights(f);
    const two = await Promise.all([m.money.takeExtra(org, audio(f), manager), m.money.takeExtra(org, audio(f), manager)]);
    expect(two.sort()).toEqual(["ok", "repeated"]);
    expect(await m.money.takeExtra(org, audio(f), manager)).toBe("repeated");
    expect(await left(org, "audio")).toBe(2);
    expect(await m.rights(f)).toBe(had + 1);
    expect((await m.money.history(org, 10)).filter((x) => x.unit === "audio" && x.kind === "spend")).toHaveLength(1);
  });

  it("у каждого языка своя единица; другая книга платит отдельно", async () => {
    const org = await units(3, "lang");
    const [f, g] = [(await m.center.createBook(org, book())).book.family_id!, (await m.center.createBook(org, book())).book.family_id!];
    const lang = (familyId: string, l: string) => m.money.takeExtra(org, { familyId, unit: "lang", sku: `extra.lang.${l}`, lang: l }, manager);
    expect([await lang(f, "ko"), await lang(f, "ko"), await lang(f, "en"), await lang(g, "ko"), await lang(g, "en")]).toEqual(["ok", "repeated", "ok", "ok", "empty"]);
    expect(await left(org, "lang")).toBe(0);
  });

  it("единиц нет — отказ, права нет; чужой центр и бесплатный ничего не берут", async () => {
    const [org, other] = [await units(0), await units(5)];
    const f = (await m.center.createBook(org, book())).book.family_id!;
    const had = await m.rights(f);
    expect(await m.money.takeExtra(org, audio(f), manager)).toBe("empty");
    expect(await m.money.takeExtra(other, audio(f), manager)).toBe("closed");
    expect(await left(other, "audio")).toBe(5);
    const free = await m.org("free");
    const own = (await m.center.createBook(free, book())).book.family_id!;
    expect(await m.money.takeExtra(free, audio(own), manager)).toBe("empty");
    expect(await m.rights(f)).toBe(had);
  });

  it("подарочная книга уже у семьи: доп за счёт центра закрыт", async () => {
    const org = await units(2);
    const l = link();
    await m.money.createGift(org, l, manager);
    const b = await start(org, l.id);
    expect(await m.money.takeExtra(org, audio(b.family_id!), manager)).toBe("closed");
    expect(await left(org, "audio")).toBe(2);
  });

  it("прайс: общие цены; своя цена центра главнее", async () => {
    const org = await m.org();
    const all = await m.money.prices(org, "2026-12-24T00:00:00.000Z");
    expect(Object.fromEntries(all.map((p) => [p.sku, [p.amountKzt, p.minQty]]))).toEqual({
      "center.book": [11_920, 1],
      "center.book.30": [10_430, 30],
      "center.print": [27_900, 1],
      "center.set": [32_900, 1],
      "center.audio": [5_520, 1],
    });
    if (m.money instanceof MemoryMoneyStore) m.money.priceRows.push({ org_ref: org, sku: "center.book", amount_kzt: 9_000, min_qty: 1 });
    else await pg.query("insert into org_prices (org_ref, sku, amount_kzt, valid_from) values ($1, 'center.book', 9000, '2026-12-01')", [org]);
    expect((await m.money.prices(org, "2026-12-24T00:00:00.000Z")).find((p) => p.sku === "center.book")).toEqual({ sku: "center.book", amountKzt: 9_000, minQty: 1, own: true });
    expect((await m.money.prices(await m.org(), "2026-12-24T00:00:00.000Z")).find((p) => p.sku === "center.book")!.amountKzt).toBe(11_920);
  });
});

it("прайс центров не задел цену АКНЦ и в расчёт семьи не попадает", async () => {
  const pay = new SqlPaymentsStore(db);
  const at = new Date().toISOString();
  expect(await pay.orgPrices("akcc", at)).toEqual({ "book.print.standard": 27_900 });
  expect((await pay.prices(at)).filter((p) => p.sku.startsWith("center."))).toEqual([]);
});

describe("Kysely: чужие транзакции", () => {
  it("центр уходит: неиспользованные подарки вернулись, начатый остался, счёт отменён", async () => {
    const m = kysely();
    const org = await m.org();
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 3, reason: "тест" }, team);
    const [x, y] = [link(), link()];
    for (const l of [x, y]) await m.money.createGift(org, l, manager);
    await m.money.newCommunity(org, link(), manager);
    await m.center.createBook(org, book({ origin: "gift", pay: "gift", linkId: y.id, ownerId: await m.account() }));
    await m.money.createInvoice(org, { lines: [], totalKzt: 1, demo: true, idem: uuid(), by: null }, manager);
    expect(await withTx(db, (tx) => closeMoney(tx, org, manager))).toEqual({ gifts: 1, invoices: 1 });
    expect(await m.money.balance(org)).toMatchObject([{ available: 2, held: 1 }]);
    expect((await m.money.links(org)).filter((l) => l.status !== "revoked").map((l) => l.id)).toEqual([y.id]);
    expect((await m.money.invoices(org))[0]!.status).toBe("cancelled");
    expect(await m.money.mismatches()).toBe(0);
  });

  it("семья отвязала книгу до первой главы: право осталось у неё — книга списана", async () => {
    const m = kysely();
    const org = await m.org();
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 1, reason: "тест" }, team);
    const { book: b } = await m.center.createBook(org, book());
    await pg.query("update org_books set family_id = null, custody = 'detached' where id = $1", [b.id]);
    expect(await m.money.charge(100)).toMatchObject({ spent: 1 });
    expect(await m.money.charge(100)).toMatchObject({ spent: 0 });
    expect(await m.money.balance(org)).toMatchObject([{ available: 0, held: 0 }]);
  });

  it("книга удалена, когда глава уже была, а задание ещё не дошло, — списана, а не возвращена", async () => {
    const m = kysely();
    const org = await m.org();
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 1, reason: "тест" }, team);
    const { book: b } = await m.center.createBook(org, book());
    await m.chapter(b.family_id!);
    await m.remove(b.family_id!);
    expect(await m.money.balance(org)).toMatchObject([{ available: 0, held: 0 }]);
    expect(await m.paid(b.id)).toMatchObject({ paid: "spent" });
  });

  it("остаток разошёлся с журналом — сверка это видит", async () => {
    const m = kysely();
    const org = await m.org();
    await m.money.adjust(org, { id: uuid(), kind: "grant", unit: "book", n: 1, reason: "тест" }, team);
    await pg.query("update org_balance set available = 5 where org_id = $1", [org]);
    expect(await m.money.mismatches()).toBe(1);
    await pg.query("update org_balance set available = 1 where org_id = $1", [org]);
  });
});
