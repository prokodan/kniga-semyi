// П1 (волна П, флаг audiobook_v1) — без ffmpeg: бюджет провайдера = пауза до следующих суток UTC (#1596), квота занята живым
// интервью и отказ провайдера (#1609), главы A после смены версии (#1602), сторож без голодания и главы B без клипов (#1601).
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { EDITION_PROFILES } from "@/content/editions";
import type { EnqueueSpec } from "@/lib/jobs/types";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { buildStepA, chapterSkeletonA, chapterSigA, NarratorUnavailableError, PARA_FAIL_MAX, type BuildADeps, type StepAResult } from "./build-a";
import { chapterNoclip, chapterSkeleton } from "./build-b";
import { BUSY_PAUSE_MS, MemoryTtsBudgetStore, msToNextUtcDay, type Gate } from "./budget";
import type { TrackBPlan } from "./plan";
import { MemoryAudiobookStore } from "./store";
import { SWEEP_REFRESH_MS, sweepAudiobooks } from "./sweep";
import { audiobookBudget, PROVIDER_BUDGET } from "./synth";
import { planTrackA, type SourceSection, type TrackAPlan } from "./text";

const FAM = "22222222-2222-4222-8222-222222222222";
const std = EDITION_PROFILES.standard.chapters;
const sec = (paras: string[]): SourceSection => ({ title: null, pieces: paras.map((text) => ({ kind: "para" as const, text })) });
const book = () => new Map<string, SourceSection[]>([[std[0]!.blocks[0]!, [sec(["Первый абзац.", "Второй абзац."])]]]);

function deps(o: { synth: BuildADeps["synth"]; gate?: () => Gate; exhausted?: () => void; fail?: BuildADeps["fail"] }): BuildADeps & { store: MemoryAudiobookStore } {
  return {
    store: new MemoryAudiobookStore(),
    files: new MemoryObjectStore(),
    text: async (row) => ({ plan: planTrackA(std, book(), row.lang), gender: null, speak: (t) => t }),
    voice: async () => "Gacrux",
    synth: o.synth,
    budget: { check: async () => (o.gate ? o.gate() : { ok: true }), spend: async () => undefined, providerExhausted: async () => void o.exhausted?.() },
    now: () => Date.now(),
    deadline: Date.now() + 60_000,
    fail: o.fail ?? null,
  };
}

async function confirmed(d: { store: MemoryAudiobookStore }) {
  const { row } = await d.store.ensure({ family_id: FAM, lang: "ru", track: "A", status: "queued" });
  await d.store.update(FAM, row.id, { confirmed_at: new Date().toISOString() });
  return row.id;
}

describe("П1 #1596 · бюджет провайдера исчерпан", () => {
  it("пауза до следующих суток UTC, без счёта неудачи и без failed; одна тревога", async () => {
    let alerts = 0;
    const d = deps({ synth: async () => Promise.reject(new NarratorUnavailableError("budget")), exhausted: () => alerts++ });
    const id = await confirmed(d);
    const before = Date.now();
    const r = await buildStepA(d, FAM, id);
    expect(r).toMatchObject({ state: "paused", note: { pause: "provider_budget" } });
    expect("fail" in r && r.fail).toBeFalsy();
    const ms = (r as Extract<StepAResult, { state: "paused" }>).retryInMs;
    expect(Math.abs(ms - msToNextUtcDay(new Date(before)))).toBeLessThan(5_000);
    expect((await d.store.get(FAM, id))!).toMatchObject({ status: "building", error: null });
    expect(alerts).toBe(1);
  });

  it("причины роутера «бюджет дня / месяца / квота» — это бюджет провайдера, прочие — нет", () => {
    expect(PROVIDER_BUDGET.test("бюджет дня $5 исчерпан")).toBe(true);
    expect(PROVIDER_BUDGET.test("бюджет месяца $50")).toBe(true);
    expect(PROVIDER_BUDGET.test("квота 10/10")).toBe(true);
    expect(PROVIDER_BUDGET.test("HTTP 503")).toBe(false);
  });

  it("тревога «бюджет провайдера» — одна в сутки UTC", async () => {
    const sent: string[] = [];
    const b = audiobookBudget({ store: new MemoryTtsBudgetStore(), now: () => new Date("2026-12-19T10:00:00Z"), alert: async (t) => void sent.push(t) });
    await b.providerExhausted!();
    await b.providerExhausted!();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatch(/следующих суток UTC/);
  });
});

describe("П1 #1609 · квота, отказ провайдера", () => {
  it("квота занята живым интервью — пауза без синтеза и без неудачи", async () => {
    const synth = vi.fn();
    const d = deps({ synth, gate: () => ({ ok: false, why: "busy", retryInMs: BUSY_PAUSE_MS }) });
    const id = await confirmed(d);
    const r = await buildStepA(d, FAM, id);
    expect(r).toMatchObject({ state: "paused", retryInMs: BUSY_PAUSE_MS, note: { pause: "busy" } });
    expect(synth).not.toHaveBeenCalled();
    expect((await d.store.get(FAM, id))!.status).toBe("building");
  });

  it("провайдер недоступен подряд — паузы со счётом, после лимита failed synth:unavailable", async () => {
    const d = deps({ synth: async () => Promise.reject(new NarratorUnavailableError("unavailable")) });
    const id = await confirmed(d);
    let cur: BuildADeps = d;
    let last: StepAResult | null = null;
    let pauses = 0;
    for (let i = 0; i < 20; i++) {
      last = await buildStepA(cur, FAM, id);
      if (last.state !== "paused") break;
      pauses++;
      cur = { ...cur, fail: ("fail" in last && last.fail) || null };
    }
    expect(pauses).toBe(PARA_FAIL_MAX.unavailable! - 1);
    expect(last).toMatchObject({ state: "failed" });
    expect((await d.store.get(FAM, id))!).toMatchObject({ status: "failed", error: "synth:unavailable" });
  });
});

describe("П1 #1602 · главы A после смены версии", () => {
  const plan = (chs: { id: string; paras: string[] }[]): TrackAPlan => ({
    lang: "ru",
    chars: 0,
    chapters: chs.map((c, i) => ({ n: i + 1, id: c.id, blocks: [c.id], label: `Глава ${i + 1}`, paras: c.paras, intro: 1 })),
  });
  const done = (p: TrackAPlan) => chapterSkeletonA({ chapters: [] }, p).chapters.map((c) => ({ ...c, done: true, m4a: `x/${c.n}.m4a` }));

  it("апгрейд: готовые главы с тем же составом остаются, новая — заново", () => {
    const p1 = plan([{ id: "roots", paras: ["Глава 1.", "А"] }, { id: "legacy", paras: ["Глава 2.", "Б"] }]);
    const p2 = plan([{ id: "roots", paras: ["Глава 1.", "А"] }, { id: "legacy", paras: ["Глава 2.", "Б"] }, { id: "family_voices", paras: ["Глава 3.", "В"] }]);
    const sk = chapterSkeletonA({ chapters: done(p1) }, p2);
    expect(sk.changed).toBe(true);
    expect(sk.chapters.map((c) => c.done)).toEqual([true, true, false]);
    expect(sk.chapters[2]!.sig).toBe(chapterSigA(p2.chapters[2]!));
  });

  it("изменённая глава — заново; без изменений — как есть", () => {
    const p1 = plan([{ id: "roots", paras: ["Глава 1.", "А"] }]);
    const d1 = done(p1);
    expect(chapterSkeletonA({ chapters: d1 }, p1)).toEqual({ chapters: d1, changed: false });
    const sk = chapterSkeletonA({ chapters: d1 }, plan([{ id: "roots", paras: ["Глава 1.", "А, исправлено"] }]));
    expect(sk.chapters.map((c) => c.done)).toEqual([false]);
  });

  it("возврат доплаты: лишние главы уходят, готовые остаются", () => {
    const p2 = plan([{ id: "roots", paras: ["Глава 1.", "А"] }, { id: "family_voices", paras: ["Глава 2.", "В"] }]);
    const sk = chapterSkeletonA({ chapters: done(p2) }, plan([{ id: "roots", paras: ["Глава 1.", "А"] }]));
    expect(sk).toMatchObject({ changed: true });
    expect(sk.chapters.map((c) => [c.id, c.done])).toEqual([["roots", true]]);
  });

  it("старые строки без отпечатков: тот же список глав — как есть", () => {
    const p1 = plan([{ id: "roots", paras: ["Глава 1.", "А"] }]);
    const legacy = done(p1).map(({ sig: _s, ...c }) => (void _s, c));
    expect(chapterSkeletonA({ chapters: legacy }, p1)).toEqual({ chapters: legacy, changed: false });
  });
});

describe("П1 #1601 · сторож", () => {
  const planB = (intro: string[], question: string[]): TrackBPlan => ({
    lang: "ru",
    answers: 1,
    chapters: [{ n: 1, id: "roots", blocks: ["roots"], label: "Глава 1.", intro, items: [{ storyId: FAM, lang: "ru", question, answers: [{ path: `${FAM}/a/0.webm`, part: 0, storyId: FAM, durationSec: 5 }] }] }],
  });

  it("noclip: сколько клипов библиотеки не хватает главе", async () => {
    const p = planB(["Глава первая."], ["Где вы родились?"]);
    expect(await chapterNoclip(p.chapters[0]!, "ru", async () => false)).toBe(2);
    expect(await chapterNoclip(p.chapters[0]!, "ru", async (t) => t[0] === "Глава первая.")).toBe(1);
    expect(await chapterNoclip(p.chapters[0]!, "ru", async () => true)).toBe(0);
  });

  it("готовые A не забивают круг сверки: пропущенные сдвигаются, B дальше в очереди сверяется", async () => {
    const store = new MemoryAudiobookStore();
    const old = new Date(Date.now() - 2 * SWEEP_REFRESH_MS).toISOString();
    for (let i = 0; i < 25; i++) {
      const r = (await store.ensure({ family_id: crypto.randomUUID(), lang: "ru", track: "A", status: "ready" })).row;
      store.rows.get(r.id)!.updated_at = old;
    }
    const b = (await store.ensure({ family_id: FAM, lang: "ru", track: "B", status: "ready" })).row;
    store.rows.get(b.id)!.updated_at = new Date(Date.parse(old) + 1000).toISOString();
    const p1 = planB(["Глава первая."], []);
    const plans: string[] = [];
    const deps = { store, region: null, flagOn: async () => true, plan: async (r: { id: string }) => (plans.push(r.id), p1), enqueue: async () => "queued" as const, jobKind: "audiobook.build", jobKey: (id: string) => id, clipReady: async () => true };
    await sweepAudiobooks({ ...deps, now: Date.now() });
    expect(plans).toEqual([]); // первые 20 — A
    await sweepAudiobooks({ ...deps, now: Date.now() + 2 * SWEEP_REFRESH_MS });
    expect(plans).toContain(b.id); // A сдвинуты — B дошла до сверки
  });

  it("глава B звучала без клипов, теперь клипы есть (голос перенесли) — глава снова «не готова», строка в очередь", async () => {
    const store = new MemoryAudiobookStore();
    const row = (await store.ensure({ family_id: FAM, lang: "ru", track: "B", status: "ready" })).row;
    const p = planB(["Глава первая."], ["Где вы родились?"]);
    const chapters = chapterSkeleton({ chapters: [] }, p).chapters.map((c) => ({ ...c, done: true, noclip: 2 }));
    await store.update(FAM, row.id, { chapters }, ["ready"]);
    const q: EnqueueSpec[] = [];
    const deps = (ready: (t: readonly string[]) => Promise<boolean>) => ({
      store,
      region: null,
      now: Date.parse(store.rows.get(row.id)!.updated_at) + SWEEP_REFRESH_MS + 60_000,
      flagOn: async () => true,
      plan: async () => p,
      enqueue: async (s: EnqueueSpec) => (q.push(s), "queued" as const),
      jobKind: "audiobook.build",
      jobKey: (id: string) => id,
      clipReady: ready,
    });
    expect(await sweepAudiobooks(deps(async () => false))).toEqual({ requeued: 0, refreshed: 0 });
    expect((await store.get(FAM, row.id))!.status).toBe("ready");
    expect(await sweepAudiobooks(deps(async () => true))).toEqual({ requeued: 0, refreshed: 1 });
    const after = (await store.get(FAM, row.id))!;
    expect(after.status).toBe("queued");
    expect(after.chapters.map((c) => c.done)).toEqual([false]);
    expect(q).toHaveLength(1);
  });
});
