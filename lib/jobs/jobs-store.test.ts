// А2б: одна и та же проверка трёх реализаций очереди — в памяти, прямой Postgres (`for update skip locked`, PGlite на
// всех миграциях) и порт PostgREST lib/db/jobs.ts (сравнение-и-замена; в тесте — подмножество supabase-js над PGlite).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { restJobStore } from "@/lib/db/jobs";
import { memoryJobStore } from "./memory-store";
import { sqlJobStore } from "./sql-store";
import { pgRest } from "./testing/pg-rest";
import type { EnqueueRow, JobStore } from "./types";

let pg: PGlite;

beforeAll(async () => {
  pg = new PGlite();
  await pg.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await pg.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) await pg.exec(readFileSync(path.join(dir, f), "utf8"));
}, 120_000);

const T0 = Date.parse("2026-12-10T10:00:00Z");
const row = (key: string, o: Partial<EnqueueRow> = {}): EnqueueRow => ({ kind: "a", key, payload: { n: 1 }, availableAt: T0, maxAttempts: 3, ...o });
const lease = () => 60_000;

const stores: [string, () => Promise<JobStore>][] = [
  ["память", async () => memoryJobStore()],
  [
    "Postgres (skip locked)",
    async () => {
      await pg.exec("delete from jobs");
      return sqlJobStore(pg);
    },
  ],
  [
    "PostgREST (lib/db/jobs.ts)",
    async () => {
      await pg.exec("delete from jobs");
      return restJobStore(pgRest(pg) as unknown as SupabaseClient);
    },
  ],
];

describe.each(stores)("очередь jobs: %s", (_name, make) => {
  let s: JobStore;
  beforeEach(async () => {
    s = await make();
  });

  it("таблица: grant service_role и RLS включён", async () => {
    const { rows } = await pg.query<{ rls: boolean; grant: boolean }>(
      "select relrowsecurity as rls, has_table_privilege('service_role', 'public.jobs', 'select,insert,update,delete') as grant from pg_class where relname = 'jobs'",
    );
    expect(rows[0]).toEqual({ rls: true, grant: true });
  });

  it("идемпотентность: тот же key, пока задание живо, — дубль; освобождённый key — встаёт снова", async () => {
    expect(await s.enqueue(row("k"), T0)).toBe("queued");
    expect(await s.enqueue(row("k"), T0)).toBe("duplicate");
    const [j] = await s.claim({ now: T0, kinds: ["a"], limit: 5, leaseMs: lease });
    expect(await s.enqueue(row("k"), T0)).toBe("duplicate"); // идёт
    expect(await s.complete(j!, { now: T0 + 1, freeKey: true })).toBe(true);
    expect(await s.enqueue(row("k"), T0 + 2)).toBe("queued");
  });

  it("минута расписания (key не освобождается) — второй раз не встаёт и после выполнения", async () => {
    await s.enqueue(row("cron:x:2026-12-10T10:00"), T0);
    const [j] = await s.claim({ now: T0, kinds: ["a"], limit: 1, leaseMs: lease });
    await s.complete(j!, { now: T0, freeKey: false });
    expect(await s.enqueue(row("cron:x:2026-12-10T10:00"), T0 + 60_000)).toBe("duplicate");
  });

  it("kindStats: в очереди / в работе по виду, возраст самого старого, dead за сутки; чужие виды не считаются", async () => {
    const empty = await s.kindStats("a", T0);
    expect(empty).toEqual({ pending: 0, oldestPendingMin: null, deadDay: 0 });
    await s.enqueue(row("old"), T0);
    await s.enqueue(row("new", { availableAt: T0 + 10 * 60_000 }), T0 + 30 * 60_000);
    await s.enqueue(row("other", { kind: "b" }), T0);
    expect(await s.kindStats("a", T0 + 90 * 60_000)).toEqual({ pending: 2, oldestPendingMin: 90, deadDay: 0 });
    const [j] = await s.claim({ now: T0, kinds: ["a"], limit: 1, leaseMs: lease }); // идёт — всё ещё «в очереди или в работе»
    expect((await s.kindStats("a", T0 + 90 * 60_000)).pending).toBe(2);
    expect(await s.dead(j!, { now: T0 + 91 * 60_000, error: "x", freeKey: false })).toBe(true);
    expect(await s.kindStats("a", T0 + 92 * 60_000)).toEqual({ pending: 1, oldestPendingMin: 62, deadDay: 1 });
    expect((await s.kindStats("a", T0 + 26 * 3600_000)).deadDay).toBe(0); // старше суток — не считаем
  });

  it("захват без двойной обработки: два захвата разом делят задания, пересечений нет", async () => {
    for (let i = 0; i < 6; i++) await s.enqueue(row(`k${i}`, { availableAt: T0 + i }), T0);
    const [a, b] = await Promise.all([
      s.claim({ now: T0 + 10, kinds: ["a"], limit: 4, leaseMs: lease }),
      s.claim({ now: T0 + 10, kinds: ["a"], limit: 4, leaseMs: lease }),
    ]);
    const ids = [...a, ...b].map((j) => j.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(6);
    expect(await s.claim({ now: T0 + 10, kinds: ["a"], limit: 4, leaseMs: lease })).toEqual([]);
    expect([...a, ...b].every((j) => j.attempts === 1 && j.status === "running" && j.lockedBy)).toBe(true);
  });

  it("захват: не раньше available_at и только своих видов; по порядку времени", async () => {
    await s.enqueue(row("late", { availableAt: T0 + 60_000 }), T0);
    await s.enqueue(row("other", { kind: "b" }), T0);
    await s.enqueue(row("second", { availableAt: T0 + 2 }), T0);
    await s.enqueue(row("first", { availableAt: T0 + 1 }), T0);
    const got = await s.claim({ now: T0 + 10, kinds: ["a"], limit: 5, leaseMs: lease });
    expect(got.map((j) => j.key)).toEqual(["first", "second"]);
    expect(await s.nextAt(["a"], T0)).toBe(T0 + 60_000);
    expect(await s.nextAt(["zzz"], T0)).toBeNull();
  });

  it("аренда: пока идёт — не взять; истекла — берёт другой, старый владелец уже ничего не меняет", async () => {
    await s.enqueue(row("k"), T0);
    const [old] = await s.claim({ now: T0, kinds: ["a"], limit: 1, leaseMs: lease });
    expect(await s.claim({ now: T0 + 59_000, kinds: ["a"], limit: 1, leaseMs: lease })).toEqual([]);
    const [fresh] = await s.claim({ now: T0 + 61_000, kinds: ["a"], limit: 1, leaseMs: lease });
    expect(fresh!.id).toBe(old!.id);
    expect(fresh!.attempts).toBe(2);
    expect(await s.complete(old!, { now: T0 + 62_000, freeKey: true })).toBe(false);
    expect(await s.retry(old!, { now: T0 + 62_000, at: T0, count: true })).toBe(false);
    expect(await s.complete(fresh!, { now: T0 + 62_000, freeKey: true })).toBe(true);
  });

  it("повтор: ошибка — попытка засчитана; «рано» — попытка возвращается; dead — в статистике по видам", async () => {
    await s.enqueue(row("k"), T0);
    let [j] = await s.claim({ now: T0, kinds: ["a"], limit: 1, leaseMs: lease });
    expect(await s.retry(j!, { now: T0, at: T0 + 30_000, error: "internal: x", count: true })).toBe(true);
    expect(await s.claim({ now: T0 + 29_000, kinds: ["a"], limit: 1, leaseMs: lease })).toEqual([]);
    [j] = await s.claim({ now: T0 + 30_000, kinds: ["a"], limit: 1, leaseMs: lease });
    expect(j!.attempts).toBe(2);
    expect(await s.retry(j!, { now: T0 + 30_000, at: T0 + 31_000, count: false })).toBe(true);
    [j] = await s.claim({ now: T0 + 31_000, kinds: ["a"], limit: 1, leaseMs: lease });
    expect(j!.attempts).toBe(2); // «рано» не съело попытку
    expect(await s.dead(j!, { now: T0 + 32_000, error: "internal: y", freeKey: true })).toBe(true);
    const st = await s.stats(T0 + 33_000);
    expect(st).toMatchObject({ ready: 0, running: 0, deadDay: 1, deadKinds: { a: 1 }, lastFinishedAt: T0 + 32_000 });
    expect(await s.enqueue(row("k"), T0 + 40_000)).toBe("queued"); // dead освободил key события
  });

  it("статистика: готовые, отложенные, старейшее ожидание", async () => {
    await s.enqueue(row("r1", { availableAt: T0 - 5 * 60_000 }), T0 - 5 * 60_000);
    await s.enqueue(row("r2"), T0);
    await s.enqueue(row("d1", { availableAt: T0 + 60_000 }), T0);
    const st = await s.stats(T0);
    expect(st).toMatchObject({ ready: 2, delayed: 1, running: 0, oldestReadyMin: 5, deadDay: 0, doneDay: 0, lastFinishedAt: null });
  });

  it("очистка: выполненные старше срока своего вида, упавшие — старше своего", async () => {
    for (const [key, kind] of [["x1", "a"], ["x2", "b"], ["x3", "a"]] as const) await s.enqueue(row(key, { kind }), T0);
    const got = await s.claim({ now: T0, kinds: ["a", "b"], limit: 5, leaseMs: lease });
    for (const j of got) {
      if (j.key === "x3") await s.dead(j, { now: T0, error: "e", freeKey: true });
      else await s.complete(j, { now: T0, freeKey: true });
    }
    // a — хранить 1 мин (прошло 2), остальные — 1 ч; упавшие — 1 ч
    expect(await s.cleanup({ doneBefore: { a: T0 + 60_000, default: T0 - 3600_000 }, deadBefore: T0 - 3600_000, limit: 10 })).toBe(1);
    const st = await s.stats(T0 + 120_000);
    expect(st.doneDay).toBe(1); // осталась b
    expect(st.deadDay).toBe(1);
    expect(await s.cleanup({ doneBefore: { default: T0 + 1 }, deadBefore: T0 + 1, limit: 10 })).toBe(2);
  });
});
