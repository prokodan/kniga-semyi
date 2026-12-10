// Т7б (#907): пульс тика очереди jobs без pg_cron — чистая оценка, ручка /api/cron/pulse в режиме jobs_v2 и pulseSnapshot без
// функции cron_kick_status. Только числа и фиксированные тексты.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const state = vi.hoisted(() => ({
  jobsOn: true,
  jobs: null as { lastFinishedAt: number | null; ready: number; deadDay: number } | null,
  kick: undefined as unknown,
  db: true,
}));

vi.mock("@/lib/jobs/client", () => ({ jobsOn: () => state.jobsOn }));
vi.mock("@/lib/db", () => ({ getDbOrNull: () => (state.db ? ({} as never) : null) }));
vi.mock("@/lib/db/analytics", () => ({ analyticsRepo: () => null }));
vi.mock("@/lib/db/payments", () => ({ paymentsStore: () => null }));
vi.mock("@/lib/db/bot", () => ({
  botOpsData: () =>
    state.db
      ? {
          jobStats: async () => state.jobs,
          kickStatus: async () => state.kick,
          digestStats: async () => null,
        }
      : null,
  botStore: () => null,
}));

import { GET } from "@/app/api/cron/pulse/route";
import { pulseSnapshot } from "./index";
import { evaluateTickPulse, PULSE } from "./pulse";

const NOW = new Date("2026-12-10T12:00:00Z");
const minAgo = (m: number) => NOW.getTime() - m * 60_000;

describe("evaluateTickPulse", () => {
  it("порог — 2 часа", () => expect(PULSE.tickMaxMin).toBe(120));

  it("задания выполнялись недавно и ровно на пороге — всё в порядке", () => {
    expect(evaluateTickPulse({ lastFinishedAt: minAgo(3) }, NOW)).toEqual({ issue: null, age: 3 });
    expect(evaluateTickPulse({ lastFinishedAt: minAgo(PULSE.tickMaxMin) }, NOW)).toEqual({ issue: null, age: 120 });
  });

  it("тишина дольше 2 часов — tick_silent с числом минут", () => {
    const r = evaluateTickPulse({ lastFinishedAt: minAgo(121) }, NOW);
    expect(r.age).toBe(121);
    expect(r.issue).toEqual({ key: "tick_silent", text: "Тик /api/cron/tick: заданий не выполнялось 121 мин (норма — раз в 5 мин, порог 120)" });
  });

  it("20–120 минут — не тревога (раньше порог был 20 минут)", () => {
    expect(evaluateTickPulse({ lastFinishedAt: minAgo(45) }, NOW).issue).toBeNull();
  });

  it("заданий не было никогда — тревога; очередь не читается — отдельная причина; время из будущего — 0 мин", () => {
    expect(evaluateTickPulse({ lastFinishedAt: null }, NOW).issue?.text).toContain("ни разу");
    expect(evaluateTickPulse(null, NOW).issue?.key).toBe("tick_unreadable");
    expect(evaluateTickPulse({ lastFinishedAt: NOW.getTime() + 60_000 }, NOW)).toEqual({ issue: null, age: 0 });
  });
});

describe("/api/cron/pulse при jobs_v2: без pg_cron", () => {
  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    vi.stubEnv("VERCEL_ENV", "production");
    Object.assign(state, { jobsOn: true, db: true, kick: undefined, jobs: { lastFinishedAt: Date.now() - 4 * 60_000, ready: 1, deadDay: 0 } });
  });
  afterEach(() => vi.unstubAllEnvs());
  const call = () => GET(new Request("https://site.test/api/cron/pulse", { headers: { authorization: "Bearer s3cret" } }));

  it("функции cron_kick_status нет, тик свежий — 200 ok (раньше было 503 «нет данных»)", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, issues: [], tick_age_min: 4, jobs_ready: 1, jobs_dead_day: 0 });
  });

  it("pg_cron снят совсем, тик молчит больше 2 часов — ok: false и tick_silent", async () => {
    state.kick = { pg_cron: false };
    state.jobs = { lastFinishedAt: Date.now() - 3 * 3_600_000, ready: 4, deadDay: 0 };
    const body = await (await call()).json();
    expect(body.ok).toBe(false);
    expect(body.issues.map((i: { key: string }) => i.key)).toEqual(["tick_silent"]);
    expect(body.tick_age_min).toBe(180);
    expect(JSON.stringify(body)).not.toMatch(/token|family|семь/i);
  });

  it("очередь не читается — tick_unreadable, но не 503", async () => {
    state.jobs = null;
    const res = await call();
    expect(res.status).toBe(200);
    expect((await res.json()).issues.map((i: { key: string }) => i.key)).toEqual(["tick_unreadable"]);
  });

  it("базы нет — 503 «нет данных»", async () => {
    state.db = false;
    expect((await call()).status).toBe(503);
  });

  it("jobs_v2 выключен: функции нет — по-прежнему 503 «нет данных», а не проверка тика", async () => {
    state.jobsOn = false;
    const res = await call();
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ error: "no_data" });
  });
});

describe("pulseSnapshot: kickOptional", () => {
  beforeEach(() => {
    vi.stubEnv("VERCEL_ENV", "production");
    Object.assign(state, { db: true, kick: undefined });
  });
  afterEach(() => vi.unstubAllEnvs());

  it("без опции функции нет → null; с опцией → снимок без kick_missing (на проде тоже)", async () => {
    expect(await pulseSnapshot(NOW)).toBeNull();
    const snap = await pulseSnapshot(NOW, { kickOptional: true });
    expect(snap).toMatchObject({ ok: true, issues: [], env: "production", kick_scheduled: false });
  });

  it("функция есть и pg_cron не запланирован — на проде по-прежнему kick_missing (опция ничего не прячет)", async () => {
    state.kick = { pg_cron: false };
    expect((await pulseSnapshot(NOW, { kickOptional: true }))!.issues.map((i) => i.key)).toEqual(["kick_missing"]);
  });
});
