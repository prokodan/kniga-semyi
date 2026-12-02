// #578: workflow voice-library — цикл «пачка за пачкой» по ответам ручки /api/voice/library (сеть — заглушка).
import { describe, expect, it } from "vitest";
import type { JobView } from "../lib/voice/library-job";
import { drive, line, summary, type DriveDeps } from "./voice-library-run";

const job = (p: Partial<JobView>): JobView => ({
  takes: 3,
  total: 118,
  ready: 30,
  full: 30,
  playable: 31,
  failed: 0,
  remaining: 88,
  takesTotal: 354,
  takesReady: 119,
  takesFailed: 0,
  status: "running",
  alive: true,
  voice: "Gacrux",
  model: "gemini-3.8-flash-tts",
  by: "workflow",
  started_at: "2026-12-02T20:00:00Z",
  updated_at: "2026-12-02T20:00:00Z",
  batches: 1,
  synthesized: 0,
  seconds: 0,
  usd_estimate: 0.0123,
  usd_usage: null,
  last_error: null,
  message: null,
  ...p,
});

function deps(replies: (() => { status: number; body: unknown })[]) {
  const calls: { method: string; url: string; auth: string | null }[] = [];
  const logs: string[] = [];
  const sleeps: number[] = [];
  let t = 0;
  const d: DriveDeps = {
    fetch: (async (url: string, init?: RequestInit) => {
      calls.push({ method: init?.method ?? "GET", url, auth: new Headers(init?.headers).get("authorization") });
      const r = replies[Math.min(calls.length - 1, replies.length - 1)]!();
      return new Response(JSON.stringify(r.body), { status: r.status });
    }) as typeof fetch,
    sleep: async (ms) => {
      sleeps.push(ms);
      t += ms;
    },
    log: (l) => logs.push(l),
    now: () => (t += 1000),
  };
  return { d, calls, logs, sleeps };
}

const O = { url: "https://staging.example/", secret: "s3cret", target: "staging" as const, maxMinutes: 45 };
const status = (p: Partial<JobView> = {}, extra: object = {}) => () => ({ status: 200, body: { ok: true, env: "staging", mode: "auto", job: job(p), ...extra } });

describe("#578 voice-library: цикл генерации", () => {
  it("первый вызов — новый запуск (start=1), дальше — продолжение; после падений — пауза; конец — «готово»", async () => {
    const { d, calls, logs, sleeps } = deps([
      status({ status: "none" }),
      status({ ready: 40, remaining: 78 }, { more: true, busy: false, backoff_ms: 0, batch: { synthesized: 15, failed: 0, limited: 0, ms: 41000 } }),
      status({ ready: 60, remaining: 58 }, { more: true, busy: false, backoff_ms: 15_000, batch: { synthesized: 9, failed: 3, limited: 0, ms: 30000 } }),
      status({ ready: 62, remaining: 56 }, { more: true, busy: false, backoff_ms: 60_000, batch: { synthesized: 4, failed: 0, limited: 1, ms: 9000 } }),
      status({ ready: 62, remaining: 56 }, { more: true, busy: true, backoff_ms: 0, batch: { synthesized: 0, failed: 0, limited: 0, ms: 0 } }),
      status({ ready: 118, full: 118, playable: 118, remaining: 0, status: "done", takesReady: 354 }, { more: false, busy: false, backoff_ms: 0, batch: { synthesized: 12, failed: 0, limited: 0, ms: 20000 } }),
    ]);
    const r = await drive(O, d);
    expect(r).toMatchObject({ ok: true, reason: null, calls: 5 });
    expect(calls[0]).toMatchObject({ method: "GET", url: "https://staging.example/api/voice/library", auth: "Bearer s3cret" });
    expect(calls[1]).toMatchObject({ method: "POST", url: "https://staging.example/api/voice/library?by=workflow&start=1" });
    expect(calls.slice(2).every((c) => c.method === "POST" && c.url.endsWith("?by=workflow"))).toBe(true);
    expect(sleeps).toEqual([15_000, 60_000, 10_000]); // после падений, после лимита провайдера в минуту, пока идёт чужая пачка
    expect(logs.join("\n")).toContain("лимит провайдера (429) — ждём минуту");
    expect(logs.at(-1)).toContain("готово 118 из 118 фраз · упало 0 · осталось 0 · звучит 118 · ≈ $0.0123");
    expect(logs.join("\n")).not.toContain("s3cret");
    expect(summary(O, r)).toContain("🟢 библиотека готова");
    expect(summary(O, r)).toContain("**118 из 118**");
  });

  it("часть дублей не синтезировалась — красный итог с числами", async () => {
    const { d } = deps([
      status(),
      status({ ready: 116, failed: 2, remaining: 0, status: "failed", takesFailed: 2, message: "Не синтезировались после 3 попыток: 2 дубл. у 2 фраз.", last_error: "HTTP 429" }, { more: false }),
    ]);
    const r = await drive(O, d);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain("Не синтезировались");
    expect(summary(O, r)).toContain("| Фраз упало (попытки исчерпаны) | 2 |");
    expect(summary(O, r)).toContain("HTTP 429");
  });

  it("не та база, заглушка ИИ, нет ручки, не тот секрет — понятная причина и ни одной пачки", async () => {
    for (const [reply, text] of [
      [() => ({ status: 200, body: { ok: true, env: "prod", mode: "auto", job: job({}) } }), "базой «prod»"],
      [() => ({ status: 200, body: { ok: true, env: "staging", mode: "mock", job: job({}) } }), "заглушки"],
      [() => ({ status: 404, body: {} }), "ещё нет ручки"],
      [() => ({ status: 401, body: { error: "forbidden" } }), "секрет не подошёл"],
      [() => ({ status: 503, body: { message: "CRON_SECRET не задан" } }), "CRON_SECRET не задан"],
    ] as const) {
      const { d, calls } = deps([reply]);
      const r = await drive(O, d);
      expect(r.ok).toBe(false);
      expect(r.reason).toContain(text);
      expect(calls.filter((c) => c.method === "POST")).toHaveLength(0);
    }
  });

  it("функция не ответила (таймаут 504) — повтор с того же места; пять раз подряд — стоп", async () => {
    const ok = deps([status(), () => ({ status: 504, body: {} }), status({ ready: 118, remaining: 0, status: "done" }, { more: false })]);
    const r = await drive(O, ok.d);
    expect(r.ok).toBe(true);
    expect(ok.calls[2]!.url).toContain("start=1"); // запуск ещё не подтверждён — снова start
    expect(ok.sleeps).toEqual([15_000]);

    const bad = deps([status(), () => ({ status: 500, body: { message: "internal" } })]);
    const r2 = await drive(O, bad.d);
    expect(r2).toMatchObject({ ok: false, calls: 5 });
    expect(r2.reason).toContain("не отвечает");
  });

  it("строка прогресса: факт по ai_usage важнее оценки", () => {
    expect(line(job({ usd_usage: 0.31 }))).toBe("готово 30 из 118 фраз · упало 0 · осталось 88 · звучит 31 · $0.3100");
    expect(line(job({}))).toBe("готово 30 из 118 фраз · упало 0 · осталось 88 · звучит 31 · ≈ $0.0123");
  });

  it("запуск «по одному дублю»: takes уходит в первый вызов; итог — сколько фраз уже звучит", async () => {
    const { d, calls } = deps([status(), status({ takes: 1, ready: 118, full: 30, playable: 118, remaining: 0, status: "done", message: "Готово по 1 дубл. на фразу." }, { more: false })]);
    const r = await drive({ ...O, takes: 1 }, d);
    expect(r.ok).toBe(true);
    expect(calls[1]!.url).toBe("https://staging.example/api/voice/library?by=workflow&start=1&takes=1");
    const md = summary(O, r);
    expect(md).toContain("| Фраз готово (по 1 дубл. — как просили) | **118 из 118** |");
    expect(md).toContain("| Фраз уже звучит из библиотеки (готов играющий дубль) | **118 из 118** |");
    expect(md).toContain("| Фраз со всеми тремя дублями | 30 из 118 |");
  });
});
