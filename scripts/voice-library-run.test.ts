// #578: workflow voice-library — цикл «пачка за пачкой» по ответам ручки /api/voice/library (сеть — заглушка).
import { describe, expect, it } from "vitest";
import type { JobView } from "../lib/voice/library-job";
import { checkSummary, checksMd, drive, driveCheck, driveJudge, judgesMd, judgeSummary, line, readHashes, summary, type DriveDeps } from "./voice-library-run";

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

describe("Г2 voice-library: проверка по языкам", () => {
  it("Summary генерации — таблица по языкам: с 1-го раза / после повтора / не прошли", () => {
    const md = summary(O, { ok: true, reason: null, calls: 3, job: job({ status: "done", checks: { en: { phrases: 228, okFirst: 220, okRetry: 6, failed: 2, listen: 3, pending: 0, takesOk: 680, takesFailed: 4, takesListen: 5 } } }) });
    expect(md).toMatch(/Автопроверка дублей/);
    expect(md).toMatch(/\| en \| 228 \| 220 \| 6 \| \*\*2\*\* \| 3 \| 0 \| 0 \| 680 \/ 4 \/ 5 \|/);
    expect(checksMd(undefined)).toEqual([]);
  });

  it("только проверка: пачки по хэшам, пока в части есть непроверенные; итог складывается", async () => {
    const check = (left: number, checked: number) => () => ({
      status: 200,
      body: { ok: true, check: { checked, left, unknown: 0, ms: 1000, failed: left ? [] : [{ ref: "kk:A1", lang: "kk", hash: "abc", reason: "язык: ru вместо kk" }], byLang: { kk: { takes: 2, ok: 1, fail: 1, error: 0, unchecked: left } } } },
    });
    const { d, calls } = deps([status(), check(1, 1), check(0, 1)]);
    const r = await driveCheck({ ...O, hashes: ["a".repeat(64), "b".repeat(64)] }, d);
    expect(r.ok).toBe(true);
    expect(r.checked).toBe(2);
    expect(r.byLang.kk).toMatchObject({ takes: 2, ok: 1, fail: 1 });
    expect(calls[1]!.url).toMatch(/mode=check/);
    const md = checkSummary({ target: "staging", source: "дубли прода (kk)" }, r);
    expect(md).toMatch(/\| kk \| 2 \| 1 \| \*\*1\*\* \|/);
    expect(md).toMatch(/kk:A1/);
  });

  it("только проверка: адрес отвечает не той базой — отказ без вызовов проверки", async () => {
    const { d, calls } = deps([() => ({ status: 200, body: { ok: true, env: "prod", mode: "auto", job: job({}) } })]);
    const r = await driveCheck({ ...O }, d);
    expect(r.ok).toBe(false);
    expect(calls).toHaveLength(1);
  });
});

describe("А5 voice-library: refs — озвучить только названные фразы", () => {
  it("каждый вызов пачки несёт refs: ни одна пачка не уходит по всей библиотеке", async () => {
    const { d, calls } = deps([
      status({ status: "none" }),
      status({ remaining: 1 }, { more: true, busy: false, backoff_ms: 0, batch: { synthesized: 15, failed: 0, limited: 0, ms: 41000 } }),
      status({ remaining: 0, status: "done" }, { more: false, busy: false, backoff_ms: 0, batch: { synthesized: 1, failed: 0, limited: 0, ms: 9000 } }),
    ]);
    const r = await drive({ ...O, refs: ["-tr", "tr:hardship-06"] }, d);
    expect(r.ok).toBe(true);
    const posts = calls.slice(1).filter((c) => /by=workflow/.test(c.url));
    expect(posts.length).toBeGreaterThanOrEqual(2);
    for (const c of posts) expect(new URL(c.url).searchParams.get("refs")).toBe("-tr,tr:hardship-06");
  });
});

describe("Г4 voice-library: только оценка «звучит как носитель»", () => {
  const lj = (p: object) => ({ takes: 2, judged: 2, sum: 5, low: 1, error: 0, unjudged: 0, ...p });
  const reply = (p: object) => () => ({
    status: 200,
    body: { ok: true, env: "staging", mode: "auto", judge: { judged: 0, left: 0, byLang: {}, worst: [], unknown: 0, ms: 100, ...p } },
  });

  it("пачками до left = 0; в отчёте — средняя, ≤ 3 и худшие фразы языка с текстом и проблемами", async () => {
    const worst = [
      { ref: "en:A1", lang: "en", hash: "aaaaaaaaaaaa", text: "Where were you born?", native: 1, issues: ["не тот язык"], notes: "Russian" },
      { ref: "en:A2", lang: "en", hash: "bbbbbbbbbbbb", text: "Take your time.", native: 4, issues: [], notes: "" },
    ];
    const { d, calls } = deps([status(), reply({ judged: 1, left: 1 }), reply({ judged: 1, left: 0, byLang: { en: lj({}) }, worst })]);
    const r = await driveJudge({ ...O, langs: ["en"] }, d);
    expect(r.ok).toBe(true);
    expect(r.judged).toBe(2);
    expect(calls[1]!.url).toMatch(/mode=judge&langs=en$/);
    const md = judgeSummary({ target: "staging", source: "библиотека (en)" }, r);
    expect(md).toMatch(/\| en \| 2 \| 2 \| 2\.50 \| \*\*1\*\* \| 0 \| 0 \|/);
    expect(md).toMatch(/en: 2 худших/);
    expect(md).toMatch(/\| en:A1 \| Where were you born\? \| 1 \| не тот язык — Russian \|/);
  });

  it("судья недоступен 3 раза подряд — 🔴 с причиной; заглушка ИИ на сайте — отказ", async () => {
    const { d } = deps([status(), reply({ judged: 0, left: 5, down: true, last_error: "ai_unavailable: voice_judge" })]);
    const r = await driveJudge({ ...O }, d);
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/судья недоступен.*ai_unavailable/);
    const mock = deps([() => ({ status: 200, body: { ok: true, env: "staging", mode: "mock", job: job({}) } })]);
    expect((await driveJudge({ ...O }, mock.d)).reason).toMatch(/заглушки/);
  });

  it("таблица в Summary генерации — только когда есть оценки; файл хэшей — по строке, без мусора и повторов", () => {
    expect(judgesMd(undefined)).toEqual([]);
    expect(judgesMd({ en: lj({ judged: 0, sum: 0, low: 0, unjudged: 2 }) })).toEqual([]);
    expect(judgesMd({ en: lj({}) }).join("\n")).toMatch(/\| en \| 2 \| 2 \| 2\.50 \| \*\*1\*\* \| 0 \|/);
    const h = "a".repeat(64);
    expect(readHashes(`# плохой набор\n${h}\n${h.toUpperCase()}  # повтор\nмусор\n\n${"b".repeat(64)}`)).toEqual([h, "b".repeat(64)]);
  });
});
