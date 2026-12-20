// Г4 (#1634): voice-library — дубль, прошедший проверку Г2, оценивается «звучит как носитель» (шаг voice_judge); «только
// оценка» без синтеза — по языкам и по хэшам (калибровка, в том числе ru). Повтора синтеза по оценке нет. Судья подменён.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { getAiStore } from "@/lib/ai";
import type { MemoryStore } from "@/lib/ai/store";
import { AiUnavailableError, type AiOutput } from "@/lib/ai/types";
import type { HearFn } from "./check-run";
import type { JudgeFn } from "./judge-run";
import { runJudgeBatch, runLibraryBatch, type BatchResult } from "./library-job";
import { libraryTexts } from "./library-texts";
import { specKey } from "./settings";
import { MemoryVoiceStore } from "./store";
import { currentSpec, libraryView, resetVoiceCaches } from "./synth";

const ttsCalls = () => (getAiStore() as MemoryStore).usage.filter((u) => u.step === "tts" && u.status === "ok").length;
const TEXTS = libraryTexts();
const EN = TEXTS.find((t) => t.lang === "en" && t.kind === "question")!;
const TR = TEXTS.find((t) => t.lang === "tr" && t.kind === "question")!;
const RU = TEXTS.find((t) => !t.lang && t.kind === "question")!;
const noSleep = async () => {};
const hearOk: HearFn = async (c) => ({ text: c.synth_text });
const verdict = (native: number, issues: AiOutput<"voice_judge">["issues"] = []): AiOutput<"voice_judge"> => ({ spokenLang: "en", native, issues });

let store: MemoryVoiceStore;
beforeEach(() => {
  store = new MemoryVoiceStore();
  resetVoiceCaches();
});

async function runAll(only: string[], o: { hear?: HearFn; judge?: JudgeFn } = {}, takes = 1): Promise<BatchResult> {
  const base = { only, by: "workflow" as const, sleep: noSleep, paceMs: 0, hear: o.hear ?? hearOk, ...(o.judge ? { judge: o.judge } : {}) };
  let r = await runLibraryBatch({ ...base, start: true, takes }, store);
  for (let i = 0; i < 20 && r.more; i++) r = await runLibraryBatch(base, store);
  return r;
}

async function playing(key: string) {
  const spec = await currentSpec(store, true);
  const row = (await store.listLibrary(specKey(spec))).find((r) => r.text_key === key)!;
  return store.clips.get(row.takes[0]!)!;
}

describe("Г4 voice-library: оценка «звучит как носитель»", () => {
  it("после проверки — оценка в строке клипа (модель и время), в запуске — итог по языку; повтора синтеза по оценке нет", async () => {
    const judge = vi.fn<JudgeFn>(async () => ({ output: verdict(2, [{ code: "accent", note: "Russian r" }]), model: "gemini-3.6-flash" }));
    const before = ttsCalls();
    const r = await runAll([EN.key], { judge });
    expect(r.job.status).toBe("done");
    expect(ttsCalls() - before).toBe(1); // низкая оценка — только подсказка, нового дубля нет
    expect(judge).toHaveBeenCalledTimes(1);
    const c = await playing(EN.key);
    expect(c).toMatchObject({ check_status: "ok", judge_native: 2, judge_lang: "en", judge_model: "gemini-3.6-flash" });
    expect(c.judge_issues).toEqual([{ code: "accent", note: "Russian r" }]);
    expect(c.judged_at).toBeTruthy();
    expect(r.job.judges?.en).toMatchObject({ takes: 1, judged: 1, sum: 2, low: 1 });
  });

  it("не прошёл проверку Г2 — не оценивается (сначала повтор)", async () => {
    const judge = vi.fn<JudgeFn>(async () => ({ output: verdict(5), model: "m" }));
    await runAll([EN.key], { hear: async () => ({ text: "Привет" }), judge });
    // три попытки не прошли распознавание — судья не звался ни разу
    expect(judge).not.toHaveBeenCalled();
  });

  it("русская библиотека в запуске не оценивается (путь ru не меняется)", async () => {
    const judge = vi.fn<JudgeFn>(async () => ({ output: verdict(5), model: "m" }));
    const r = await runAll([RU.key], { judge });
    expect(r.job.status).toBe("done");
    expect(judge).not.toHaveBeenCalled();
    expect(r.job.judges).toBeUndefined();
  });

  it("судья недоступен — запуск всё равно заканчивается, дубль без оценки (оценит mode judge)", async () => {
    const judge = vi.fn<JudgeFn>(async () => {
      throw new AiUnavailableError("voice_judge", [{ provider: "gemini", model: "gemini-3.6-flash", reason: "rate_limited" }]);
    });
    const r = await runAll([EN.key, TR.key], { judge });
    expect(r.job.status).toBe("done");
    expect(judge.mock.calls.length).toBeGreaterThan(0);
    expect((await playing(EN.key)).judge_native ?? null).toBeNull();
    expect(r.job.judges?.en).toMatchObject({ judged: 0, unjudged: 1 });
  });

  it("«только оценка»: без синтеза, только не оценённые; худшие — по возрастанию оценки, с текстом фразы и проблемами", async () => {
    await runAll([EN.key, TR.key], { judge: async () => { throw new AiUnavailableError("voice_judge", []); } });
    const before = ttsCalls();
    const judge = vi.fn<JudgeFn>(async (clip) => ({ output: verdict(clip.text === EN.text ? 1 : 4, clip.text === EN.text ? [{ code: "wrong_language", note: "Russian" }] : []), model: "gemini-3.6-flash" }));
    const r = await runJudgeBatch({ langs: ["en", "tr"], judge }, store);
    expect(ttsCalls()).toBe(before);
    expect(r).toMatchObject({ judged: 2, left: 0 });
    expect(r.byLang.en).toMatchObject({ judged: 1, sum: 1, low: 1 });
    expect(r.byLang.tr).toMatchObject({ judged: 1, sum: 4, low: 0 });
    expect(r.worst[0]).toMatchObject({ ref: EN.ref, lang: "en", text: EN.text, native: 1, issues: ["не тот язык"] });
    // повторно уже оценённые не трогает
    expect((await runJudgeBatch({ langs: ["en", "tr"], judge }, store)).judged).toBe(0);
    expect(judge).toHaveBeenCalledTimes(2);
    // /admin/voice видит оценку в библиотеке
    const view = await libraryView(store);
    expect(view.items.find((i) => i.key === EN.key)!.takes[0]!.judge_native).toBe(1);
  });

  it("по хэшам (калибровка): ru тоже, оценки по хэшу в ответе; чужие хэши — пропуск; недоступность — down", async () => {
    await runAll([EN.key, RU.key], { judge: async () => { throw new AiUnavailableError("voice_judge", []); } });
    const hashes = [(await playing(EN.key)).hash, (await playing(RU.key)).hash, "f".repeat(64)];
    const down = await runJudgeBatch({ hashes, judge: async () => { throw new AiUnavailableError("voice_judge", []); } }, store);
    expect(down).toMatchObject({ judged: 0, down: true, unknown: 1 });
    const judge = vi.fn<JudgeFn>(async (_c, _a, o) => ({ output: { spokenLang: o.lang, native: o.lang === "ru" ? 5 : 2, issues: [] }, model: "m" }));
    const r = await runJudgeBatch({ hashes, judge }, store);
    expect(r).toMatchObject({ judged: 2, left: 0, unknown: 1 });
    expect(judge.mock.calls.map((c) => c[2].lang).sort()).toEqual(["en", "ru"]);
    expect(Object.values(r.natives ?? {}).sort()).toEqual([2, 5]);
    expect(r.byLang.ru).toMatchObject({ judged: 1, sum: 5 });
  });

  it("заглушка ИИ (mock): судья по роутеру — «как носитель», ложных худших нет", async () => {
    const r = await runAll([TR.key]);
    expect(r.job.status).toBe("done");
    expect(await playing(TR.key)).toMatchObject({ judge_native: 5, judge_lang: "tr", judge_issues: [] });
  });
});
