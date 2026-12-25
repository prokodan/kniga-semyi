// Р5е: Род при переезде книги — на двух базах PGlite («eu» — она же глобальная часть, и «kz1»), тем же заданием family.move, что в проде.
// Семьи вымышленные. Проверяем: пауза и возврат, сбой на полпути, откат, что видят соседи, что без Рода ничего не меняется.
import { randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock("@/lib/regions/registry", async (orig) => {
  const a = await orig<typeof import("@/lib/regions/registry")>();
  const REGIONS = a.REGIONS.map((r) => (r.id === "kz1" ? { ...r, status: "active" as const } : r));
  return { ...a, REGIONS, regionInfo: (id: string) => REGIONS.find((r) => r.id === id) ?? null, activeRegions: () => REGIONS.filter((r) => r.status === "active"), isRegionId: (v: unknown) => typeof v === "string" && REGIONS.some((r) => r.id === v) };
});

import { emailAad, encryptField } from "@/lib/auth/crypto";
import type { Actor } from "@/lib/authz";
import { EnvKms, FamilyKeys } from "@/lib/db/keys";
import { SqlKeyStore } from "@/lib/db/keys/sql";
import { familyExists } from "@/lib/db/move/rows";
import { SqlMoveStore } from "@/lib/db/move/store";
import { payerHmac, SqlPayerIndex, SqlRegionIndex } from "@/lib/db/region-index";
import { SqlRodStore } from "@/lib/db/rod/sql";
import type { Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { enqueueWith, JobRegistry, runTick } from "@/lib/jobs/queue";
import type { RodService } from "@/lib/rod/service";
import { booksIn, idsOf, join, refusal, rodOf, sqlBed, type TestBook } from "@/lib/rod/testing/bed";
import { healRods, rodPark } from "./rod";
import { moveJobDef, MOVE_JOB, requestFamilyMove, requestRollback, type MoveStep, type RegionSide, type StartDeps } from "./index";

const SYSTEM: Actor = { kind: "system", job: "test" };
const DAY = 24 * 3600_000;
const PEPPER = "test-pepper-0123456789abcdef-0123456789";
let T = Date.parse("2026-12-12T10:00:00Z");
const clock = () => T;

interface Region {
  pg: PGlite;
  db: Db;
  side: RegionSide;
}
const R = {} as Record<"eu" | "kz1", Region>;
const saved = { ...process.env };

async function makeRegion(id: "eu" | "kz1") {
  const pg = await migratedPglite();
  const db = pgliteDb(pg).db;
  const store = new SqlKeyStore(db);
  const kms = new EnvKms(new Uint8Array(randomBytes(32)), `${id}-1`);
  R[id] = { pg, db, side: { db, store: new MemoryObjectStore(), keys: { store, kms, keys: new FamilyKeys(store, kms) }, accountKey: randomBytes(32) } };
}
beforeAll(async () => void (await Promise.all([makeRegion("eu"), makeRegion("kz1")])), 120_000);
afterAll(async () => void (await Promise.all(Object.values(R).map((r) => r.pg.close()))));

let hook: ((step: MoveStep) => void | Promise<void>) | null = null;
let indexMove: ((go: () => Promise<boolean>) => Promise<boolean>) | null = null;
/** Показ Роду возвращает флаг rod_v1; false — как будто он выключен */
let rodOn = true;
beforeEach(() => {
  process.env.TOKEN_PEPPER = PEPPER;
  hook = null;
  indexMove = null;
  rodOn = true;
});
afterEach(() => {
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
});

const service = (id: "eu" | "kz1"): RodService => rodOf(sqlBed(R[id].db, new SqlRodStore(R[id].db)));

function deps(): StartDeps {
  const eu = R.eu.db;
  const index = new SqlRegionIndex(eu);
  return {
    moves: new SqlMoveStore(eu),
    index: { family: (id) => index.family(id), putFamily: (id, r) => index.putFamily(id, r), move: (m) => (indexMove ? indexMove(() => index.move(m)) : index.move(m)) },
    region: (id) => R[id as "eu"].side,
    now: clock,
    crossBorder: async (_db, ids) => new Map(ids.map((id) => [id, "given" as const])),
    payers: { hmac: (id) => payerHmac(PEPPER, id), put: (rows) => new SqlPayerIndex(eu).put(rows) },
    rodBack: async (family, region) => (rodOn ? service(region as "eu").resume(family) : undefined),
    beforeStep: (step) => hook?.(step),
    enqueue: (spec) => enqueueWith(queue, registry, spec, clock()),
    routing: () => true,
    regionStatus: () => "active",
  };
}
const queue = memoryJobStore();
const registry = new JobRegistry([moveJobDef({ deps, timeoutMs: 50_000, enabled: () => true })]);
async function drive(until = T + DAY): Promise<void> {
  for (let i = 0; i < 400; i++) {
    await runTick({ store: queue, registry, origin: "https://site.test", budgetMs: 600_000, now: clock, sleep: async (ms) => void (T += ms), schedule: false, waitMs: 0 });
    const next = await queue.nextAt([MOVE_JOB], T);
    if (next === null || next > until) return;
    if (next > T) T = next;
  }
  throw new Error("drive: очередь не кончилась");
}
const latest = (f: string) => deps().moves.latest(f);
async function go(b: TestBook, to: "eu" | "kz1", until?: number) {
  const r = await requestFamilyMove(deps(), b.familyId, to, SYSTEM, "test");
  expect(r.ok).toBe(true);
  await drive(until);
}
/** Старая копия стёрта, и прошёл срок, раньше которого второй раз не переезжают. */
async function settle() {
  await drive(T + 15 * DAY);
  T += 31 * DAY;
}

/** Книга в eu с владельцем, чья почта зашифрована по-настоящему: её перешифровывает переезд. */
async function book(people = 3): Promise<TestBook> {
  const b = await sqlBed(R.eu.db, new SqlRodStore(R.eu.db)).book({ people });
  const h = randomBytes(32).toString("hex");
  await R.eu.db.updateTable("accounts").set({ email_hmac: h, email_enc: encryptField(R.eu.side.accountKey!, `${h.slice(0, 8)}@example.test`, emailAad(h)) }).where("id", "=", b.accountId).execute();
  return b;
}
const eventsOf = async (id: "eu" | "kz1", b: TestBook) => (await service(id).events(b.familyId)).map((e) => e.type);
const count = async (id: "eu" | "kz1", table: string, where = "true") => Number((await R[id].pg.query<{ n: string }>(`select count(*) as n from ${table} where ${where}`)).rows[0]!.n);
const rowsOf = async (id: "eu" | "kz1", rod: string) => ({
  members: (await R[id].pg.query("select rod_id, family_id, state, mode, sponsor_family, hide_children, joined_at from rod_members where rod_id = $1 order by family_id", [rod])).rows,
  links: (await R[id].pg.query("select id, person_a, person_b, state, origin, created_by, confirmed_by from rod_links where rod_id = $1 order by id", [rod])).rows,
  claims: (await R[id].pg.query("select id, storyteller_id, target_person, kin from rod_kin_claims where rod_id = $1 order by id", [rod])).rows,
  invites: (await R[id].pg.query("select id, family_id, used_by, token_hash from rod_invites where rod_id = $1 and used_at is not null order by id", [rod])).rows,
});

/** Род из трёх семей: a позвала b, b позвала c; у b с c есть ещё скрепка и «кто он вашему рассказчику» в обе стороны. */
async function three() {
  const [a, b, c] = [await book(), await book(), await book()];
  const s = service("eu");
  const rod = await join(s, a, b);
  await join(s, b, c, { rod });
  await s.proposeLink(b, rod, b.people[1]!, { family: c.familyId, person: c.people[1]! });
  const pending = (await s.forBook(c.familyId))[0]!.links.find((l) => l.state === "pending")!;
  await s.confirmLink(c, pending.id);
  await s.setKin(b, rod, b.storyteller, { family: a.familyId, person: a.people[2]! }, "двоюродный дед");
  await s.setKin(c, rod, c.storyteller, { family: b.familyId, person: b.people[2]! }, "тётя");
  return { a, b, c, s, rod };
}
const stateIn = async (s: RodService, viewer: TestBook, of: TestBook) => (await s.forBook(viewer.familyId))[0]?.members.find((m) => m.family_id === of.familyId)?.state ?? null;
const linkStates = async (s: RodService, viewer: TestBook, of: TestBook) => (await s.forBook(viewer.familyId))[0]!.links.filter((l) => l.family_a === of.familyId || l.family_b === of.familyId).map((l) => l.state);

describe("книга переехала и вернулась", () => {
  it("членство не теряется: пауза в составе, письмо остальным один раз, строки возвращаются теми же", async () => {
    const { a, b, c, s, rod } = await three();
    const before = await rowsOf("eu", rod);
    await go(b, "kz1");

    expect(await stateIn(s, a, b)).toBe("paused");
    expect(await booksIn(s, a)).toEqual(idsOf(a, b, c));
    expect(new Set(await linkStates(s, a, b))).toEqual(new Set(["paused"]));
    expect((await eventsOf("eu", a)).filter((t) => t === "paused")).toHaveLength(1);
    expect((await eventsOf("eu", c)).filter((t) => t === "paused")).toHaveLength(1);
    // в новом регионе Рода нет: чужого там не видно, а владельцу есть что объяснить
    expect(await service("kz1").forBook(b.familyId)).toEqual([]);
    expect(await service("kz1").pausedElsewhere(b.familyId)).toEqual([expect.objectContaining({ region: "eu", rods: 1 })]);

    await settle(); // прежняя копия стёрта — Род её помнит
    expect(await count("eu", "families", `id = '${b.familyId}'`)).toBe(0);
    expect(await stateIn(s, a, b)).toBe("paused");
    expect((await s.forBook(c.familyId))[0]!.members.find((m) => m.family_id === c.familyId)!.sponsor_family).toBe(b.familyId);

    await go(b, "eu");
    expect(await rowsOf("eu", rod)).toEqual(before);
    expect(await stateIn(s, a, b)).toBe("active");
    expect((await eventsOf("eu", a)).filter((t) => t === "resumed")).toHaveLength(1);
    expect(await eventsOf("eu", a)).not.toContain("owner_changed");
    expect(await count("eu", "rod_parked", `family_id = '${b.familyId}'`)).toBe(0);
    expect(await count("eu", "rod_away", `family_id = '${b.familyId}'`)).toBe(0);
    expect(await service("eu").pausedElsewhere(b.familyId)).toEqual([]);
  });

  it("слово родства рассказчика не остаётся в прежнем регионе, а в отложенном нет ни слов, ни имён", async () => {
    const { b } = await three();
    await go(b, "kz1");
    const { rows } = await R.eu.pg.query<{ t: string }>("select data::text as t from rod_parked where family_id = $1", [b.familyId]);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.t).not.toContain("двоюродный");
    expect(rows[0]!.t).not.toMatch(/Человек|Рассказчик|Книга Т|@/);
    expect(await count("kz1", "rod_away", `family_id = '${b.familyId}' and kin::text like '%двоюродный дед%'`)).toBe(1);
  });

  it("пока книга в отъезде, она ничего не может, и с ней ничего нельзя связать", async () => {
    const { a, b, s, rod } = await three();
    await go(b, "kz1");
    await expect(s.proposeLink(a, rod, a.people[1]!, { family: b.familyId, person: b.people[1]! })).rejects.toMatchObject({ code: "not_found" });
    await expect(s.setMode(b, rod, "anchor_line")).rejects.toMatchObject({ code: "not_found" });
  });

  it("Род живёт и без неё: сосед вышел — его скрепки с ней не вернутся", async () => {
    const { a, b, c, s, rod } = await three();
    await go(b, "kz1");
    await settle();
    await s.leave(c, rod);
    expect(await booksIn(s, a)).toEqual(idsOf(a, b));
    await go(b, "eu");
    expect(await booksIn(s, a)).toEqual(idsOf(a, b));
    expect(await count("eu", "rod_links", `rod_id = '${rod}' and (family_a = '${c.familyId}' or family_b = '${c.familyId}')`)).toBe(0);
    expect(await count("eu", "rod_kin_claims", `family_id = '${c.familyId}'`)).toBe(0);
    expect(await s.forBook(c.familyId)).toEqual([]);
  });

  it("исключить уехавшую можно: возвращаться ей некуда, и другая семья её не вернёт (#1766)", async () => {
    const { a, b, s, rod } = await three();
    const d = await book();
    await join(s, a, d);
    await go(b, "kz1");
    await settle();
    await s.exclude(a, rod, b.familyId);
    expect(await booksIn(s, a, rod)).not.toContain(b.familyId);
    await go(b, "eu");
    expect(await booksIn(s, a, rod)).not.toContain(b.familyId);
    await s.request(b, (await s.invite(d, { anchor: d.people[0]! })).token, { secondOk: true });
    expect(await refusal(s.confirm(d, b.familyId, { secondOk: true }))).toBe("excluded");
  });

  it("обе книги в отъезде: возвращаются по очереди, скрепка между ними цела", async () => {
    const { a, b, c, s, rod } = await three();
    const before = await rowsOf("eu", rod);
    await go(b, "kz1");
    await go(c, "kz1");
    await settle();
    expect(await booksIn(s, a)).toEqual(idsOf(a, b, c));
    await go(c, "eu");
    expect(await stateIn(s, a, c)).toBe("active");
    expect(await stateIn(s, a, b)).toBe("paused");
    await go(b, "eu");
    expect(await rowsOf("eu", rod)).toEqual(before);
    expect(new Set(await linkStates(s, c, b))).toEqual(new Set(["active"]));
  });

  it("вернулась с новым владельцем: Роду говорят об этом", async () => {
    const { a, b } = await three();
    await go(b, "kz1");
    await settle();
    const to = (await R.kz1.db.insertInto("accounts").values(await emailIn("kz1")).returning("id").executeTakeFirstOrThrow()).id;
    await R.kz1.db.updateTable("family_members").set({ account_id: to }).where("family_id", "=", b.familyId).where("role", "=", "owner").execute();
    await go(b, "eu");
    expect(await eventsOf("eu", a)).toContain("owner_changed");
  });

  it("запрос и открытая ссылка уехавшей книги гаснут, показ по ним не откроется", async () => {
    const [a, b] = [await book(), await book()];
    const s = service("eu");
    await s.acceptWarning(a);
    await s.acceptWarning(b);
    const { token } = await s.invite(a, { anchor: a.people[0]! });
    await s.request(b, token);
    await go(b, "kz1");
    await expect(s.confirm(a, b.familyId)).rejects.toMatchObject({ code: "not_found" });
    const open = await s.invite(a, { anchor: a.people[0]! });
    await go(a, "kz1");
    const guest = await book();
    await s.acceptWarning(guest);
    await expect(s.request(guest, open.token)).rejects.toMatchObject({ code: "expired" });
  });
});

const emailIn = async (id: "eu" | "kz1") => {
  const h = randomBytes(32).toString("hex");
  return { id: randomUUID(), email_hmac: h, email_enc: encryptField(R[id].side.accountKey!, `${h.slice(0, 8)}@example.test`, emailAad(h)) };
};

describe("сбой на полпути", () => {
  it("переезд отменён до переключения: Род в точности прежний, писем нет", async () => {
    const { a, b, c, s, rod } = await three();
    const before = await rowsOf("eu", rod);
    const events = [await eventsOf("eu", a), await eventsOf("eu", c)];
    indexMove = async () => {
      throw new Error("указатель не ответил");
    };
    await go(b, "kz1");
    expect((await latest(b.familyId))!.state).toBe("failed");
    expect(await rowsOf("eu", rod)).toEqual(before);
    expect([await eventsOf("eu", a), await eventsOf("eu", c)]).toEqual(events);
    expect(await count("eu", "rod_parked", `family_id = '${b.familyId}'`)).toBe(0);
    expect(await stateIn(s, a, b)).toBe("active");
  });

  it("между попытками показа нет: строки отложены до указателя", async () => {
    const { a, b, s } = await three();
    let seen: string | null = null;
    indexMove = async (ok) => {
      seen = await stateIn(s, a, b);
      return ok();
    };
    await go(b, "kz1");
    expect(seen).toBe("paused");
  });

  it("указатель переключился, а шаг упал — и так все пять раз: живая книга не стирается, пауза доделывается одна", async () => {
    const { a, b, s } = await three();
    let left = 7;
    indexMove = async (ok) => {
      await ok();
      left--;
      throw new Error("обрыв после указателя");
    };
    const real = SqlMoveStore.prototype.update;
    const spy = vi.spyOn(SqlMoveStore.prototype, "update").mockImplementation(async function (this: SqlMoveStore, ...x: Parameters<typeof real>) {
      if (x[1].state === "switched" && left-- > 0) throw new Error("обрыв записи");
      return real.apply(this, x);
    });
    await go(b, "kz1", T + 5 * DAY);
    spy.mockRestore();
    expect((await latest(b.familyId))!.state).toBe("old_readonly");
    expect(await count("kz1", "families", `id = '${b.familyId}'`)).toBe(1);
    expect(await stateIn(s, a, b)).toBe("paused");
    expect((await eventsOf("eu", a)).filter((t) => t === "paused")).toHaveLength(1);
  });

  it("откат переезда: книга снова в Роде, со всем, что было", async () => {
    const { a, b, s, rod } = await three();
    const before = await rowsOf("eu", rod);
    await go(b, "kz1");
    expect((await requestRollback(deps(), b.familyId, SYSTEM, "test")).ok).toBe(true);
    await drive();
    expect((await latest(b.familyId))!.state).toBe("rolled_back");
    expect(await rowsOf("eu", rod)).toEqual(before);
    expect(await stateIn(s, a, b)).toBe("active");
    expect(await eventsOf("eu", a)).not.toContain("owner_changed");
  });
});

describe("задача доделывает прерванное", () => {
  const heal = (id: "eu" | "kz1", now = T) =>
    healRods({
      db: R[id].db,
      region: id,
      regionOf: async (f) => (await new SqlRegionIndex(R.eu.db).family(f))?.region ?? null,
      existsIn: (at, f) => familyExists(R[at as "eu"].db, f),
      service: service(id),
      now,
    });

  it("книга вернулась, а показ не открылся: задача открывает его, второй проход ничего не делает", async () => {
    const { a, b, s } = await three();
    await go(b, "kz1");
    await settle();
    rodOn = false;
    await go(b, "eu");
    expect(await stateIn(s, a, b)).toBe("paused");
    expect((await heal("eu")).resumed).toBe(1);
    expect(await stateIn(s, a, b)).toBe("active");
    expect(await heal("eu")).toEqual({ resumed: 0, gone: 0, failed: 0 });
    expect((await eventsOf("eu", a)).filter((t) => t === "resumed")).toHaveLength(1);
  });

  it("книга живёт в другом регионе — пауза остаётся; удалили её там — Род её отпускает", async () => {
    const { a, b, s } = await three();
    await go(b, "kz1");
    await settle();
    expect(await heal("eu")).toEqual({ resumed: 0, gone: 0, failed: 0 });
    expect(await stateIn(s, a, b)).toBe("paused");
    await R.kz1.db.deleteFrom("families").where("id", "=", b.familyId).execute();
    expect((await heal("eu", Date.now() + 2 * DAY)).gone).toBe(1);
    expect(await stateIn(s, a, b)).toBeNull();
    expect(await count("eu", "rod_parked", `family_id = '${b.familyId}'`)).toBe(0);
  });

  it("указатель вернулся, а строки остались отложены — встают на место; идёт переезд — не трогаем", async () => {
    const { a, b, s, rod } = await three();
    const before = await rowsOf("eu", rod);
    await rodPark(R.eu.db, b.familyId);
    await new SqlRegionIndex(R.eu.db).putFamily(b.familyId, "eu");
    await R.eu.db.updateTable("families").set({ write_locked_at: new Date().toISOString() }).where("id", "=", b.familyId).execute();
    expect(await heal("eu", Date.now() + 2 * DAY)).toEqual({ resumed: 0, gone: 0, failed: 0 });
    expect(await stateIn(s, a, b)).toBe("paused");
    await R.eu.db.updateTable("families").set({ write_locked_at: null }).where("id", "=", b.familyId).execute();
    await heal("eu");
    expect(await rowsOf("eu", rod)).toEqual(before);
    expect(await stateIn(s, a, b)).toBe("active");
  });
});

describe("флаг выключен, Рода нет", () => {
  it("книга вернулась при выключенном флаге: ждёт на паузе, показ сам не открывается", async () => {
    const { a, b, s } = await three();
    await go(b, "kz1");
    await settle();
    rodOn = false;
    await go(b, "eu");
    expect(await stateIn(s, a, b)).toBe("paused");
    expect(await eventsOf("eu", a)).not.toContain("resumed");
    await s.resume(b.familyId);
    await s.resume(b.familyId);
    expect(await stateIn(s, a, b)).toBe("active");
    expect((await eventsOf("eu", a)).filter((t) => t === "resumed")).toHaveLength(1);
  });

  it("у книги без Рода переезд не оставляет следов", async () => {
    const b = await book();
    await go(b, "kz1");
    expect((await latest(b.familyId))!.state).toBe("old_readonly");
    for (const id of ["eu", "kz1"] as const) for (const t of ["rod_parked", "rod_away"]) expect(await count(id, t, `family_id = '${b.familyId}'`)).toBe(0);
  });
});
