// Г2: voice-library — после синтеза дубль фразы не по-русски проверяется; не прошёл — новый дубль в тот же слот, до 3
// попыток; итог по языкам; «только проверка» без синтеза. Слух проверки подменён (в mock файлы тихие).
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { getAiStore } from "@/lib/ai";
import type { MemoryStore } from "@/lib/ai/store";
import { RETAKE_STRIDE } from "./check";
import type { HearFn } from "./check-run";
import { runCheckBatch, runLibraryBatch, type BatchResult } from "./library-job";
import { libraryTexts } from "./library-texts";
import { LANG_STYLES, specKey } from "./settings";
import { MemoryVoiceStore } from "./store";
import { currentSpec, resetVoiceCaches } from "./synth";

const ttsCalls = () => (getAiStore() as MemoryStore).usage.filter((u) => u.step === "tts" && u.status === "ok").length;
const TEXTS = libraryTexts();
const EN = TEXTS.find((t) => t.lang === "en" && t.kind === "question")!;
const KK = TEXTS.find((t) => t.lang === "kk" && t.kind === "question")!;
const RU = TEXTS.find((t) => !t.lang && t.kind === "question")!;
const noSleep = async () => {};

let store: MemoryVoiceStore;
beforeEach(() => {
  store = new MemoryVoiceStore();
  resetVoiceCaches();
});

/** Прогнать пачки до конца (на всякий случай — не больше 20). */
async function runAll(only: string[], hear: HearFn, takes = 1): Promise<BatchResult> {
  let r = await runLibraryBatch({ only, start: true, takes, by: "workflow", sleep: noSleep, paceMs: 0, hear }, store);
  for (let i = 0; i < 20 && r.more; i++) r = await runLibraryBatch({ only, by: "workflow", sleep: noSleep, paceMs: 0, hear }, store);
  return r;
}

async function row(key: string) {
  const spec = await currentSpec(store, true);
  return (await store.listLibrary(specKey(spec))).find((r) => r.text_key === key)!;
}

describe("Г2 voice-library: проверка и повтор", () => {
  it("первый дубль звучит по-русски — новый дубль в тот же слот, прошёл после повтора", async () => {
    const heardTakes: number[] = [];
    const hear: HearFn = async (clip) => {
      heardTakes.push(clip.take);
      return { text: clip.take < RETAKE_STRIDE ? "Расскажите, пожалуйста, об этом." : clip.synth_text };
    };
    const before = ttsCalls();
    const r = await runAll([EN.key], hear);
    expect(r.job.status).toBe("done");
    expect(r.job.checks?.en).toMatchObject({ phrases: 1, okFirst: 0, okRetry: 1, failed: 0, pending: 0, takesOk: 1 });
    expect(ttsCalls() - before).toBe(2); // первый дубль + один повтор
    expect(heardTakes).toEqual([0, RETAKE_STRIDE]);
    const lib = await row(EN.key);
    const clip = store.clips.get(lib.takes[0]!)!;
    expect(clip.take).toBe(RETAKE_STRIDE);
    expect(clip.check_status).toBe("ok");
    // Г1: повтор — тем же стилем на языке фразы, что и первый дубль; строка с повтором не считается устаревшей
    expect(clip.style).toBe(LANG_STYLES.en);
    expect([...store.clips.values()].find((c) => c.text === EN.text && c.take === 0)!.style).toBe(LANG_STYLES.en);
    expect(r.job.checks?.en?.phrases).toBe(1);
    const again = await runAll([EN.key], hear);
    expect(again.batch.synthesized).toBe(0);
    expect((await row(EN.key)).takes[0]).toBe(lib.takes[0]);
    // прежний (бракованный) дубль остаётся в базе с причиной — его видно в истории, но слот указывает на новый
    const old = [...store.clips.values()].find((c) => c.text === EN.text && c.take === 0)!;
    expect(old.check_status).toBe("fail");
    expect(old.check_note).toMatch(/язык: ru вместо en/);
  });

  it("не прошёл все 3 попытки — фраза «не прошла», запуск заканчивается, синтезов ровно 3", async () => {
    const hear: HearFn = async () => ({ text: "Speak warmly and slowly. " });
    const before = ttsCalls();
    const r = await runAll([EN.key], hear);
    expect(r.job.status).toBe("done");
    expect(r.job.message).toMatch(/Не прошли автопроверку/);
    expect(r.job.checks?.en).toMatchObject({ phrases: 1, okFirst: 0, okRetry: 0, failed: 1, takesFailed: 1 });
    expect(ttsCalls() - before).toBe(3);
    // следующий запуск не синтезирует слот заново (попытки слота исчерпаны), только «Синтезировать заново» — новый раунд
    const again = await runAll([EN.key], hear);
    expect(ttsCalls() - before).toBe(3);
    expect(again.job.checks?.en?.failed).toBe(1);
  });

  it("русская библиотека не проверяется (путь ru не меняется)", async () => {
    const hear = vi.fn<HearFn>(async (c) => ({ text: c.synth_text }));
    const r = await runAll([RU.key], hear);
    expect(r.job.status).toBe("done");
    expect(hear).not.toHaveBeenCalled();
    expect(r.job.checks).toBeUndefined();
  });

  it("проверка не выполнилась (распознавание недоступно) — не брак: дубль ждёт, после попыток — «не проверено», без нового синтеза", async () => {
    const hear: HearFn = async () => {
      throw new Error("распознавание недоступно");
    };
    const before = ttsCalls();
    const r = await runAll([KK.key], hear);
    expect(ttsCalls() - before).toBe(1);
    expect(r.job.status).toBe("done");
    expect(r.job.checks?.kk).toMatchObject({ failed: 0, unverified: 1 });
    const clip = store.clips.get((await row(KK.key)).takes[0]!)!;
    expect(clip.check_status).toBe("error");
  });

  it("«только проверка»: без синтеза, по выбранным хэшам, итог по языкам", async () => {
    await runAll([EN.key, KK.key], async (c) => ({ text: c.synth_text }));
    const hashes = [(await row(EN.key)).takes[0]!, (await row(KK.key)).takes[0]!];
    // сбросить итоги — как дубли, перенесённые в прод до Г2
    for (const h of hashes) await store.setCheck(h, { check_status: null, check_score: null, check_note: null });
    for (const h of hashes) delete store.clips.get(h)!.check_status;
    const before = ttsCalls();
    const r = await runCheckBatch({ hashes: [...hashes, "f".repeat(64)], hear: async (c) => ({ text: c.text.startsWith(EN.text) ? "Привет" : c.synth_text }) }, store);
    expect(ttsCalls()).toBe(before);
    expect(r.checked).toBe(2);
    expect(r.left).toBe(0);
    expect(r.unknown).toBe(1);
    expect(r.byLang.en).toMatchObject({ takes: 1, ok: 0, fail: 1 });
    expect(r.byLang.kk).toMatchObject({ takes: 1, ok: 1, fail: 0 });
    expect(r.failed[0]).toMatchObject({ ref: EN.ref, lang: "en" });
    // повторный вызов уже проверенные не трогает
    expect((await runCheckBatch({ hashes }, store)).checked).toBe(0);
  });

  it("распознавание недоступно пачку за пачкой — проверки выключаются до конца запуска, синтез не стоит, дубли «не проверено»", async () => {
    const hear = vi.fn<HearFn>(async () => {
      throw new Error("ai_unavailable: transcribe cooling_down");
    });
    const keys = TEXTS.filter((t) => t.lang === "uk").slice(0, 6).map((t) => t.key);
    const before = ttsCalls();
    const r = await runAll(keys, hear);
    expect(r.job.status).toBe("done");
    expect(ttsCalls() - before).toBe(6);
    expect(r.job.checks?.uk).toMatchObject({ phrases: 6, failed: 0, unverified: 6, pending: 0 });
    // в пачке — не больше одной неудачной проверки (дальше пачка не тратит время на распознавание)
    expect(hear.mock.calls.length).toBeLessThanOrEqual(6);
    expect(r.job.message).toMatch(/Не проверено \(распознавание недоступно\): 6/);
  });
});
