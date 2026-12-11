// А6-2: хвосты переезда на двух базах PGlite — «eu» (выкладка, глобальная часть) и «kz1» (active подменой реестра,
// вместо KZ1_DATABASE_URL — PGlite). Запрос «другого региона» — подменённый fetch → обработчик ручки /api/regions/peer
// «выкладки kz1» (на время вызова её база — kz1). Флаги в тестах включены все (FLAGS_ON не задан) — regions_v1 тоже.
// Сам переезд (объединение аккаунтов, перешифровка почты, плательщики, откат, 308) — lib/regions/move/move.test.ts.
import { randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
  permanentRedirect: (to: string) => {
    throw new Error(`PERMANENT ${to}`);
  },
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock("@/lib/regions/registry", async (orig) => {
  const a = await orig<typeof import("@/lib/regions/registry")>();
  const REGIONS = a.REGIONS.map((r) => (r.id === "kz1" ? { ...r, status: "active" as const } : r));
  return {
    ...a,
    REGIONS,
    regionInfo: (id: string) => REGIONS.find((r) => r.id === id) ?? null,
    activeRegions: () => REGIONS.filter((r) => r.status === "active"),
    isRegionId: (v: unknown) => typeof v === "string" && REGIONS.some((r) => r.id === v),
  };
});
// #1106: очередь jobs этой выкладки — память
const queue = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("@/lib/jobs/client", async (orig) => {
  const a = await orig<typeof import("@/lib/jobs/client")>();
  const { memoryJobStore } = await import("@/lib/jobs/memory-store");
  queue.store = memoryJobStore();
  return { ...a, jobStore: () => queue.store };
});

import { POST as peerPOST } from "@/app/api/regions/peer/route";
import { evaluateAlerts } from "@/lib/bot/alerts";
import { SqlPaymentsStore } from "@/lib/db/payments/sql";
import {
  applyIndexWrite,
  indexFamily,
  INDEX_RETRY_JOB,
  indexRetryStats,
  INDEX_SIGNATURE_HEADER,
  INDEX_TIMESTAMP_HEADER,
  MemoryRegionIndex,
  parseIndexWrite,
  setRegionIndexForTests,
  signIndexBody,
  type RegionIndexStore,
} from "@/lib/db/region-index";
import { setRegionSqlForTests, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { memoryJobStore } from "@/lib/jobs/memory-store";
import { orderNumberLabel } from "@/lib/payments/store";
import { moveAlertStats } from "./move/alerts";
import { checkPeerSignature, PeerClient, peerBooks } from "./peer";
import { otherRegionBooks, setPeerFetchForTests } from "./peer-server";

const SECRET = "regions-secret-0123456789abcdef-0123456789abcdef";
const DAY = 24 * 3600_000;

let pgEu: PGlite;
let pgKz: PGlite;
let eu: Db;
let kz: Db;

beforeAll(async () => {
  [pgEu, pgKz] = await Promise.all([migratedPglite(), migratedPglite()]);
  eu = pgliteDb(pgEu).db;
  kz = pgliteDb(pgKz).db;
}, 120_000);

afterAll(async () => {
  await Promise.all([pgEu.close(), pgKz.close()]);
});

const saved = { ...process.env };
beforeEach(() => {
  delete process.env.FLAGS_ON;
  delete process.env.DATA_REGION;
  delete process.env.REGION_HOSTS;
  process.env.REGIONS_SECRET = SECRET;
  setRegionSqlForTests("eu", eu);
  setRegionSqlForTests("kz1", kz);
});
afterEach(() => {
  setRegionSqlForTests("eu", null);
  setRegionSqlForTests("kz1", null);
  setRegionIndexForTests(null);
  setPeerFetchForTests(null);
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
});

const hex = () => randomBytes(32).toString("hex");

/** Книга в базе региона с участником по HMAC почты. */
async function bookIn(pg: PGlite, o: { hmac: string; role: string; name: string; locked?: boolean; movedTo?: string; pending?: boolean }): Promise<string> {
  const F = randomUUID();
  const acc = (await pg.query<{ id: string }>("select id from accounts where email_hmac = $1", [o.hmac])).rows[0]?.id ?? randomUUID();
  await pg.query("insert into accounts (id, email_hmac, email_enc) values ($1, $2, 'v1.x') on conflict do nothing", [acc, o.hmac]);
  await pg.query("insert into families (id, name, write_locked_at, moved_to) values ($1, $2, $3, $4)", [F, o.name, o.locked ? new Date() : null, o.movedTo ?? null]);
  await pg.query("insert into family_members (family_id, account_id, role, merge_pending_at) values ($1, $2, $3, $4)", [F, acc, o.role, o.pending ? new Date() : null]);
  return F;
}

describe("А6-2: «Мои книги» собирают книги других регионов (#1114 п. 1)", () => {
  it("регион с хостом — подписанный запрос к его /api/regions/peer: id, название, статус, роль; старые копии не видны", async () => {
    const h = hex();
    const a = await bookIn(pgKz, { hmac: h, role: "owner", name: "Книга kz" });
    const b = await bookIn(pgKz, { hmac: h, role: "viewer", name: "Переезжает", locked: true });
    const c = await bookIn(pgKz, { hmac: h, role: "editor", name: "Пришла переездом", pending: true });
    await bookIn(pgKz, { hmac: h, role: "editor", name: "Старая копия", movedTo: "eu" });
    process.env.REGION_HOSTS = "kz1=https://kz.example.test";
    const seen: string[] = [];
    setPeerFetchForTests(async (url, init) => {
      seen.push(url);
      // «выкладка kz1»: её база — kz1 (на время вызова)
      setRegionSqlForTests("eu", kz);
      try {
        const r = await peerPOST(new Request(url, { method: "POST", headers: init.headers, body: init.body }));
        return { ok: r.ok, status: r.status, json: () => r.json() };
      } finally {
        setRegionSqlForTests("eu", eu);
      }
    });
    const books = await otherRegionBooks(h);
    expect(seen).toEqual(["https://kz.example.test/api/regions/peer"]);
    expect(books.map((x) => [x.id, x.role, x.status, x.region, x.origin]).sort()).toEqual(
      [
        [a, "owner", "active", "kz1", "https://kz.example.test"],
        [b, "viewer", "moving", "kz1", "https://kz.example.test"],
        [c, "editor", "pending", "kz1", "https://kz.example.test"],
      ].sort(),
    );
    expect(Object.keys(books[0]!).sort()).toEqual(["id", "name", "origin", "region", "role", "status"]);
  });

  it("регион без хоста — та же выборка из его базы здесь; без секрета у региона с хостом — пусто, без ошибки", async () => {
    const h = hex();
    const a = await bookIn(pgKz, { hmac: h, role: "editor", name: "Книга" });
    expect((await otherRegionBooks(h)).map((x) => [x.id, x.origin])).toEqual([[a, null]]);
    process.env.REGION_HOSTS = "kz1=https://kz.example.test";
    delete process.env.REGIONS_SECRET;
    expect(await otherRegionBooks(h)).toEqual([]);
  });

  it("ручка: подпись peer1 обязательна, подпись записи индекса (v1) не подходит; мусор — 400", async () => {
    const body = JSON.stringify({ op: "books", login: hex() });
    const ts = Date.now();
    const call = (sig: string, b = body) =>
      peerPOST(new Request("https://kz.example.test/api/regions/peer", { method: "POST", headers: { [INDEX_TIMESTAMP_HEADER]: String(ts), [INDEX_SIGNATURE_HEADER]: sig }, body: b }));
    expect((await call(signIndexBody(SECRET, body, ts, "peer1"))).status).toBe(200);
    expect((await call(signIndexBody(SECRET, body, ts, "v1"))).status).toBe(401);
    expect(checkPeerSignature({ secret: SECRET, body, ts: String(ts), signature: signIndexBody(SECRET, body, ts), now: ts }).ok).toBe(false);
    const bad = JSON.stringify({ op: "books", login: "почта@пример" });
    expect((await call(signIndexBody(SECRET, bad, ts, "peer1"), bad)).status).toBe(400);
    const many = JSON.stringify({ op: "paid_books", families: [] });
    expect((await call(signIndexBody(SECRET, many, ts, "peer1"), many)).status).toBe(400);
  });

  it("клиент отбрасывает лишнее в ответе региона (только id, название, статус, роль)", async () => {
    const id = randomUUID();
    const c = new PeerClient(SECRET, async () => ({
      ok: true,
      status: 200,
      json: async () => ({ books: [{ id, name: "К", role: "owner", status: "active", text: "лишнее" }, { id: "не-uuid", name: "x", role: "owner", status: "active" }] }),
    }));
    expect(await c.books("https://kz.example.test", hex())).toEqual([{ id, name: "К", role: "owner", status: "active" }]);
    expect(await peerBooks(kz, "не hmac")).toEqual([]);
  });
});

describe("А6-2: номер заказа с префиксом региона (#1114 п. 3)", () => {
  it("с регионом базы — KZ1-…; переехавший заказ eu сохраняет свой префикс и номер, номера регионов не сталкиваются", async () => {
    const F = randomUUID();
    await pgKz.query("insert into families (id, name) values ($1, 'К')", [F]);
    const store = new SqlPaymentsStore(kz, { numberRegion: "kz1" });
    const base = { family_id: F, mode: "demo" as const, items: [], amount_kzt: 100, discount_kzt: 0, price_version: "v1", discount_rule: null, provider: "demo" };
    const { order } = await store.insertOrder({ ...base, idempotency_key: `k-${F}` });
    expect(order.number_region).toBe("kz1");
    expect(orderNumberLabel(order)).toBe(`KZ1-${order.number}`);
    // заказ eu с тем же числом (переехал копией) — другой префикс, уникальный индекс (регион, номер) не мешает
    await pgKz.query(
      "insert into orders (id, family_id, amount_kzt, price_version, provider, idempotency_key, number, number_region) overriding system value values ($1, $2, 1, 'v1', 'demo', $3, $4, 'eu')",
      [randomUUID(), F, `m-${F}`, order.number],
    );
    expect(orderNumberLabel({ number: order.number, number_region: "eu" })).toBe(`EU-${order.number}`);
    expect(orderNumberLabel({ number: 42, number_region: null })).toBe("42");
    // без региона (флаг выключен) — как раньше: колонку не пишем и не читаем
    const legacy = await new SqlPaymentsStore(kz).insertOrder({ ...base, idempotency_key: `l-${F}` });
    expect(legacy.order.number_region).toBeUndefined();
    expect(orderNumberLabel(legacy.order)).toBe(String(legacy.order.number));
  });
});

describe("А6-2: досылка записи индекса через очередь (#1106)", () => {
  it("глобальный хост недоступен — задание region_index.write (только op, id, регион); задание досылает строку", async () => {
    const down: RegionIndexStore = Object.assign(new MemoryRegionIndex(), {
      putFamily: async () => {
        throw new Error("region_index: глобальный хост недоступен");
      },
    });
    setRegionIndexForTests(down);
    const F = randomUUID();
    expect(await indexFamily(F, "kz1")).toBe(false);
    const jobs = [...(queue.store as ReturnType<typeof memoryJobStore>).rows.values()].filter((r) => r.kind === INDEX_RETRY_JOB);
    expect(jobs).toHaveLength(1);
    expect(jobs[0]!.payload).toEqual({ op: "family", familyId: F, region: "kz1" });
    expect(jobs[0]!.payload).not.toHaveProperty("family"); // тик не перекладывает в очередь региона (#1070)
    // глобальный хост снова доступен — задание пишет строку (идемпотентно: повтор — тот же результат)
    const up = new MemoryRegionIndex();
    setRegionIndexForTests(up);
    const op = parseIndexWrite(jobs[0]!.payload)!;
    await applyIndexWrite(op);
    await applyIndexWrite(op);
    expect(await up.family(F)).toMatchObject({ region: "kz1", epoch: 0 });
  });

  it("#1128: счётчик недосланного — число заданий и возраст самого старого; пустая очередь — нули", async () => {
    queue.store = (await import("@/lib/jobs/memory-store")).memoryJobStore(); // чистая очередь: соседние тесты тоже ставят досылку
    expect(await indexRetryStats()).toEqual({ pending: 0, oldest_min: null, dead_day: 0 });
    const down: RegionIndexStore = Object.assign(new MemoryRegionIndex(), {
      putFamily: async () => {
        throw new Error("region_index: глобальный хост недоступен");
      },
    });
    setRegionIndexForTests(down);
    await indexFamily(randomUUID(), "kz1");
    await indexFamily(randomUUID(), "kz1");
    expect(await indexRetryStats()).toEqual({ pending: 2, oldest_min: 0, dead_day: 0 });
    const later = Date.now() + 95 * 60_000;
    expect(await indexRetryStats(later)).toEqual({ pending: 2, oldest_min: 95, dead_day: 0 });
    const st = queue.store as ReturnType<typeof memoryJobStore>;
    const [j] = [...st.rows.values()].filter((r) => r.kind === INDEX_RETRY_JOB);
    j!.status = "dead";
    j!.finishedAt = Date.now();
    expect(await indexRetryStats()).toEqual({ pending: 1, oldest_min: 0, dead_day: 1 });
    // очередь не ответила — null, а не исключение: /api/health не падает из-за счётчика
    queue.store = { ...st, kindStats: async () => { throw new Error("db down"); } } as unknown as typeof queue.store;
    expect(await indexRetryStats()).toBeNull();
  });
});

describe("А6-2: тревоги бота по переездам (#1116)", () => {
  const now = Date.parse("2026-12-20T10:00:00Z");
  const iso = (ms: number) => new Date(ms).toISOString();
  it("числа: failed за сутки, неудачный откат за неделю, опоздавшее уничтожение > 48 ч, шаг после переключения > суток", () => {
    const rows = [
      { state: "failed", step: "done", reason: "busy", rollback: false, purgeAfter: null, updatedAt: iso(now - 3600_000), finishedAt: iso(now - 3600_000) },
      { state: "failed", step: "done", reason: "busy", rollback: false, purgeAfter: null, updatedAt: iso(now - 2 * DAY), finishedAt: iso(now - 2 * DAY) },
      { state: "failed", step: "done", reason: "rollback:error:rows", rollback: true, purgeAfter: null, updatedAt: iso(now - 3 * DAY), finishedAt: iso(now - 3 * DAY) },
      { state: "old_readonly", step: "wait_purge", reason: null, rollback: false, purgeAfter: iso(now - 3 * DAY), updatedAt: iso(now - 17 * DAY), finishedAt: null },
      { state: "old_readonly", step: "wait_purge", reason: null, rollback: false, purgeAfter: iso(now + DAY), updatedAt: iso(now - 13 * DAY), finishedAt: null },
      { state: "old_readonly", step: "purge_files", reason: null, rollback: false, purgeAfter: iso(now - DAY), updatedAt: iso(now - 30 * 3600_000), finishedAt: null },
    ];
    const st = moveAlertStats(rows, now);
    expect(st).toEqual({ failed: 1, rollbackFailed: 1, purgeLate: 1, postSwitchStuck: 1 });
    const alerts = evaluateAlerts({ now: new Date(now), moves: st, limitCfg: { dbBytes: 0, storageBytes: 0 } });
    expect(alerts.map((a) => [a.key, a.critical])).toEqual([
      ["move_rollback_failed", true],
      ["move_failed", false],
      ["move_purge_late", false],
      ["move_stuck", false],
    ]);
    expect(alerts.map((a) => a.text).join("\n")).not.toMatch(/[0-9a-f]{8}-/);
    expect(evaluateAlerts({ now: new Date(now), moves: { failed: 0, rollbackFailed: 0, purgeLate: 0, postSwitchStuck: 0 }, limitCfg: { dbBytes: 0, storageBytes: 0 } })).toEqual([]);
  });
});
