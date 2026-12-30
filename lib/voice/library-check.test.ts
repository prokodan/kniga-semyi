// Г2: voice-library — после синтеза дубль фразы не по-русски проверяется; не прошёл — новый дубль в тот же слот, до 5
// попыток; итог по языкам; «только проверка» без синтеза. Слух проверки подменён (в mock файлы тихие).
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { getAiStore } from "@/lib/ai";
import type { MemoryStore } from "@/lib/ai/store";
import { BREATH_V } from "./breath";
import { CHECK_ATTEMPTS, CHECK_RULES, RETAKE_STRIDE } from "./check";
import type { HearFn } from "./check-run";
import { runCheckBatch, runLibraryBatch, type BatchResult } from "./library-job";
import { libraryTexts } from "./library-texts";
import { LANG_STYLES, specKey } from "./settings";
import { MemoryVoiceStore } from "./store";
import { currentSpec, resetVoiceCaches, vouchTake } from "./synth";

const ttsCalls = () => (getAiStore() as MemoryStore).usage.filter((u) => u.step === "tts" && u.status === "ok").length;
const TEXTS = libraryTexts();
const EN = TEXTS.find((t) => t.lang === "en" && t.kind === "question")!;
const KK = TEXTS.find((t) => t.lang === "kk" && t.kind === "question")!;
const RU = TEXTS.find((t) => !t.lang && t.kind === "question")!;
/** Дыхание мерили, речи мало (тихий файл заглушки) — не судим. */
const QUIET = { v: BREATH_V };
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

  it("не прошёл все попытки — фраза «не прошла», запуск заканчивается, синтезов ровно CHECK_ATTEMPTS", async () => {
    const hear: HearFn = async () => ({ text: "Speak warmly and slowly. " });
    const before = ttsCalls();
    const r = await runAll([EN.key], hear);
    expect(r.job.status).toBe("done");
    expect(r.job.message).toMatch(/Не прошли автопроверку/);
    expect(r.job.checks?.en).toMatchObject({ phrases: 1, okFirst: 0, okRetry: 0, failed: 1, takesFailed: 1 });
    expect(ttsCalls() - before).toBe(CHECK_ATTEMPTS);
    // следующий запуск не синтезирует слот заново (попытки слота исчерпаны), только «Синтезировать заново» — новый раунд
    const again = await runAll([EN.key], hear);
    expect(ttsCalls() - before).toBe(CHECK_ATTEMPTS);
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

describe("[П3] на слух, тембр, прежние правила", () => {
  const LOVE = TEXTS.find((t) => t.ref === "en:love-03" && t.text.includes("toi"))!; // «…your wedding like — your toi?»

  /** Дубль, проверенный прежними правилами: итог и заметка есть, версии правил нет. */
  const asBefore = async (hash: string, note: string, f0?: number) => {
    await store.setCheck(hash, { check_status: "fail", check_score: null, check_note: note });
    await store.updateClip(hash, { audio: f0 ? { f0 } : {} });
  };

  it("не совпало только культурное слово — «на слух»: не брак, повтора нет, в прод сам не едет", async () => {
    const before = ttsCalls();
    const r = await runAll([LOVE.key], async (c) => ({ text: c.synth_text.replace("toi", "twiila") }));
    expect(ttsCalls() - before).toBe(1);
    expect(r.job.status).toBe("done");
    expect(r.job.checks?.en).toMatchObject({ phrases: 1, listen: 1, takesListen: 1, failed: 0, pending: 0 });
    expect(r.job.message).toMatch(/Проверить на слух \(культурные слова\): 1/);
    const clip = store.clips.get((await row(LOVE.key)).takes[0]!)!;
    expect(clip.check_status).toBe("fail"); // voice-promote берёт только ok
    expect(clip.check_note).toMatch(/^на слух: культурное слово: toi → twiila · распознано: /);
    const only = await runCheckBatch({ hashes: [clip.hash] }, store);
    expect(only).toMatchObject({ checked: 0, left: 0, byLang: { en: { takes: 1, fail: 0, listen: 1 } } });
    expect(only.listen).toMatchObject([{ ref: "en:love-03" }]);
  });

  it("брак по прежним правилам перепроверяется по заметке — без распознавания и без синтеза", async () => {
    await runAll([KK.key], async (c) => ({ text: c.synth_text }));
    const hash = (await row(KK.key)).takes[0]!;
    await asBefore(hash, `совпадение 60 % · распознано: «${KK.text}»`);
    const hear = vi.fn<HearFn>(async () => ({ text: "" }));
    const before = ttsCalls();
    const r = await runAll([KK.key], hear);
    expect(hear).not.toHaveBeenCalled();
    expect(ttsCalls()).toBe(before);
    expect(r.job.checks?.kk).toMatchObject({ okFirst: 1, failed: 0 });
    expect(store.clips.get(hash)!.audio).toMatchObject({ check_v: CHECK_RULES });
  });

  it("слот ушёл на повтор зря: первая попытка по нынешним правилам прошла — слот возвращается к ней", async () => {
    await runAll([EN.key], async (c) => ({ text: c.take < RETAKE_STRIDE ? "Привет" : c.synth_text }));
    const second = (await row(EN.key)).takes[0]!;
    const first = [...store.clips.values()].find((c) => c.text === EN.text && c.take === 0)!.hash;
    await asBefore(first, `совпадение 70 % · распознано: «${EN.text}»`);
    await asBefore(second, "совпадение 40 % · распознано: «Something else entirely»");
    const before = ttsCalls();
    const r = await runAll([EN.key], async () => ({ text: "" }));
    expect(ttsCalls()).toBe(before);
    expect((await row(EN.key)).takes[0]).toBe(first);
    expect(r.job.checks?.en).toMatchObject({ okFirst: 1, failed: 0 });
  });

  it("голос съехал в мужской: слова верные, но дубль — брак; норма уточнилась — вывод пересматривается", async () => {
    await runAll([EN.key, KK.key], async (c) => ({ text: c.synth_text }));
    const [low, fine] = [(await row(KK.key)).takes[0]!, (await row(EN.key)).takes[0]!];
    await store.updateClip(low, { voice: "Gacrux", audio: { f0: 112, breath: QUIET, check_v: CHECK_RULES } });
    await store.updateClip(fine, { voice: "Gacrux", audio: { f0: 188, breath: QUIET, check_v: CHECK_RULES } });
    const r = await runCheckBatch({ hashes: [low, fine] }, store);
    expect(r).toMatchObject({ checked: 1, left: 0, norm: 141, byLang: { kk: { fail: 1, pitch: 1 }, en: { ok: 1 } } });
    expect(store.clips.get(low)!.check_note).toMatch(/^тембр: 112 Гц при норме диктора 141 Гц/);
    // тон в норме — брак снимается без распознавания
    await store.updateClip(low, { audio: { f0: 180, breath: QUIET, check_v: CHECK_RULES } });
    expect((await runCheckBatch({ hashes: [low, fine] }, store)).byLang.kk).toMatchObject({ ok: 1, fail: 0 });
  });
});

describe("[А4] придыхание и шёпот — по звуку, без ИИ", () => {
  const WHISPER = { v: BREATH_V, hnr: 1.2, low: 0.4, dip: -3, cpp: 14.7, mute: 68, run: 220, air: -9, gasp: 40, lead: 0, tail: 0 };
  const CLEAR = { ...WHISPER, hnr: 12.5, low: 6, dip: 9, cpp: 19, mute: 5, run: 40 };

  it("слова верные, но диктор шепчет — брак без распознавания; чистый дубль — нет", async () => {
    await runAll([KK.key], async (c) => ({ text: c.synth_text }));
    const hash = (await row(KK.key)).takes[0]!;
    const hear = vi.fn<HearFn>(async () => ({ text: "" }));
    const audio = store.clips.get(hash)!.audio;
    await store.updateClip(hash, { audio: { ...audio, breath: WHISPER } });
    const r = await runCheckBatch({ hashes: [hash], hear }, store);
    expect(r).toMatchObject({ checked: 1, left: 0, byLang: { kk: { fail: 1, breath: 1 } } });
    expect(store.clips.get(hash)!.check_note).toMatch(/^дыхание: шёпот/);
    await store.updateClip(hash, { audio: { ...audio, breath: { ...CLEAR, tail: 440 } } });
    expect(await runCheckBatch({ hashes: [hash], hear }, store)).toMatchObject({ left: 0, byLang: { kk: { fail: 0, listen: 1, breath: 1 } } });
    expect(store.clips.get(hash)!.check_note).toMatch(/^на слух: дыхание: придыхание в конце — 440 мс · распознано/);
    await store.updateClip(hash, { audio: { ...audio, breath: CLEAR } });
    expect(await runCheckBatch({ hashes: [hash], hear }, store)).toMatchObject({ left: 0, byLang: { kk: { ok: 1, fail: 0 } } });
    expect(hear).not.toHaveBeenCalled();
  });

  it("русские дубли: только по звуку; чистый остаётся без отметки, как раньше", async () => {
    await runAll([RU.key], async (c) => ({ text: c.synth_text }));
    const hash = (await row(RU.key)).takes[0]!;
    const hear = vi.fn<HearFn>(async () => ({ text: "" }));
    expect(await runCheckBatch({ langs: ["ru"], hear }, store)).toMatchObject({ checked: 1, left: 0, byLang: { ru: { takes: 1, ok: 1, fail: 0, unchecked: 0 } } });
    expect(store.clips.get(hash)!.check_status ?? null).toBeNull();
    expect(store.clips.get(hash)!.audio).toMatchObject({ breath: QUIET });
    await store.updateClip(hash, { audio: { breath: WHISPER } });
    expect((await runCheckBatch({ hashes: [hash], hear }, store)).byLang.ru).toMatchObject({ fail: 1, breath: 1 });
    expect(store.clips.get(hash)!.check_status).toBe("fail");
    await store.updateClip(hash, { audio: { breath: { ...CLEAR, tail: 440 } } });
    expect((await runCheckBatch({ hashes: [hash], hear }, store)).byLang.ru).toMatchObject({ fail: 0, listen: 1, breath: 1 });
    await store.updateClip(hash, { audio: { breath: CLEAR } });
    expect((await runCheckBatch({ hashes: [hash], hear }, store)).byLang.ru).toMatchObject({ ok: 1, fail: 0 });
    expect(store.clips.get(hash)!.check_status).toBeNull();
    expect(hear).not.toHaveBeenCalled();
  });
});

describe("#1822 «Звучит верно»", () => {
  const LOVE = TEXTS.find((t) => t.ref === "en:love-03" && t.text.includes("toi"))!;

  it("одобренный дубль проходит дальше, и проверка его больше не трогает", async () => {
    await runAll([LOVE.key], async (c) => ({ text: c.synth_text.replace("toi", "twiila") }));
    const hash = (await row(LOVE.key)).takes[0]!;
    expect(await vouchTake(LOVE.key, 0, "lab:1234abcd", store, new Date("2026-12-25T10:00:00Z"))).toBe("ok");
    const note = "послушано: lab:1234abcd, 25.12.2026";
    expect(store.clips.get(hash)).toMatchObject({ check_status: "ok", check_note: expect.stringContaining(note) });
    expect(await vouchTake(LOVE.key, 0, "lab:other", store)).toBe("already");
    // прежняя версия правил, шёпот по числам, чужой тембр — человек уже решил
    await store.updateClip(hash, { audio: { f0: 100, breath: { ...QUIET, hnr: 1, low: 0, dip: -3, cpp: 14, mute: 70, run: 300, air: -9, gasp: 40, lead: 0, tail: 0 }, check_v: 1 } });
    const hear = vi.fn<HearFn>(async () => ({ text: "Something else entirely" }));
    const before = ttsCalls();
    expect(await runCheckBatch({ hashes: [hash], hear }, store)).toMatchObject({ checked: 0, left: 0, byLang: { en: { takes: 1, ok: 1, fail: 0 } } });
    await runAll([LOVE.key], hear);
    expect(hear).not.toHaveBeenCalled();
    expect(ttsCalls()).toBe(before);
    expect((await row(LOVE.key)).takes[0]).toBe(hash);
    expect(store.clips.get(hash)!.check_note).toContain(note);
  });

  it("брак по голосу одобрить нельзя", async () => {
    await runAll([EN.key], async (c) => ({ text: c.synth_text }));
    const hash = (await row(EN.key)).takes[0]!;
    await store.setCheck(hash, { check_status: "fail", check_score: null, check_note: "тембр: 112 Гц при норме диктора 141 Гц" });
    expect(await vouchTake(EN.key, 0, "lab:1234abcd", store)).toBe("no");
    expect(await vouchTake(EN.key, 7, "lab:1234abcd", store)).toBe("no");
    expect(store.clips.get(hash)!.check_status).toBe("fail");
  });
});
