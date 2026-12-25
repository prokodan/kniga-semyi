// К1: переезд книги, у которой есть центр (docs/v3/CENTERS.md §3.9, #1819). Две базы PGlite («eu» — регион центра и глобальная часть, «kz1»),
// настоящая машина и очередь, как в move.test.ts; семьи, центр и почты вымышленные.
//   • книгу у центра (и в закрытом хранении) по одной не возят; книга с владельцем или отвязанная — едет;
//   • всё, что записано за центром (баланс, счета, планшеты, согласия, ссылки, передачи, печать, обращения, журнал), остаётся у него как было;
//   • пока лежит старая копия, центр уехавшую книгу не видит: у него «Книга № N»;
//   • откат возвращает книгу в список центра с тем же номером, отложенная книга не списывается сама.
import { randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock("@/lib/auth/server", () => ({ currentAccount: async () => null, accountsOn: () => false, authService: () => ({ ok: false }) }));

import type { Actor } from "@/lib/authz";
import { emailAad, encryptField } from "@/lib/auth/crypto";
import { SqlCenterBooksStore } from "@/lib/db/centers/books/sql";
import { SqlCareStore } from "@/lib/db/centers/care/sql";
import { SqlMoneyStore } from "@/lib/db/centers/money/sql";
import { SqlCenterStore } from "@/lib/db/centers/sql";
import { A, seedCenters } from "@/lib/db/centers/testing/world";
import { EnvKms, FamilyKeys } from "@/lib/db/keys";
import { SqlKeyStore } from "@/lib/db/keys/sql";
import { movedBook } from "@/lib/db/move/center";
import { SqlMoveStore } from "@/lib/db/move/store";
import { deleteFamilyRows } from "@/lib/db/sql/move";
import { SqlRegionIndex, setRegionIndexForTests } from "@/lib/db/region-index";
import { setRegionSqlForTests, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { getBytes } from "@/lib/db/storage/types";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { enqueueWith, JobRegistry, runTick } from "@/lib/jobs/queue";
import { familyMoveStatus, MOVE_JOB, moveJobDef, planFamilyMove, reasonText, requestFamilyMove, requestRollback, type MoveStep, type RegionSide, type StartDeps } from "./index";

const SYSTEM: Actor = { kind: "system", job: "test" };
const MANAGER = { kind: "manager" as const, ref: null };
const DAY = 24 * 3600_000;
const AUDIO = new Uint8Array(randomBytes(4_000));

let pgEu: PGlite;
let pgKz: PGlite;
let eu: Db;
let kz: Db;
const sides: Record<string, RegionSide> = {};
let T = Date.parse("2026-12-24T10:00:00Z");
let centersOn = true;
let hook: ((step: MoveStep) => void | Promise<void>) | null = null;
const saved = { ...process.env };

function side(db: Db, id: string): RegionSide {
  const store = new SqlKeyStore(db);
  const kms = new EnvKms(new Uint8Array(randomBytes(32)), `${id}-1`);
  const keys = new FamilyKeys(store, kms);
  const files = new EncryptedObjectStore(new MemoryObjectStore(), { keys, mediaSecret: "media-secret-0123456789abcdef-0123456789abcdef", active: true, ...(id === "eu" ? {} : { region: id }) });
  return { db, store: files, keys: { store, kms, keys }, accountKey: randomBytes(32) };
}

beforeAll(async () => {
  [pgEu, pgKz] = await Promise.all([migratedPglite(), migratedPglite()]);
  [eu, kz] = [pgliteDb(pgEu).db, pgliteDb(pgKz).db];
  [sides.eu, sides.kz1] = [side(eu, "eu"), side(kz, "kz1")];
  await seedCenters(pgEu);
  await pgEu.exec(`update orgs set billing = 'balance' where id = '${A}';
    insert into org_balance (org_id, unit, available) values ('${A}', 'book', 50);
    insert into org_balance_log (org_id, unit, kind, d_available, d_held, after_available, after_held, idem, actor) values ('${A}', 'book', 'grant', 50, 0, 50, 0, 'grant:test', 'team');`);
}, 120_000);

afterAll(async () => {
  await Promise.all([pgEu.close(), pgKz.close()]);
});

beforeEach(() => {
  process.env.TOKEN_PEPPER = "test-pepper-0123456789abcdef-0123456789";
  delete process.env.FLAGS_ON;
  setRegionSqlForTests("eu", eu);
  setRegionSqlForTests("kz1", kz);
  setRegionIndexForTests(null);
  centersOn = true;
});

afterEach(() => {
  hook = null;
  setRegionSqlForTests("eu", null);
  setRegionSqlForTests("kz1", null);
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
});

function deps(): StartDeps {
  const index = new SqlRegionIndex(eu);
  return {
    moves: new SqlMoveStore(eu),
    index: { family: (id) => index.family(id), putFamily: (id, r) => index.putFamily(id, r), move: (m) => index.move(m) },
    region: (id) => sides[id]!,
    now: () => T,
    crossBorder: async (_db, ids) => new Map(ids.map((id) => [id, "given" as const])),
    beforeStep: (step) => hook?.(step),
    enqueue: (spec) => enqueueWith(queue, registry, spec, T),
    routing: () => true,
    centers: () => centersOn,
    regionStatus: (id) => (id === "eu" || id === "kz1" ? "active" : null),
  };
}

const queue = memoryJobStore();
const registry = new JobRegistry([moveJobDef({ deps, timeoutMs: 50_000, enabled: () => true })]);

async function drive(until = T + DAY): Promise<void> {
  for (let i = 0; i < 400; i++) {
    await runTick({ store: queue, registry, origin: "https://site.test", budgetMs: 600_000, now: () => T, sleep: async (ms) => void (T += ms), schedule: false, waitMs: 0 });
    const next = await queue.nextAt([MOVE_JOB], T);
    if (next === null || next > until) return;
    if (next > T) T = next;
  }
  throw new Error("drive: очередь не кончилась");
}

const rows = async <R = Record<string, unknown>>(pg: PGlite, sql: string, params: unknown[] = []) => (await pg.query<R>(sql, params)).rows;
const status = async (F: string) => (await familyMoveStatus(deps(), F))!;

// ---------------------------------------------------------------- книга центра

interface Book {
  id: string;
  row: string;
  number: number;
  account: string;
}

async function account(): Promise<string> {
  const [id, h] = [randomUUID(), randomBytes(32).toString("hex")];
  await pgEu.query("insert into accounts (id, email_hmac, email_enc) values ($1, $2, $3)", [id, h, encryptField(sides.eu!.accountKey!, `${id}@example.test`, emailAad(h))]);
  return id;
}

/** Книга центра А, начатая с баланса (одна отложена). owner — книга уже у семьи. */
async function book(owner = true): Promise<Book> {
  const acc = await account();
  const made = await new SqlCenterStore(eu).createBook(A, {
    family: { name: "Семья П.", gift_date: null, contact: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1950, birth_place: null }, photo: null, region: "KZ" },
    origin: "kiosk",
    actor: MANAGER,
    show: { staff: true, screen: true },
    ...(owner ? { ownerId: acc } : {}),
  });
  const id = made.book.family_id!;
  await sides.eu!.store.put("audio", `${id}/a1.webm`, AUDIO, { contentType: "audio/webm" });
  return { id, row: made.book.id, number: made.book.number, account: acc };
}

/** По строке в каждой таблице центра — всё, что может быть связано с этой книгой. */
async function surround(b: Book): Promise<void> {
  const [tablet, vol, elder, link, inv, hand, ticket, kin] = Array.from({ length: 8 }, () => randomUUID());
  const h = () => randomBytes(32).toString("hex");
  await pgEu.exec(`
    insert into org_brand (org_id, greeting) values ('${A}', '{}') on conflict do nothing;
    insert into org_members (org_id, account_id, role) values ('${A}', '${b.account}', 'manager');
    insert into org_invites (org_id, email_hmac, email_enc, role, token_hmac, expires_at) values ('${A}', '${h()}', 'v1.1.x.x', 'staff', '${h()}', now() + interval '7 days');
    insert into kiosk_volunteers (id, name, org_id) values ('${vol}', 'Волонтёр', '${A}');
    update org_books set volunteer_id = '${vol}' where id = '${b.row}';
    update sessions set volunteer_id = '${vol}' where family_id = '${b.id}';
    insert into org_tablet_codes (org_id, code_hmac, name, expires_at) values ('${A}', '${h()}', 'Зал', now() + interval '10 minutes');
    insert into org_tablets (id, org_id, name, token_hash, family_id) values ('${tablet}', '${A}', 'Зал', '${h()}', '${b.id}');
    insert into org_days (org_id, tablet_id, volunteer_id, closes_at) values ('${A}', '${tablet}', '${vol}', now() + interval '8 hours');
    insert into org_access_requests (org_book_id, want_staff) values ('${b.row}', true);
    insert into org_handovers (id, org_id, kind, token_hmac, expires_at) values ('${hand}', '${A}', 'link', '${h()}', now() + interval '7 days');
    insert into org_handover_books (handover_id, org_book_id) values ('${hand}', '${b.row}');
    insert into org_elders (id, org_id, name_enc, status, org_book_id, delete_after) values ('${elder}', '${A}', 'v1.1.x.x', 'recorded', '${b.row}', '2099-01-01');
    insert into org_elders (org_id, name_enc, status, delete_after, parent_id, parent_person) values ('${A}', 'v1.1.x.x', 'waiting', '2099-01-01', '${b.row}', '${kin}');
    insert into org_links (id, org_id, kind, token_hmac) values ('${link}', '${A}', 'community', '${h()}') on conflict do nothing;
    insert into org_families (family_id, org_ref, link_id) select '${b.id}', '${A}', id from org_links where org_id = '${A}' and kind = 'community' limit 1;
    insert into org_invoices (id, org_id, lines, total_kzt, idem) values ('${inv}', '${A}', '[]', 100, 'inv-${inv}');
    insert into org_prints (org_id, org_book_id, copies, delivery_enc) values ('${A}', '${b.row}', 2, 'v1.1.x.x');
    insert into org_tickets (id, org_id, topic, org_book_id) values ('${ticket}', '${A}', 'book', '${b.row}');
    insert into org_ticket_messages (ticket_id, author, author_ref, body_enc) values ('${ticket}', 'center', 'x', 'v1.1.x.x');
  `);
}

const centerTables = async (pg: PGlite) =>
  (await rows<{ n: string }>(pg, "select table_name as n from information_schema.tables where table_schema = 'public' and (table_name like 'org\\_%' or table_name in ('orgs', 'kiosk_volunteers')) and table_name <> 'org_families' order by 1")).map((r) => r.n);

/** Каждая строка каждой таблицы центра — чтобы сравнить «до» и «после» целиком. */
async function centerSnapshot(pg: PGlite): Promise<Record<string, string[]>> {
  const out: Record<string, string[]> = {};
  for (const t of await centerTables(pg)) out[t] = (await rows<{ r: string }>(pg, `select to_jsonb(t)::text as r from public.${t} t order by 1`)).map((x) => x.r);
  return out;
}

async function moveToKz(F: string): Promise<void> {
  expect(await requestFamilyMove(deps(), F, "kz1", SYSTEM, "test")).toMatchObject({ ok: true });
  await drive();
  expect((await status(F)).state).toBe("old_readonly");
}

const held = async () => (await rows<{ available: number; held: number }>(pgEu, "select available, held from org_balance where org_id = $1 and unit = 'book'", [A]))[0]!;
const rowOf = async (id: string) => (await rows(pgEu, "select family_id, custody, paid, number from org_books where id = $1", [id]))[0]!;
const seenBy = async (F: string) => {
  const s = new SqlCenterStore(eu);
  return {
    ids: (await s.familyIds(A)).includes(F),
    books: (await s.books(A)).some((x) => x.family_id === F),
    book: (await s.book(A, F)) !== null,
    list: (await new SqlCenterBooksStore(eu).list(A)).some((x) => x.familyId === F),
  };
};
const goneNumbers = async () => (await new SqlCenterBooksStore(eu).gone(A)).map((g) => g.number);

describe("К1: книгу у центра по одной не возят (§3.9, #1819)", () => {
  it("книга у центра: отказывают и запрос, и план, и сама машина; в kz1 ничего не появилось", async () => {
    const b = await book(false);
    expect(await requestFamilyMove(deps(), b.id, "kz1", SYSTEM, "test")).toMatchObject({ ok: false, reason: "preflight:center" });
    expect((await planFamilyMove(deps(), b.id, "kz1")).verdict).toBe("preflight:center");
    expect(reasonText("preflight:center")).toMatch(/центр/);
    // запрос прошёл, пока владелец был, а к шагу preflight его уже нет — останавливает машина, запись семьи открыта
    await pgEu.query("insert into family_members (family_id, account_id, role) values ($1, $2, 'owner')", [b.id, b.account]);
    expect(await requestFamilyMove(deps(), b.id, "kz1", SYSTEM, "test")).toMatchObject({ ok: true });
    await pgEu.query("delete from family_members where family_id = $1", [b.id]);
    await drive();
    expect(await status(b.id)).toMatchObject({ state: "failed", reason: "preflight:center" });
    expect(await rows(pgKz, "select id from families where id = $1", [b.id])).toEqual([]);
    expect((await rows(pgEu, "select write_locked_at, moved_to from families where id = $1", [b.id]))[0]).toEqual({ write_locked_at: null, moved_to: null });
  }, 60_000);

  it("закрытое хранение и старая книга киоска без строки — тоже нет; отвязанная — едет; флаг центров выключен — как раньше", async () => {
    const closed = await book(false);
    await pgEu.query("update org_books set custody = 'closed', show_staff = false, show_screen = false where id = $1", [closed.row]);
    const legacy = randomUUID();
    await pgEu.query("insert into families (id, name, source) values ($1, 'Семья К.', 'kiosk')", [legacy]);
    const free = await book(false);
    await pgEu.query("update org_books set custody = 'detached', show_staff = false, show_screen = false where id = $1", [free.row]);
    expect((await planFamilyMove(deps(), closed.id, "kz1")).verdict).toBe("preflight:center");
    expect((await planFamilyMove(deps(), legacy, "kz1")).verdict).toBe("preflight:center");
    expect((await planFamilyMove(deps(), free.id, "kz1")).verdict).toBe("ok");
    centersOn = false;
    for (const id of [closed.id, legacy]) expect((await planFamilyMove(deps(), id, "kz1")).verdict).toBe("ok");
  }, 60_000);
});

describe("К1: книга семьи, начатая в центре, переезжает", () => {
  it("всё, что записано за центром, остаётся как было; в новом регионе от центра — только метка ссылки сообщества; аккаунт сотрудника цел", async () => {
    const b = await book();
    await surround(b);
    const [euBefore, kzBefore] = [await centerSnapshot(pgEu), await centerSnapshot(pgKz)];
    for (const t of Object.keys(euBefore)) expect(euBefore[t]!.length, `${t}: в проверке нет ни одной строки`).toBeGreaterThan(0);
    await moveToKz(b.id);
    expect(await centerSnapshot(pgEu)).toEqual(euBefore);
    expect(await centerSnapshot(pgKz)).toEqual(kzBefore);
    expect(await rows(pgKz, "select org_ref from org_families where family_id = $1", [b.id])).toHaveLength(1);
    // право на книгу, купленное центром, — у семьи и в новом регионе, ровно одно
    expect(await rows(pgKz, "select sku, source from entitlements where family_id = $1", [b.id])).toEqual([{ sku: "book.standard", source: "org" }]);

    T += 14 * DAY + 60_000;
    await drive(T + DAY);
    expect((await status(b.id)).state).toBe("destroyed");
    const after = await centerSnapshot(pgEu);
    for (const t of Object.keys(euBefore)) {
      if (t === "org_books" || t === "org_tablets") expect(after[t]!.map((r) => r.replaceAll(`"${b.id}"`, "null")).sort(), t).toEqual(euBefore[t]!.map((r) => r.replaceAll(`"${b.id}"`, "null")).sort());
      else expect(after[t], t).toEqual(euBefore[t]);
    }
    expect(await rowOf(b.row)).toMatchObject({ family_id: null, custody: "family", number: b.number });
    expect(await rows(pgEu, "select id from accounts where id = $1", [b.account])).toHaveLength(1);
    expect((await getBytes(sides.kz1!.store, "audio", `${b.id}/a1.webm`))!.bytes).toEqual(AUDIO);
  }, 60_000);

  it("пока старая копия лежит, центр уехавшую книгу не видит — у него «Книга № N»; соседняя книга на месте", async () => {
    const [b, stays] = [await book(), await book()];
    expect(await seenBy(b.id)).toEqual({ ids: true, books: true, book: true, list: true });
    await moveToKz(b.id);
    expect(await seenBy(b.id)).toEqual({ ids: false, books: false, book: false, list: false });
    expect(await seenBy(stays.id)).toEqual({ ids: true, books: true, book: true, list: true });
    expect(await goneNumbers()).toContain(b.number);
    expect(await goneNumbers()).not.toContain(stays.number);
    // просить у семьи доступ через старую копию нельзя: семьи здесь уже нет
    await pgEu.query("update org_books set show_staff = false, show_screen = false where id in ($1, $2)", [b.row, stays.row]);
    const books = new SqlCenterBooksStore(eu);
    expect(await books.ask(A, b.id, { staff: true, screen: false }, null, MANAGER)).toBeNull();
    expect(await books.ask(A, stays.id, { staff: true, screen: false }, null, MANAGER)).toMatchObject({ r: "ok" });
    const marks = (await new SqlCareStore(eu).bookMarks(A)).filter((m) => m.gone);
    expect(marks.length).toBe((await goneNumbers()).length);
  }, 60_000);

  it("вторая книга из древа уехала: человек по-прежнему «с книгой», но открыть её центр уже не может", async () => {
    const [parent, child] = [await book(), await book()];
    const person = randomUUID();
    await pgEu.query("update org_books set parent_id = $1, parent_person = $2 where id = $3", [parent.row, person, child.row]);
    const books = new SqlCenterBooksStore(eu);
    expect((await books.secondPeople(A, parent.id)).get(person)).toMatchObject({ familyId: child.id, number: child.number });
    await moveToKz(child.id);
    expect((await books.secondPeople(A, parent.id)).get(person)).toEqual({ waiting: null, bookId: child.row, familyId: null, number: child.number });
  }, 60_000);

  it("отложенная книга: пока старая копия лежит — не списана; старая копия уничтожена — списана один раз, как при отвязке", async () => {
    const b = await book();
    const money = new SqlMoneyStore(eu);
    await money.charge(100); // чужие хвосты — до снимка
    const before = await held();
    await moveToKz(b.id);
    await money.charge(100);
    expect(await held()).toEqual(before);
    T += 14 * DAY + 60_000;
    await drive(T + DAY);
    await money.charge(100);
    await money.charge(100);
    expect((await rowOf(b.row)).paid).toBe("spent");
    expect((await held()).held).toBeLessThan(before.held);
    expect((await held()).available).toBe(before.available);
    expect(await rows(pgEu, "select kind from org_balance_log where org_book_id = $1 order by id", [b.row])).toEqual([{ kind: "hold" }, { kind: "spend" }]);
    expect(await money.mismatches()).toBe(0);
  }, 60_000);
});

describe("#1879: хвосты книг, у которых есть центр", () => {
  /** Старая книга киоска АКНЦ: пометка есть, строки центра нет; владелец — семья. */
  async function legacy(consent: boolean): Promise<string> {
    const [id, acc] = [randomUUID(), await account()];
    await pgEu.query("insert into families (id, name, source, archive_consent) values ($1, 'Семья К.', 'kiosk', $2)", [id, consent]);
    await pgEu.query("insert into family_members (family_id, account_id, role) values ($1, $2, 'owner')", [id, acc]);
    return id;
  }
  const mark = async (pg: PGlite, id: string) => (await rows(pg, "select source, archive_consent from families where id = $1", [id]))[0];

  it("старая книга АКНЦ: в новом регионе — обычная книга семьи, строка там не заводится; у центра остаётся номер", async () => {
    const F = await legacy(true);
    await moveToKz(F);
    expect(await mark(pgKz, F)).toEqual({ source: "family", archive_consent: false });
    expect(await movedBook(kz, F)).toMatchObject({ center: null });
    expect(await new SqlCenterStore(kz).ensureRow(F)).toBeNull();
    expect(await rows(pgKz, "select id from org_books")).toEqual([]);
    expect(await rows(pgEu, "select org_id, custody, paid from org_books where family_id = $1", [F])).toEqual([{ org_id: "aknc", custody: "family", paid: "legacy" }]);
  }, 60_000);

  it("откат: пометка киоска и согласие на показ возвращаются как были, номер прежний", async () => {
    for (const consent of [true, false]) {
      const F = await legacy(consent);
      await moveToKz(F);
      expect(await requestRollback(deps(), F, SYSTEM, "test")).toMatchObject({ ok: true });
      await drive();
      expect((await status(F)).state).toBe("rolled_back");
      expect(await mark(pgEu, F)).toEqual({ source: "kiosk", archive_consent: consent });
      expect(await rows(pgEu, "select show_staff, show_screen from org_books where family_id = $1", [F])).toEqual([{ show_staff: consent, show_screen: consent }]);
    }
  }, 60_000);

  it("семья вернулась позже 14 дней — в список центра книга не попадает, как после отвязки", async () => {
    const F = await legacy(true);
    await moveToKz(F);
    T += 14 * DAY + 60_000;
    await drive(T + DAY);
    expect((await status(F)).state).toBe("destroyed");
    T += 31 * DAY; // чаще раза в 30 дней книга не ездит
    expect(await requestFamilyMove(deps(), F, "eu", SYSTEM, "test")).toMatchObject({ ok: true });
    await drive();
    expect(await mark(pgEu, F)).toEqual({ source: "family", archive_consent: false });
    expect(await movedBook(eu, F)).toMatchObject({ center: null });
  }, 60_000);

  it("книгу удалили в новом регионе до первой главы — отложенная книга возвращается на баланс один раз; глава была — списана", async () => {
    const money = new SqlMoneyStore(eu);
    await money.charge(100);
    const start = await held();
    const [empty, written] = [await book(), await book()];
    const [st] = await rows<{ id: string }>(pgEu, "select id from storytellers where family_id = $1", [written.id]);
    await pgEu.query("insert into book_chapters (family_id, storyteller_id, block, lang, status, source_hash) values ($1, $2, 'roots', 'ru', 'ready', 'x')", [written.id, st!.id]);
    for (const b of [empty, written]) {
      await moveToKz(b.id);
      await deleteFamilyRows(kz, b.id);
    }
    T += 14 * DAY + 60_000;
    await drive(T + DAY);
    await money.charge(100);
    await money.charge(100);
    expect(await rowOf(empty.row)).toMatchObject({ family_id: null, custody: "detached", paid: "none", number: empty.number });
    expect((await rowOf(written.row)).paid).toBe("spent");
    expect(await held()).toEqual({ available: start.available - 1, held: start.held });
    expect(await money.mismatches()).toBe(0);
  }, 60_000);

  it("скидка общины едет с книгой: в регионе без строк центра она действует, название центра там неизвестно (#1848)", async () => {
    const b = await book();
    const link = randomUUID();
    await pgEu.query("insert into org_links (id, org_id, kind, token_hmac) values ($1, 'aknc', 'community', $2)", [link, randomBytes(32).toString("hex")]);
    await pgEu.query("insert into org_families (family_id, org_ref, link_id) values ($1, 'akcc', $2)", [b.id, link]);
    expect(await new SqlMoneyStore(eu).communityOf(b.id)).toMatchObject({ orgId: "aknc", name: expect.any(String) });
    await moveToKz(b.id);
    expect(await new SqlMoneyStore(kz).communityOf(b.id)).toEqual({ orgId: "aknc", name: null });
    // приглашение центра без ссылки общины скидки не обещало — её нет и там
    await pgKz.query("update org_families set link_id = null where family_id = $1", [b.id]);
    expect(await new SqlMoneyStore(kz).communityOf(b.id)).toBeNull();
  }, 60_000);
});

describe("К1: повтор и обрыв переезда книги из центра", () => {
  const STEPS: MoveStep[] = ["preflight", "drain", "clean_target", "keys", "rows", "files", "verify_rows", "verify_files", "switch", "mark_old"];
  it.each(STEPS)("обрыв на шаге %s и повтор: у центра всё как было, у семьи одна живая книга в kz1", async (step) => {
    const b = await book();
    const before = await centerSnapshot(pgEu);
    const kzBefore = await centerSnapshot(pgKz);
    let broken = 0;
    hook = async (s) => {
      if (s === step && broken < 2) {
        broken++;
        throw new Error("обрыв");
      }
    };
    await moveToKz(b.id);
    expect(broken).toBe(2);
    expect(await centerSnapshot(pgEu)).toEqual(before);
    expect(await centerSnapshot(pgKz)).toEqual(kzBefore);
    expect(await rows(pgKz, "select moved_to, write_locked_at, data_region from families where id = $1", [b.id])).toEqual([{ moved_to: null, write_locked_at: null, data_region: "kz1" }]);
    expect(await rows(pgKz, "select role from family_members where family_id = $1", [b.id])).toEqual([{ role: "owner" }]);
    expect(await rows(pgKz, "select sku, source from entitlements where family_id = $1", [b.id])).toEqual([{ sku: "book.standard", source: "org" }]);
    expect(await rows(pgEu, "select moved_to from families where id = $1", [b.id])).toEqual([{ moved_to: "kz1" }]);
    expect((await getBytes(sides.kz1!.store, "audio", `${b.id}/a1.webm`))!.bytes).toEqual(AUDIO);
    expect(await seenBy(b.id)).toEqual({ ids: false, books: false, book: false, list: false });
  }, 60_000);

  it("второй запрос на ту же книгу: пока едет — тот же переезд, и после переезда — он же; ничего не задвоено", async () => {
    const b = await book();
    expect(await requestFamilyMove(deps(), b.id, "kz1", SYSTEM, "test")).toMatchObject({ ok: true });
    expect(await requestFamilyMove(deps(), b.id, "kz1", SYSTEM, "test")).toMatchObject({ ok: true, created: false });
    await drive();
    expect((await status(b.id)).state).toBe("old_readonly");
    const before = await centerSnapshot(pgEu);
    expect(await requestFamilyMove(deps(), b.id, "kz1", SYSTEM, "test")).toMatchObject({ ok: true, created: false });
    await drive();
    expect(await centerSnapshot(pgEu)).toEqual(before);
    expect(await rows(pgEu, "select count(*)::int as n from family_moves where family_id = $1", [b.id])).toEqual([{ n: 1 }]);
  }, 60_000);

  it("переехала, откатили, поехала снова: центр видит её ровно тогда, когда она здесь", async () => {
    const b = await book();
    const here = { ids: true, books: true, book: true, list: true };
    const away = { ids: false, books: false, book: false, list: false };
    await moveToKz(b.id);
    expect(await seenBy(b.id)).toEqual(away);
    expect(await requestRollback(deps(), b.id, SYSTEM, "test")).toMatchObject({ ok: true });
    await drive();
    expect(await seenBy(b.id)).toEqual(here);
    await moveToKz(b.id);
    expect(await seenBy(b.id)).toEqual(away);
    expect(await goneNumbers()).toContain(b.number);
  }, 60_000);
});

describe("К1: откат переезда книги из центра", () => {
  it("книга снова у центра с тем же номером, планшет помнит её, строки центра не изменились, отложенная книга не списана", async () => {
    const b = await book();
    const money = new SqlMoneyStore(eu);
    await money.charge(100); // чужие хвосты — до снимка
    await pgEu.query("insert into org_tablets (org_id, name, token_hash, family_id) values ($1, 'Зал', $2, $3)", [A, randomBytes(32).toString("hex"), b.id]);
    const before = await centerSnapshot(pgEu);
    await moveToKz(b.id);
    await pgKz.query("update families set name = 'Новое имя' where id = $1", [b.id]); // записано уже после переезда
    // списание идёт каждые 5 минут — и посреди отката тоже
    hook = async () => void (await money.charge(100));
    expect(await requestRollback(deps(), b.id, SYSTEM, "test")).toMatchObject({ ok: true });
    await drive();
    hook = null;
    expect(await status(b.id)).toMatchObject({ state: "rolled_back", step: "done", rollback: true });
    expect(await centerSnapshot(pgEu)).toEqual(before);
    expect(await seenBy(b.id)).toEqual({ ids: true, books: true, book: true, list: true });
    expect((await rows(pgEu, "select name, moved_to, write_locked_at from families where id = $1", [b.id]))[0]).toEqual({ name: "Новое имя", moved_to: null, write_locked_at: null });
    expect((await getBytes(sides.eu!.store, "audio", `${b.id}/a1.webm`))!.bytes).toEqual(AUDIO);
    expect(await rows(pgKz, "select id from families where id = $1", [b.id])).toEqual([]);
  }, 60_000);

  const STEPS: MoveStep[] = ["lock", "drain", "clean_target", "keys", "rows", "files", "verify_rows", "verify_files", "switch"];
  it.each(STEPS)("обрыв отката на шаге %s и повтор — связь с центром цела, ничего не задвоено", async (step) => {
    const b = await book();
    await moveToKz(b.id);
    const before = await centerSnapshot(pgEu);
    let broken = 0;
    hook = async (s) => {
      if (s === step && broken < 2) {
        broken++;
        throw new Error("обрыв");
      }
    };
    expect(await requestRollback(deps(), b.id, SYSTEM, "test")).toMatchObject({ ok: true });
    await drive();
    expect(broken).toBe(2);
    expect(await status(b.id)).toMatchObject({ state: "rolled_back", step: "done", rollback: true });
    expect(await centerSnapshot(pgEu)).toEqual(before);
    expect(await seenBy(b.id)).toEqual({ ids: true, books: true, book: true, list: true });
  }, 60_000);
});
