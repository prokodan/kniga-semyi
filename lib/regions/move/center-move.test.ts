// #1819 (docs/v3/CENTERS.md §3.9): центр переезжает целиком. Две базы PGlite («eu» — откуда, «kz1» — куда), настоящая машина семей и очередь;
// шифртексты настоящие; центры, люди и книги вымышленные. Готово, когда: журнал баланса сходится с остатком, старые планшеты и ссылки работают.
import { randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (n: string) => (jar.has(n) ? { value: jar.get(n)! } : undefined), set: (n: string, v: string) => void jar.set(n, v), delete: (n: string) => void jar.delete(n) }),
  headers: async () => new Headers(),
}));
vi.mock("@/lib/auth/server", () => ({ currentAccount: async () => null, accountsOn: () => false, authService: () => ({ ok: false }) }));
vi.mock("@/lib/show/server", () => ({ showNow: async () => ({ centers: true, aknc: true, rod: false, rodDiscount: false, accounts: [] }), readShow: async () => ({ record: { aknc: true } }) }));

import { GET as adopt } from "@/app/kiosk/moved/route";
import { decryptField, emailAad, encryptField } from "@/lib/auth/crypto";
import { TABLET_COOKIE } from "@/lib/centers/cookies";
import { AKNC } from "@/lib/centers/ids";
import { movedLinkUrl, movedTabletUrl } from "@/lib/centers/moved";
import { centerOpen } from "@/lib/centers/shown";
import { SqlDeskStore } from "@/lib/db/centers/desk/sql";
import { SqlMoneyStore } from "@/lib/db/centers/money/sql";
import { SqlCenterStore } from "@/lib/db/centers/sql";
import { A, B, seedCenters } from "@/lib/db/centers/testing/world";
import { EnvKms, FamilyKeys } from "@/lib/db/keys";
import { SqlKeyStore } from "@/lib/db/keys/sql";
import { CENTER_TABLES } from "@/lib/db/move/center-tables";
import { SqlMoveStore } from "@/lib/db/move/store";
import { SqlRegionIndex, setRegionIndexForTests } from "@/lib/db/region-index";
import { runInRegion } from "@/lib/db/region-scope";
import { setRegionSqlForTests, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { hashToken } from "@/lib/db/token-core";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { enqueueWith, JobRegistry, runTick } from "@/lib/jobs/queue";
import { planCenterMove, runCenterMove, startCenterMove, undoCenterMove, type CenterMoveDeps } from "./center-move";
import { familyMoveStatus, MOVE_JOB, moveJobDef, requestRollback, type MoveStep, type RegionSide } from "./index";

const DAY = 24 * 3600_000;
const PEPPER = "test-pepper-0123456789abcdef-0123456789";
const MANAGER = { kind: "manager" as const, ref: null };
const GO = { org: A, from: "eu", to: "kz1" };

let [pgEu, pgKz]: PGlite[] = [];
let [eu, kz]: Db[] = [];
let sides: Record<string, RegionSide> = {};
let T = Date.now();
let hook: ((step: MoveStep) => void | Promise<void>) | null = null;
let logins: [readonly string[], string][] = [];
let queue = memoryJobStore();
let old = false;
const saved = { ...process.env };

function side(db: Db, id: string): RegionSide {
  const store = new SqlKeyStore(db);
  const kms = new EnvKms(new Uint8Array(randomBytes(32)), `${id}-1`);
  const keys = new FamilyKeys(store, kms);
  const files = new EncryptedObjectStore(new MemoryObjectStore(), { keys, mediaSecret: "media-secret-0123456789abcdef-0123456789abcdef", active: true, ...(id === "eu" ? {} : { region: id }) });
  return { db, store: files, keys: { store, kms, keys }, accountKey: randomBytes(32) };
}

/** Каждому описанию — свои две базы: центр переезжает один раз. */
const world = () => {
  beforeAll(async () => {
    [pgEu, pgKz] = await Promise.all([migratedPglite(), migratedPglite()]);
    [eu, kz] = [pgliteDb(pgEu!).db, pgliteDb(pgKz!).db];
    sides = { eu: side(eu, "eu"), kz1: side(kz, "kz1") };
    queue = memoryJobStore();
    await seedCenters(pgEu!);
    await pgEu!.exec(`update orgs set billing = 'balance' where id in ('${A}', '${B}');
      insert into org_balance (org_id, unit, available) values ('${A}', 'book', 50), ('${B}', 'book', 7);
      insert into org_balance_log (org_id, unit, kind, d_available, d_held, after_available, after_held, idem, actor) values
        ('${A}', 'book', 'grant', 50, 0, 50, 0, 'grant:a', 'team'), ('${B}', 'book', 'grant', 7, 0, 7, 0, 'grant:b', 'team');`);
  }, 120_000);
  afterAll(() => Promise.all([pgEu!.close(), pgKz!.close()]).then(() => undefined));
};

beforeEach(() => {
  Object.assign(process.env, { TOKEN_PEPPER: PEPPER, FLAGS_ON: "centers_v1,regions_v1", REGIONS_SECRET: "r".repeat(48), REGION_HOSTS: "eu=https://eu.test,kz1=https://kz.test" });
  jar.clear();
  logins = [];
  old = false;
});
beforeEach(() => {
  setRegionSqlForTests("eu", eu!);
  setRegionSqlForTests("kz1", kz!);
  setRegionIndexForTests(null);
});
afterEach(() => {
  hook = null;
  setRegionSqlForTests("eu", null);
  setRegionSqlForTests("kz1", null);
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
});

/** #1715: книги без второго согласия. */
const noConsent = new Set<string>();

function deps(): CenterMoveDeps {
  const index = new SqlRegionIndex(eu!);
  return {
    moves: new SqlMoveStore(eu!),
    index: { family: (id) => index.family(id), putFamily: (id, r) => index.putFamily(id, r), move: (m) => index.move(m) },
    region: (id) => sides[id]!,
    now: () => T,
    crossBorder: async (_db, ids) => new Map(ids.map((id) => [id, noConsent.has(id) ? ("none" as const) : ("given" as const)])),
    beforeStep: (step) => hook?.(step),
    enqueue: (spec) => enqueueWith(queue, registry, spec, T),
    routing: () => true,
    centers: () => true,
    regionStatus: (id) => (id === "eu" || id === "kz1" ? "active" : null),
    moveLogins: async (h, r) => void logins.push([h, r]),
    oldCabinet: async () => old,
    settleMs: 0,
  };
}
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
const enc = (id: string, aad: string, text: string) => encryptField(sides[id]!.accountKey!, text, aad);
const h64 = () => randomBytes(32).toString("hex");

async function account(where = "eu", first = "8"): Promise<{ id: string; hmac: string }> {
  const [id, hmac] = [randomUUID().replace(/^./, first), h64()];
  await (where === "eu" ? pgEu! : pgKz!).query("insert into accounts (id, email_hmac, email_enc) values ($1, $2, $3)", [id, hmac, enc(where, emailAad(hmac), `${id}@example.test`)]);
  return { id, hmac };
}

async function book(org = A, ownerId?: string) {
  const made = await new SqlCenterStore(eu!).createBook(org, {
    family: { name: "Семья П.", gift_date: null, contact: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1950, birth_place: null }, photo: null, region: "KZ" },
    origin: "kiosk",
    actor: MANAGER,
    show: { staff: true, screen: true },
    ...(ownerId ? { ownerId } : {}),
  });
  const id = made.book.family_id!;
  await sides.eu!.store.put("audio", `${id}/a1.webm`, new Uint8Array([1, 2, 3]), { contentType: "audio/webm" });
  return { id, row: made.book.id, number: made.book.number };
}

/** По строке в каждой таблице центра, шифртексты — настоящие. */
async function surround(b: { id: string; row: string }, manager: string) {
  const [tablet, vol, elder, link, inv, hand, ticket, msg, print, invite] = Array.from({ length: 10 }, () => randomUUID()) as string[];
  const [secret, take, community, join, inviteMail] = Array.from({ length: 5 }, h64) as string[];
  const k = (t: string) => hashToken(t, PEPPER);
  await pgEu!.exec(`
    update orgs set contact_enc = '${enc("eu", `org:orgs:${A}:contact`, "контакт")}', created_by = '${manager}' where id = '${A}';
    insert into org_brand (org_id, greeting, logo_path) values ('${A}', '{}', 'centers/${A}/logo.png');
    insert into org_members (org_id, account_id, role) values ('${A}', '${manager}', 'manager');
    insert into org_invites (id, org_id, email_hmac, email_enc, role, token_hmac, expires_at) values ('${invite}', '${A}', '${inviteMail}', '${enc("eu", emailAad(inviteMail!), "new@example.test")}', 'staff', '${k(join!)}', now() + interval '7 days');
    insert into kiosk_volunteers (id, name, org_id) values ('${vol}', 'Волонтёр', '${A}');
    update org_books set volunteer_id = '${vol}' where id = '${b.row}';
    insert into sessions (family_id, storyteller_id, mode, volunteer_id) select '${b.id}', id, 'kiosk', '${vol}' from storytellers where family_id = '${b.id}';
    insert into org_tablet_codes (org_id, code_hmac, name, expires_at) values ('${A}', '${h64()}', 'Зал', now() + interval '10 minutes');
    insert into org_tablets (id, org_id, name, token_hash, family_id) values ('${tablet}', '${A}', 'Зал', '${k(secret!)}', '${b.id}');
    insert into org_days (org_id, tablet_id, volunteer_id, closes_at, closed_at, closed_by) values ('${A}', '${tablet}', '${vol}', now(), now(), 'night');
    insert into org_access_requests (org_book_id, want_staff) values ('${b.row}', true);
    insert into org_handovers (id, org_id, kind, token_hmac, expires_at) values ('${hand}', '${A}', 'link', '${k(take!)}', now() + interval '7 days');
    insert into org_handover_books (handover_id, org_book_id) values ('${hand}', '${b.row}');
    insert into org_elders (id, org_id, name_enc, status, org_book_id, delete_after) values ('${elder}', '${A}', '${enc("eu", `org:org_elders:${elder}:name`, "Старейшина")}', 'recorded', '${b.row}', '2099-01-01');
    insert into org_links (id, org_id, kind, token_hmac) values ('${link}', '${A}', 'community', '${k(community!)}');
    insert into org_invoices (id, org_id, lines, total_kzt, idem) values ('${inv}', '${A}', '[]', 100, 'inv-${inv}');
    insert into org_prints (id, org_id, org_book_id, copies, delivery_enc) values ('${print}', '${A}', '${b.row}', 2, '${enc("eu", `org:org_prints:${print}:delivery`, "адрес")}');
    insert into org_tickets (id, org_id, topic, org_book_id) values ('${ticket}', '${A}', 'book', '${b.row}');
    insert into org_ticket_messages (id, ticket_id, author, author_ref, body_enc) values ('${msg}', '${ticket}', 'center', 'x', '${enc("eu", `org:org_ticket_messages:${msg}:body`, "вопрос")}');
  `);
  await sides.eu!.store.put("photos", `centers/${A}/logo.png`, new Uint8Array([9]), { contentType: "image/png" });
  return { tablet: tablet!, secret: secret!, take: take!, community: community!, join: join!, elder: elder!, invite: invite!, inviteMail: inviteMail!, vol: vol! };
}

const snapshot = async (pg: PGlite, org: string) => {
  const out: Record<string, string[]> = {};
  for (const t of CENTER_TABLES) {
    const where = t.select.kind === "org" ? `t.${t.select.column} = $1` : `t.${t.select.column} in (select id from ${t.select.parent} where org_id = $1)`;
    out[t.name] = (await rows<{ r: string }>(pg, `select to_jsonb(t)::text as r from ${t.name} t where ${where} order by 1`, [org])).map((x) => x.r);
  }
  return out;
};
const place = async (pg: PGlite, org = A) => (await rows(pg, "select status, closed_at, data_region from orgs where id = $1", [org]))[0];
const balance = async (pg: PGlite, org = A) => (await rows<{ available: number; held: number }>(pg, "select available, held from org_balance where org_id = $1", [org]))[0];

/** До конца: шаги, между ними — очередь переезда книг. */
async function toEnd(step = runCenterMove) {
  for (let i = 0; i < 12; i++) {
    const a = await step(deps(), GO);
    if (!a.ok || !a.again) return a;
    await drive();
  }
  throw new Error("переезд центра не кончился");
}

describe("переезд центра: всё его хозяйство — в новом регионе", () => {
  world();

  it("план ничего не меняет; отказы — кодом; после переезда всё на месте, старые планшет и ссылки работают", async () => {
    const [boss, kept, twin] = [await account(), await account(), await account("kz1", "f")];
    // второй сотрудник: в новом регионе у него уже есть аккаунт с той же почтой; здесь он по порядку первый, там — последний
    await pgEu!.query("insert into accounts (id, email_hmac, email_enc) values ($1, $2, $3)", [kept.id.replace(/^./, "0"), twin.hmac, enc("eu", emailAad(twin.hmac), "twin@example.test")]);
    const second = kept.id.replace(/^./, "0");
    const [b, other] = [await book(), await book(B)];
    const owner = await account();
    const own = await book(A, owner.id); // книга уже у семьи: семья остаётся в старом регионе
    const s = await surround(b, boss.id);
    await pgEu!.query("insert into org_members (org_id, account_id, role) values ($1, $2, 'staff')", [A, second]);
    // номера счёта и обращения в новом регионе заняты другим центром
    const nums = await rows<{ i: number; t: number }>(pgEu!, "select (select number from org_invoices where org_id = $1) as i, (select number from org_tickets where org_id = $1) as t", [A]);
    await pgKz!.query("insert into orgs (id, name, kind, country, status, billing) values ('kzcenter000001', 'Центр К', 'community', 'KZ', 'active', 'free')");
    await pgKz!.query("insert into org_invoices (org_id, lines, total_kzt, idem, number) overriding system value values ('kzcenter000001', '[]', 1, 'inv-kz-000001', $1)", [nums[0]!.i]);

    const [before, foreign, kzOther] = [await snapshot(pgEu!, A), await snapshot(pgEu!, B), await snapshot(pgKz!, "kzcenter000001")];
    for (const t of CENTER_TABLES) expect(before[t.name]!.length, `${t.name}: в проверке нет строки`).toBeGreaterThan(0);

    // план и отказы
    expect(await planCenterMove(deps(), GO)).toMatchObject({ ok: true, state: "here", books: { left: 1 } });
    expect(await runCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:not_started" });
    expect(await undoCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:not_started" });
    expect(await planCenterMove(deps(), { ...GO, org: "nocenter00001" })).toMatchObject({ ok: false, reason: "center:not_found" });
    old = true;
    expect(await startCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:old_cabinet" });
    old = false;
    await pgEu!.query("update org_days set closed_at = null, closed_by = null where org_id = $1", [A]);
    expect(await startCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:open_day" });
    await pgEu!.query("update org_days set closed_at = closes_at, closed_by = 'night' where org_id = $1", [A]);
    await pgEu!.query("update org_balance set available = available + 1 where org_id = $1", [A]);
    expect(await startCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:balance" });
    await pgEu!.query("update org_balance set available = available - 1 where org_id = $1", [A]);
    // #1715: одна книга без второго согласия — центр не закрываем, число таких книг видно в плане
    noConsent.add(b.id);
    expect(await planCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:consent", books: { left: 1, refused: { "preflight:consent": 1 } } });
    expect(await startCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:consent" });
    noConsent.clear();
    expect(await place(pgEu!)).toMatchObject({ status: "active", data_region: "eu" });

    // начали: центр здесь закрыт, планшет и ссылки говорят «переезжает»
    expect(await startCenterMove(deps(), GO)).toMatchObject({ ok: true, state: "moving", again: true, books: { moving: 1, left: 0 } });
    expect(await place(pgEu!)).toEqual({ status: "closed", closed_at: null, data_region: "eu" });
    expect(await centerOpen(A)).toBe(false);
    expect(await centerOpen(B)).toBe(true);
    jar.set(TABLET_COOKIE, s.secret);
    expect(await movedTabletUrl()).toBe("/moving#/kiosk");
    expect(await movedLinkUrl("org_links", s.community, "/community/x")).toBe("/moving#/community/x");
    // списание ночью не трогает книги уезжающего центра
    await pgEu!.query("update org_books set first_chapter_at = now() where id = $1", [b.row]);
    const wallet = await balance(pgEu!);
    await new SqlMoneyStore(eu!).charge(100);
    expect(await balance(pgEu!)).toEqual(wallet);
    await pgEu!.query("update org_books set first_chapter_at = null where id = $1", [b.row]);

    const done = await toEnd();
    expect([done.reason, done.message]).toEqual([undefined, undefined]);
    expect(done).toMatchObject({ ok: true, state: "moved", renumbered: 1, rows: { org_books: 2, org_tablets: 1, org_balance: 1 } });
    expect(await place(pgEu!)).toEqual({ status: "closed", closed_at: null, data_region: "kz1" });
    expect(await place(pgKz!)).toEqual({ status: "active", closed_at: null, data_region: "kz1" });

    // деньги: остаток тот же, журнал сходится
    expect(await balance(pgKz!)).toEqual(await balance(pgEu!));
    expect(await new SqlMoneyStore(kz!).mismatches()).toBe(0);
    expect(await rows(pgKz!, "select kind, d_available, d_held from org_balance_log where org_id = $1 order by id", [A])).toEqual(await rows(pgEu!, "select kind, d_available, d_held from org_balance_log where org_id = $1 order by id", [A]));

    // книга центра приехала и она у центра; книга семьи осталась — у центра «Книга № N»
    const books = await rows(pgKz!, "select id, family_id, number, custody, paid from org_books where org_id = $1 order by number", [A]);
    expect(books).toEqual([
      { id: b.row, family_id: b.id, number: b.number, custody: "center", paid: "held" },
      { id: own.row, family_id: null, number: own.number, custody: "family", paid: "held" },
    ]);
    expect(await new SqlCenterStore(kz!).familyIds(A)).toEqual([b.id]);
    expect(await rows(pgKz!, "select volunteer_id from sessions where family_id = $1", [b.id])).toEqual([{ volunteer_id: s.vol }]);
    expect((await familyMoveStatus(deps(), own.id)) ?? null).toBeNull();
    // следующая книга центра получит следующий номер
    expect((await rows(pgKz!, "select book_seq from orgs where id = $1", [A]))[0]).toEqual((await rows(pgEu!, "select book_seq from orgs where id = $1", [A]))[0]);

    // шифртексты открываются ключом нового региона
    const key = sides.kz1!.accountKey!;
    const [elder] = await rows<{ name_enc: string }>(pgKz!, "select name_enc from org_elders where id = $1", [s.elder]);
    expect(decryptField(key, elder!.name_enc, `org:org_elders:${s.elder}:name`)).toBe("Старейшина");
    const [inv] = await rows<{ email_enc: string }>(pgKz!, "select email_enc from org_invites where id = $1", [s.invite]);
    expect(decryptField(key, inv!.email_enc, emailAad(s.inviteMail))).toBe("new@example.test");

    // люди: один скопирован, у второго — его прежний аккаунт там; вход обоих ведёт в новый регион
    const team = (await rows<{ account_id: string; role: string }>(pgKz!, "select account_id, role from org_members where org_id = $1 order by role", [A])).map((r) => [r.role, r.account_id]);
    expect(team).toEqual([["manager", boss.id], ["staff", twin.id]]);
    expect(logins).toEqual([[expect.arrayContaining([boss.hmac, twin.hmac]), "kz1"]]);
    expect(await rows(pgKz!, "select id from accounts where email_hmac = $1", [owner.hmac])).toEqual([]);

    // ссылки: прежний адрес ведёт на новый, там та же ссылка открывается
    for (const [door, token] of [["org_links", s.community], ["org_handovers", s.take], ["org_invites", s.join]] as const) expect(await movedLinkUrl(door, token, "/p")).toBe("https://kz.test/p");
    expect(await movedLinkUrl("org_links", h64(), "/p")).toBeNull();
    expect(await new SqlMoneyStore(kz!).linkByHash(hashToken(s.community, PEPPER))).toMatchObject({ org_id: A, orgStatus: "active" });

    // планшет: прежний адрес → билет → новый секрет; повтор билета — тот же планшет; чужой билет — ничего
    const to = await movedTabletUrl();
    expect(to).toMatch(/^https:\/\/kz\.test\/kiosk\/moved\?t=/);
    expect(to).not.toContain(s.secret);
    process.env.DATA_REGION = "kz1";
    for (let i = 0; i < 2; i++) {
      jar.clear();
      const res = await runInRegion("kz1", () => adopt(new Request(to!)));
      expect([res.status, res.headers.get("location")]).toEqual([303, "/kiosk"]);
      expect(jar.get(TABLET_COOKIE)).not.toBe(s.secret);
      expect(await new SqlDeskStore(kz!).tabletByHash(hashToken(jar.get(TABLET_COOKIE)!, PEPPER))).toMatchObject({ org: { id: A }, tablet: { id: s.tablet } });
    }
    jar.clear();
    await runInRegion("kz1", () => adopt(new Request(`${to!.slice(0, -1)}${to!.endsWith("0") ? "1" : "0"}`)));
    await pgKz!.query("update org_tablets set revoked_at = now() where id = $1", [s.tablet]);
    await runInRegion("kz1", () => adopt(new Request(to!)));
    expect(jar.size).toBe(0);
    delete process.env.DATA_REGION;

    // соседние центры и в старом, и в новом регионе не тронуты; повтор шага ничего не меняет
    expect(await snapshot(pgEu!, B)).toEqual(foreign);
    expect(await snapshot(pgKz!, "kzcenter000001")).toEqual(kzOther);
    expect((await familyMoveStatus(deps(), other.id)) ?? null).toBeNull();
    const after = await snapshot(pgKz!, A);
    expect(await runCenterMove(deps(), GO)).toMatchObject({ ok: true, state: "moved" });
    expect(await snapshot(pgKz!, A)).toEqual(after);

    // уехавшую книгу по одной не вернуть; отменить готовый переезд и вернуться туда, где лежит старая копия, — нельзя
    expect(await requestRollback(deps(), b.id, { kind: "system", job: "test" }, "test")).toMatchObject({ ok: false, reason: "rollback:center" });
    expect(await undoCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:done" });
    expect(await planCenterMove(deps(), { org: A, from: "kz1", to: "eu" })).toMatchObject({ ok: false, reason: "center:target_has_rows" });
  }, 120_000);
});

describe("переезд центра: прервать, повторить, отменить", () => {
  world();
  let b: Awaited<ReturnType<typeof book>>;

  it("сбой в середине копии центра — в новом регионе ничего; следующий шаг доделывает; отмена до копии возвращает книгу и центр", async () => {
    const boss = await account();
    b = await book();
    const s = await surround(b, boss.id);
    const before = await snapshot(pgEu!, A);

    // отмена сразу после начала: книга не успела уехать
    expect(await startCenterMove(deps(), GO)).toMatchObject({ ok: true, state: "moving" });
    await undoCenterMove(deps(), GO);
    expect(await place(pgEu!)).toMatchObject({ status: "active", data_region: "eu" });
    expect(await toEnd(undoCenterMove)).toMatchObject({ ok: true, state: "undone" });
    expect(await rows(pgKz!, "select id from orgs where id = $1", [A])).toEqual([]);
    expect(await new SqlCenterStore(eu!).familyIds(A)).toEqual([b.id]);

    // книга уже там, строк центра ещё нет — отмена возвращает её откатом
    expect(await startCenterMove(deps(), GO)).toMatchObject({ ok: true, state: "moving" });
    await drive();
    expect(await rows(pgKz!, "select family_id, paid from org_books where org_id = $1", [A])).toEqual([{ family_id: b.id, paid: "none" }]);
    expect(await toEnd(undoCenterMove)).toMatchObject({ ok: true, state: "undone" });
    expect(await rows(pgKz!, "select id from orgs where id = $1", [A])).toEqual([]);
    expect(await new SqlCenterStore(eu!).familyIds(A)).toEqual([b.id]);
    const undone = await snapshot(pgEu!, A);
    for (const t of CENTER_TABLES) if (t.name !== "org_events") expect(undone[t.name], t.name).toEqual(before[t.name]);

    // шифртекст не открывается ключом региона: в новом регионе ничего, причина — кодом
    expect(await startCenterMove(deps(), GO)).toMatchObject({ ok: true, state: "moving" });
    await drive();
    const [good] = await rows<{ name_enc: string }>(pgEu!, "select name_enc from org_elders where id = $1", [s.elder]);
    await pgEu!.query("update org_elders set name_enc = $1 where id = $2", [enc("eu", "другая подпись", "x"), s.elder]);
    expect(await runCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:key" });
    expect(await rows(pgKz!, "select id from org_tablets")).toEqual([]);
    expect(await place(pgKz!)).toMatchObject({ status: "closed" });
    await pgEu!.query("update org_elders set name_enc = $1 where id = $2", [good!.name_enc, s.elder]);

    // копия прошла, а отметка «уехал» и вход не записались — следующий шаг доделывает
    const broken: CenterMoveDeps = { ...deps(), moveLogins: () => Promise.reject(new Error("индекс")) };
    await expect(runCenterMove(broken, GO)).rejects.toThrow("индекс");
    expect(await undoCenterMove(deps(), GO)).toMatchObject({ ok: false, reason: "center:done" });
    expect(await runCenterMove(deps(), GO)).toMatchObject({ ok: true, state: "moved" });
    expect(logins).toEqual([[[boss.hmac], "kz1"]]);
    expect(await new SqlMoneyStore(kz!).mismatches()).toBe(0);
    expect(await new SqlCenterStore(kz!).familyIds(A)).toEqual([b.id]);
  }, 120_000);

  it("через 14 дней старая копия книги уничтожена; у центра в новом регионе книга на месте", async () => {
    T += 14 * DAY + 60_000;
    await drive(T + DAY);
    expect((await familyMoveStatus(deps(), b.id))?.state).toBe("destroyed");
    expect(await rows(pgEu!, "select id from families where id = $1", [b.id])).toEqual([]);
    expect(await new SqlCenterStore(kz!).familyIds(A)).toEqual([b.id]);
    await new SqlMoneyStore(eu!).charge(100);
    expect(await rows(pgEu!, "select paid from org_books where id = $1", [b.row])).toEqual([{ paid: "held" }]);
  }, 60_000);
});

describe("АКНЦ: строка центра есть в каждом регионе с миграцией", () => {
  world();
  it("старая книга киоска без строки едет со своим центром; отмена возвращает заведённую миграцией строку", async () => {
    const F = randomUUID();
    await pgEu!.query("insert into families (id, name, source) values ($1, 'Семья К.', 'kiosk')", [F]);
    const go = { ...GO, org: AKNC };
    const seeded = await rows(pgKz!, "select id, status, data_region from orgs where id = $1", [AKNC]);
    expect(await planCenterMove(deps(), go)).toMatchObject({ ok: true, books: { left: 1 } });
    expect(await startCenterMove(deps(), go)).toMatchObject({ ok: true, state: "moving" });
    await drive();
    for (let i = 0; i < 6; i++) {
      const a = await undoCenterMove(deps(), go);
      if (!a.again) break;
      await drive();
    }
    expect(await rows(pgKz!, "select id, status, data_region from orgs where id = $1", [AKNC])).toEqual(seeded);
    expect(await startCenterMove(deps(), go)).toMatchObject({ ok: true, state: "moving" });
    await drive();
    expect(await runCenterMove(deps(), go)).toMatchObject({ ok: true, state: "moved" });
    expect(await rows(pgKz!, "select family_id, custody, paid from org_books where org_id = $1", [AKNC])).toEqual([{ family_id: F, custody: "center", paid: "legacy" }]);
    expect((await rows(pgKz!, "select source from families where id = $1", [F]))[0]).toEqual({ source: "kiosk" });
  }, 90_000);
});
