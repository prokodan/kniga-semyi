// #906 #907 (P1c): внешний пульс pg_cron и подключение лимитов базы. Чистая логика пульса, разбор bot_limits(),
// строки «Лимиты» в /status, тревоги 80 / 90 %, ручка /api/cron/pulse (доступ).
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import type { SupabaseClient } from "@supabase/supabase-js";
import { GET } from "@/app/api/cron/pulse/route";
import { evaluateAlerts } from "./alerts";
import { createOps } from "./ops";
import { evaluatePulse, PULSE, type KickStatus } from "./pulse";
import { statusText } from "./v2";

const MB = 1024 * 1024;
// 11:00 Алматы (06:00 UTC), понедельник
const NOW = new Date("2026-12-07T06:00:00Z");
const ago = (min: number) => new Date(NOW.getTime() - min * 60_000).toISOString();
const kick = (minAgo: number | null, over: Partial<NonNullable<KickStatus>> = {}): KickStatus => ({
  pg_cron: true,
  scheduled: true,
  last_run: minAgo === null ? null : { at: ago(minAgo), status: "succeeded" },
  ...over,
});
const base = { now: NOW, isProd: true, digestCron: { scheduled: true }, lastDigestAt: "2026-12-07T04:00:30Z" };

describe("evaluatePulse — pg_cron жив", () => {
  it("kick 3 минуты назад, сводка ушла — всё в порядке", () => {
    const r = evaluatePulse({ ...base, kick: kick(3) });
    expect(r).toMatchObject({ ok: true, issues: [], kick_age_min: 3, kick_scheduled: true, digest_late: false });
  });

  it("kick тихо дольше порога — тревога с числом минут", () => {
    const r = evaluatePulse({ ...base, kick: kick(PULSE.kickMaxMin + 5) });
    expect(r.ok).toBe(false);
    expect(r.issues.map((i) => i.key)).toEqual(["kick_stale"]);
    expect(r.issues[0]!.text).toContain("25 мин");
  });

  it("ровно на пороге — ещё не тревога", () => {
    expect(evaluatePulse({ ...base, kick: kick(PULSE.kickMaxMin) }).ok).toBe(true);
  });

  it("задание есть, запусков нет — тревога", () => {
    expect(evaluatePulse({ ...base, kick: kick(null) }).issues.map((i) => i.key)).toEqual(["kick_stale"]);
  });
});

describe("evaluatePulse — pg_cron умер или не настроен", () => {
  it("прод: задания нет — тревога; pg_cron выключен — тоже", () => {
    expect(evaluatePulse({ ...base, kick: kick(3, { scheduled: false }) }).issues.map((i) => i.key)).toEqual(["kick_missing"]);
    expect(evaluatePulse({ ...base, kick: { pg_cron: false } }).issues.map((i) => i.key)).toEqual(["kick_missing"]);
    expect(evaluatePulse({ ...base, kick: null }).issues.map((i) => i.key)).toEqual(["kick_missing"]);
  });

  it("staging: pg_cron может не быть — это не сбой", () => {
    expect(evaluatePulse({ ...base, isProd: false, kick: { pg_cron: false } }).ok).toBe(true);
  });
});

describe("evaluatePulse — сводка 09:00", () => {
  it("до 09:15 Алматы не проверяем", () => {
    const early = new Date("2026-12-07T04:10:00Z"); // 09:10
    const r = evaluatePulse({ ...base, now: early, kick: kick(3), lastDigestAt: "2026-12-06T04:00:00Z" });
    expect(r.digest_late).toBeNull();
    expect(r.ok).toBe(true);
  });

  it("после 09:15 вчерашней сводки мало — тревога; сегодняшняя — нет", () => {
    const late = evaluatePulse({ ...base, kick: kick(3), lastDigestAt: "2026-12-06T04:00:00Z" });
    expect(late.issues.map((i) => i.key)).toEqual(["digest_late"]);
    expect(late.digest_late).toBe(true);
    expect(evaluatePulse({ ...base, kick: kick(3) }).digest_late).toBe(false);
  });

  it("сводка выключена в 🔔 или задание не запланировано — молчим", () => {
    expect(evaluatePulse({ ...base, kick: kick(3), lastDigestAt: null, digestOn: false }).ok).toBe(true);
    expect(evaluatePulse({ ...base, kick: kick(3), lastDigestAt: null, digestCron: { scheduled: false } }).ok).toBe(true);
    expect(evaluatePulse({ ...base, kick: kick(3), lastDigestAt: null, digestCron: null }).ok).toBe(true);
  });

  it("две просрочки сразу — обе в списке; в тексте нет ПД (только числа и коды)", () => {
    const r = evaluatePulse({ ...base, kick: kick(90), lastDigestAt: null });
    expect(r.issues.map((i) => i.key)).toEqual(["kick_stale", "digest_late"]);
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

  it("верный секрет, базы нет — 503 «нет данных», а не «pg_cron мёртв»", async () => {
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
