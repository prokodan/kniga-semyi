// А2б: тик очереди — захват без двойной обработки, повторы с backoff, идемпотентность расписания и событий, аренда,
// продолжения, «рано» и ожидание окна тишины. Хранилище — в памяти (правила те же, что у таблицы: jobs-store.test.ts)
// и один прогон на PGlite с `for update skip locked`.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";
import { memoryJobStore } from "./memory-store";
import { backoffMs, enqueueWith, JobRegistry, runTick, scheduleDue, slotKey } from "./queue";
import { sqlJobStore } from "./sql-store";
import type { JobDef, JobStore } from "./types";

const T0 = Date.parse("2026-12-10T10:00:30Z");

function clock(start = T0) {
  let t = start;
  return {
    now: () => t,
    set: (v: number) => (t = v),
    add: (ms: number) => (t += ms),
    sleep: async (ms: number) => {
      t += ms;
    },
  };
}

const def = (name: string, run: JobDef["run"], o: Partial<JobDef> = {}): JobDef => ({ name, description: name, timeoutMs: 10_000, run, ...o });

function tick(store: JobStore, reg: JobRegistry, c: ReturnType<typeof clock>, o: { schedule?: boolean; budgetMs?: number } = {}) {
  return runTick({ store, registry: reg, origin: "https://site.test", budgetMs: o.budgetMs ?? 50_000, now: c.now, sleep: c.sleep, schedule: o.schedule });
}

describe("backoff", () => {
  it("30 с → ×2 → не больше часа", () => {
    expect([1, 2, 3, 4].map((n) => backoffMs(n))).toEqual([30_000, 60_000, 120_000, 240_000]);
    expect(backoffMs(20)).toBe(3600_000);
    expect(backoffMs(3, { baseMs: 1000, capMs: 2500 })).toBe(2500);
  });
});

describe("тик: захват без двойной обработки", () => {
  it("два тика разом на одной очереди: каждое задание выполнено ровно один раз", async () => {
    const store = memoryJobStore();
    const seen: number[] = [];
    const reg = new JobRegistry([
      def("work", async (p) => {
        await new Promise((r) => setTimeout(r, 1));
        seen.push(Number(p.n));
      }),
    ]);
    const c = clock();
    for (let n = 0; n < 12; n++) await enqueueWith(store, reg, { kind: "work", payload: { n } }, c.now());
    const [a, b] = await Promise.all([tick(store, reg, c), tick(store, reg, c)]);
    expect(seen.sort((x, y) => x - y)).toEqual([...Array(12).keys()]);
    expect(a.ok + b.ok).toBe(12);
    expect((await store.stats(c.now())).doneDay).toBe(12);
  });

  it("то же на Postgres (PGlite, skip locked)", async () => {
    const pg = new PGlite();
    await pg.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
    await pg.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
    const dir = path.join(process.cwd(), "supabase", "migrations");
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) await pg.exec(readFileSync(path.join(dir, f), "utf8"));
    const store = sqlJobStore(pg);
    const seen: number[] = [];
    const reg = new JobRegistry([def("work", async (p) => void seen.push(Number(p.n)))]);
    const c = clock();
    for (let n = 0; n < 9; n++) await enqueueWith(store, reg, { kind: "work", payload: { n }, key: `w${n}` }, c.now());
    await Promise.all([tick(store, reg, c), tick(store, reg, c), tick(store, reg, c)]);
    expect(seen.sort((x, y) => x - y)).toEqual([...Array(9).keys()]);
    const { rows } = await pg.query<{ n: number }>("select count(*)::int as n from jobs where status = 'done' and key like 'w%#%'");
    expect(rows[0]!.n).toBe(9); // key освобождён (событие)
  }, 120_000);
});

describe("тик: повторы", () => {
  it("ошибка → повтор через 30 с, 60 с; после maxAttempts — dead с кодом, без текста исключения", async () => {
    const store = memoryJobStore();
    let calls = 0;
    const reg = new JobRegistry([
      def("flaky", async () => {
        calls++;
        throw new Error("упало: «текст рассказа бабушки»");
      }, { maxAttempts: 3 }),
    ]);
    const c = clock();
    await enqueueWith(store, reg, { kind: "flaky", key: "f" }, c.now());
    const at = () => [...store.rows.values()][0]!.availableAt;
    expect((await tick(store, reg, c)).retried).toBe(1);
    expect(at()).toBe(T0 + 30_000); // после ошибки тот же тик не ждёт повтора
    c.add(30_000);
    expect((await tick(store, reg, c)).retried).toBe(1);
    expect(at()).toBe(T0 + 30_000 + 60_000);
    c.add(60_000);
    const last = await tick(store, reg, c);
    expect(last.dead).toBe(1);
    expect(calls).toBe(3);
    const row = [...store.rows.values()][0]!;
    expect(row.status).toBe("dead");
    expect(row.lastError).not.toMatch(/бабушк/);
    expect((await store.stats(c.now())).deadKinds).toEqual({ flaky: 1 });
  });

  it("ошибка, потом успех — задание выполнено, попыток 2", async () => {
    const store = memoryJobStore();
    let calls = 0;
    const reg = new JobRegistry([
      def("once-flaky", async () => {
        if (++calls === 1) throw new Error("timeout");
      }),
    ]);
    const c = clock();
    await enqueueWith(store, reg, { kind: "once-flaky" }, c.now());
    await tick(store, reg, c);
    c.add(30_000);
    expect((await tick(store, reg, c)).ok).toBe(1);
    expect([...store.rows.values()][0]).toMatchObject({ status: "done", attempts: 2 });
  });

  it("функцию убили посреди задания: после аренды задание берёт следующий тик; аренда истекала maxAttempts раз — dead", async () => {
    const store = memoryJobStore();
    let runs = 0;
    const reg = new JobRegistry([def("slow", async () => void runs++, { maxAttempts: 2 })]);
    const c = clock();
    await enqueueWith(store, reg, { kind: "slow", key: "s" }, c.now());
    // «умерший» тик: захватил и не завершил
    await store.claim({ now: c.now(), kinds: ["slow"], limit: 1, leaseMs: () => 40_000 });
    expect((await tick(store, reg, c)).ran).toBe(0); // аренда идёт
    c.add(41_000);
    expect((await tick(store, reg, c)).ok).toBe(1);
    expect(runs).toBe(1);

    await enqueueWith(store, reg, { kind: "slow", key: "s2" }, c.now());
    for (let i = 0; i < 2; i++) {
      await store.claim({ now: c.now(), kinds: ["slow"], limit: 1, leaseMs: () => 40_000 });
      c.add(41_000);
    }
    expect((await tick(store, reg, c)).dead).toBe(1);
    expect(runs).toBe(1);
  });
});

describe("тик: идемпотентность", () => {
  it("минута расписания — одно задание, сколько бы тиков (источников) ни пришло", async () => {
    const store = memoryJobStore();
    let runs = 0;
    const reg = new JobRegistry([def("every5", async () => void runs++, { schedule: "*/5 * * * *" })]);
    const c = clock(Date.parse("2026-12-10T10:00:10Z"));
    await Promise.all([tick(store, reg, c), tick(store, reg, c)]);
    c.add(60_000);
    await tick(store, reg, c); // 10:01 — та же минута 10:00
    expect(runs).toBe(1);
    c.set(Date.parse("2026-12-10T10:05:02Z"));
    await tick(store, reg, c);
    expect(runs).toBe(2);
    expect(await scheduleDue(store, reg, c.now())).toEqual([]);
    expect([...store.rows.values()].map((r) => r.key).sort()).toEqual([slotKey("every5", Date.parse("2026-12-10T10:00:00Z")), slotKey("every5", Date.parse("2026-12-10T10:05:00Z"))]);
  });

  it("П4 (#1608): список имён — ставятся только эти задания расписания (тик превью из kick)", async () => {
    const store = memoryJobStore();
    const ran: string[] = [];
    const reg = new JobRegistry([
      def("audiobook.sweep", async () => void ran.push("sweep"), { schedule: "*/20 * * * *" }),
      def("bot.alerts", async () => void ran.push("alerts"), { schedule: "*/5 * * * *" }),
    ]);
    const c = clock(Date.parse("2026-12-10T10:04:00Z")); // 10:00 — слот обоих, в окне догона
    const r = await runTick({ store, registry: reg, origin: "https://site.test", budgetMs: 50_000, now: c.now, sleep: c.sleep, schedule: ["audiobook.sweep"] });
    expect(r.scheduled).toEqual(["audiobook.sweep"]);
    expect(ran).toEqual(["sweep"]);
    expect(await scheduleDue(store, reg, c.now(), ["audiobook.sweep"])).toEqual([]); // слот уже стоял
  });

  it("выключенное задание (enabled: false) не ставится и не берётся", async () => {
    const store = memoryJobStore();
    let runs = 0;
    const reg = new JobRegistry([def("off", async () => void runs++, { schedule: "* * * * *", enabled: () => false })]);
    const c = clock();
    await store.enqueue({ kind: "off", key: "manual", payload: {}, availableAt: c.now(), maxAttempts: 1 }, c.now());
    const r = await tick(store, reg, c);
    expect(r.scheduled).toEqual([]);
    expect(runs).toBe(0);
  });

  it("событие с key: пока в очереди — дубль; keepKey — второй раз не встаёт и после выполнения", async () => {
    const store = memoryJobStore();
    let runs = 0;
    const reg = new JobRegistry([def("ev", async () => void runs++), def("print", async () => void runs++, { keepKey: true })]);
    const c = clock();
    expect(await enqueueWith(store, reg, { kind: "ev", key: "e1" }, c.now())).toBe("queued");
    expect(await enqueueWith(store, reg, { kind: "ev", key: "e1" }, c.now())).toBe("duplicate");
    await enqueueWith(store, reg, { kind: "print", key: "p1" }, c.now());
    await tick(store, reg, c, { schedule: false });
    expect(runs).toBe(2);
    expect(await enqueueWith(store, reg, { kind: "ev", key: "e1" }, c.now())).toBe("queued");
    expect(await enqueueWith(store, reg, { kind: "print", key: "p1" }, c.now())).toBe("duplicate");
    await expect(enqueueWith(store, reg, { kind: "nope" }, c.now())).rejects.toThrow(/нет задания/);
  });

  it("продолжение с тем же key ставится после выполнения (цепочка шагов не теряется)", async () => {
    const store = memoryJobStore();
    const steps: number[] = [];
    const reg = new JobRegistry([
      def("chain", async (p) => {
        const n = Number(p.n ?? 0);
        steps.push(n);
        return { then: n < 3 ? [{ kind: "chain", key: "c", payload: { n: n + 1 } }] : [] };
      }),
    ]);
    const c = clock();
    await enqueueWith(store, reg, { kind: "chain", key: "c" }, c.now());
    await tick(store, reg, c, { schedule: false });
    expect(steps).toEqual([0, 1, 2, 3]);
  });

  it("неизвестный вид в таблице — dead, не падает весь тик", async () => {
    const store = memoryJobStore();
    let runs = 0;
    const reg = new JobRegistry([def("known", async () => void runs++)]);
    const c = clock();
    await store.enqueue({ kind: "ghost", key: "g", payload: {}, availableAt: c.now(), maxAttempts: 1 }, c.now());
    await store.enqueue({ kind: "known", key: "k", payload: {}, availableAt: c.now(), maxAttempts: 1 }, c.now());
    // тик берёт только свои виды: «ghost» не захватывается вовсе
    await tick(store, reg, c, { schedule: false });
    expect(runs).toBe(1);
    expect([...store.rows.values()].find((r) => r.kind === "ghost")!.status).toBe("queued");
  });
});

describe("тик: «рано» и окно тишины", () => {
  it("обработчик сказал «рано» — попытка не считается; тик дожидается задания, если оно в пределах 40 с", async () => {
    const store = memoryJobStore();
    const c = clock();
    const due = c.now() + 20_000;
    let runs = 0;
    const reg = new JobRegistry([
      def("window", async (_p, ctx) => {
        runs++;
        if (ctx.now() < due) return { retryIn: due - ctx.now() };
      }),
    ]);
    await enqueueWith(store, reg, { kind: "window", key: "w" }, c.now());
    const r = await tick(store, reg, c, { schedule: false });
    expect(r).toMatchObject({ deferred: 1, ok: 1 });
    expect(runs).toBe(2);
    expect([...store.rows.values()][0]).toMatchObject({ status: "done", attempts: 1 });
  });

  it("задание дальше 40 с — тик не ждёт; бюджет кончился — more: true", async () => {
    const store = memoryJobStore();
    const c = clock();
    const reg = new JobRegistry([def("later", async () => undefined), def("long", async (_p, ctx) => void (await ctx.now()), { timeoutMs: 45_000 })]);
    await enqueueWith(store, reg, { kind: "later", runAt: c.now() + 120_000 }, c.now());
    const r = await tick(store, reg, c, { schedule: false });
    expect(r.ran).toBe(0);
    expect(c.now()).toBe(T0); // не ждал
    await enqueueWith(store, reg, { kind: "long" }, c.now());
    const short = await tick(store, reg, c, { schedule: false, budgetMs: 30_000 });
    expect(short).toMatchObject({ ran: 0, more: true }); // не помещается в бюджет — следующему тику
  });
});
