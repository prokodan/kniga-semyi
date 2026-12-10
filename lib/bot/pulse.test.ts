// #906 #907 #966: внешний пульс фона (тик из таблицы jobs) и подключение лимитов базы. Чистая логика пульса, разбор bot_limits(),
// строки «Лимиты» в /status, тревоги 80 / 90 %, ручка /api/cron/pulse (доступ).
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import type { SupabaseClient } from "@supabase/supabase-js";
import { GET } from "@/app/api/cron/pulse/route";
import { evaluateAlerts } from "./alerts";
import { createOps } from "./ops";
import { evaluatePulse, PULSE, type TickState } from "./pulse";
import { statusText } from "./v2";

const MB = 1024 * 1024;
// 11:00 Алматы (06:00 UTC), понедельник
const NOW = new Date("2026-12-07T06:00:00Z");
const ago = (min: number) => NOW.getTime() - min * 60_000;
const tick = (minAgo: number | null): TickState => ({ lastFinishedAt: minAgo === null ? null : ago(minAgo) });
const base = { now: NOW, tickRequired: true, digestScheduled: true, lastDigestAt: "2026-12-07T04:00:30Z" };

describe("evaluatePulse — тик жив (jobs_v2)", () => {
  it("задание выполнялось 3 минуты назад, сводка ушла — всё в порядке", () => {
    const r = evaluatePulse({ ...base, tick: tick(3) });
    expect(r).toMatchObject({ ok: true, issues: [], tick_age_min: 3, digest_scheduled: true, digest_late: false });
  });

  it("тик тих дольше порога — тревога с числом минут", () => {
    const r = evaluatePulse({ ...base, tick: tick(PULSE.tickMaxMin + 5) });
    expect(r.ok).toBe(false);
    expect(r.issues.map((i) => i.key)).toEqual(["tick_stale"]);
    expect(r.issues[0]!.text).toContain("25 мин");
  });

  it("ровно на пороге — ещё не тревога", () => {
    expect(evaluatePulse({ ...base, tick: tick(PULSE.tickMaxMin) }).ok).toBe(true);
  });

  it("заданий не было ни разу — тревога", () => {
    expect(evaluatePulse({ ...base, tick: tick(null) }).issues.map((i) => i.key)).toEqual(["tick_stale"]);
  });
});

describe("evaluatePulse — таблица jobs не читается или фон прежний", () => {
  it("jobs_v2 включён, таблицы нет / база не ответила — тревога (на любом окружении)", () => {
    const r = evaluatePulse({ ...base, tick: null });
    expect(r.issues.map((i) => i.key)).toEqual(["tick_stale"]);
    expect(r.issues[0]!.text).toContain("не читается");
    expect(r.tick_age_min).toBeNull();
  });

  it("jobs_v2 выключен — тик не обязателен, тревоги по нему нет", () => {
    expect(evaluatePulse({ ...base, tickRequired: false, tick: null }).ok).toBe(true);
    expect(evaluatePulse({ ...base, tickRequired: false, tick: tick(500) }).ok).toBe(true);
  });
});

describe("evaluatePulse — сводка 09:00", () => {
  it("до 09:15 Алматы не проверяем", () => {
    const early = new Date("2026-12-07T04:10:00Z"); // 09:10
    const r = evaluatePulse({ ...base, now: early, tick: { lastFinishedAt: early.getTime() - 60_000 }, lastDigestAt: "2026-12-06T04:00:00Z" });
    expect(r.digest_late).toBeNull();
    expect(r.ok).toBe(true);
  });

  it("после 09:15 вчерашней сводки мало — тревога; сегодняшняя — нет", () => {
    const late = evaluatePulse({ ...base, tick: tick(3), lastDigestAt: "2026-12-06T04:00:00Z" });
    expect(late.issues.map((i) => i.key)).toEqual(["digest_late"]);
    expect(late.issues[0]!.text).toContain("bot.digest");
    expect(late.digest_late).toBe(true);
    expect(evaluatePulse({ ...base, tick: tick(3) }).digest_late).toBe(false);
  });

  it("сводка выключена в 🔔 или не запланирована — молчим", () => {
    expect(evaluatePulse({ ...base, tick: tick(3), lastDigestAt: null, digestOn: false }).ok).toBe(true);
    expect(evaluatePulse({ ...base, tick: tick(3), lastDigestAt: null, digestScheduled: false }).ok).toBe(true);
  });

  it("две просрочки сразу — обе в списке; в тексте нет ПД (только числа и коды)", () => {
    const r = evaluatePulse({ ...base, tick: tick(90), lastDigestAt: null });
    expect(r.issues.map((i) => i.key)).toEqual(["tick_stale", "digest_late"]);
    expect(JSON.stringify(r)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}|https?:|@|token/i);
  });
});

describe("ручка /api/cron/pulse", () => {
  afterEach(() => vi.unstubAllEnvs());
  const call = (secret?: string) => GET(new Request("https://site.test/api/cron/pulse", { headers: secret ? { authorization: `Bearer ${secret}` } : {} }));

  it("без CRON_SECRET в окружении — 503", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect((await call("x")).status).toBe(503);
  });

  it("без секрета или с чужим — 401", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    expect((await call()).status).toBe(401);
    expect((await call("wrong")).status).toBe(401);
  });

  it("верный секрет, базы нет — 503 «нет данных», а не «тик мёртв»", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const res = await call("s3cret");
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ error: "no_data" });
  });
});

describe("лимиты базы: bot_limits() → /status и тревоги 80 / 90 %", () => {
  const dbWith = (rpc: () => Promise<{ data: unknown; error: { code?: string; message?: string } | null }>) => ({ rpc }) as unknown as SupabaseClient;

  it("разбор ответа функции, включая числа строкой (bigint из PostgREST)", async () => {
    const ops = createOps(dbWith(async () => ({ data: { db_bytes: 38 * MB, storage_bytes: String(248 * MB), buckets: { audio: 200 * MB } }, error: null })));
    expect(await ops.limits!()).toEqual({ dbBytes: 38 * MB, storageBytes: 248 * MB });
  });

  it("функции нет (PGRST202) — missing; другая ошибка — null", async () => {
    expect(await createOps(dbWith(async () => ({ data: null, error: { code: "PGRST202", message: "Could not find the function public.bot_limits" } }))).limits!()).toEqual({ missing: true });
    expect(await createOps(dbWith(async () => ({ data: null, error: { code: "57014", message: "timeout" } }))).limits!()).toBeNull();
  });

  const cfg = { dbBytes: 500 * MB, storageBytes: 1024 * MB };
  const alertsFor = (db: number, st: number) => evaluateAlerts({ now: NOW, limits: { dbBytes: db, storageBytes: st }, limitCfg: cfg });
  const status = (db: number, st: number) =>
    statusText({ now: NOW, health: null, mainHead: null, queue: null, ai: null, limits: { dbBytes: db, storageBytes: st }, limitCfg: cfg, alerts: alertsFor(db, st), lastDigestAt: null });

  it("ниже 80 % — строки лимитов есть, тревог нет", () => {
    expect(alertsFor(38 * MB, 248 * MB)).toEqual([]);
    const s = status(38 * MB, 248 * MB);
    expect(s).toContain("База");
    expect(s).toContain("Хранилище");
    expect(s).toContain("✅ Тревог нет");
  });

  it("80 % — оранжевая тревога, 90 % — красная критичная; хранилище считается отдельно", () => {
    const warn = alertsFor(400 * MB, 100 * MB);
    expect(warn).toHaveLength(1);
    expect(warn[0]).toMatchObject({ key: "db:80", critical: false });
    const crit = alertsFor(450 * MB, 950 * MB);
    expect(crit.map((a) => [a.key, a.critical])).toEqual([["db:90", true], ["storage:90", true]]);
    expect(status(450 * MB, 100 * MB)).toContain("🔴");
  });

  it("функции нет — /status подсказывает про миграцию, тревоги молчат", () => {
    const s = statusText({ now: NOW, health: null, mainHead: null, queue: null, ai: null, limits: { missing: true }, limitCfg: cfg, alerts: [], lastDigestAt: null });
    expect(s).toContain("нужна функция bot_limits()");
    expect(evaluateAlerts({ now: NOW, limits: { missing: true }, limitCfg: cfg })).toEqual([]);
  });
});

describe("тревога «сводка 09:00 не ушла» без pg_cron (#966)", () => {
  const late = { now: NOW, lastDigestAt: "2026-12-06T04:00:00Z", limitCfg: { dbBytes: 500 * MB, storageBytes: 1024 * MB } };

  it("задание bot.digest ведёт сводку (jobs_v2) — тревога есть, даже если pg_cron bot-digest снят", () => {
    const a = evaluateAlerts({ ...late, digestViaJobs: true, stats: { cron: { scheduled: false } } as never });
    expect(a.map((x) => x.key)).toEqual(["digest"]);
    expect(a[0]!.text).toContain("bot.digest");
    expect(a[0]!.text).not.toContain("pg_cron");
  });

  it("без jobs_v2 и без задания pg_cron — молчим, как раньше; сегодняшняя сводка — тоже молчим", () => {
    expect(evaluateAlerts({ ...late, stats: { cron: { scheduled: false } } as never })).toEqual([]);
    expect(evaluateAlerts({ ...late, digestViaJobs: true, lastDigestAt: "2026-12-07T04:00:30Z" })).toEqual([]);
  });
});
