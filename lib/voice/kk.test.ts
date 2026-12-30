import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server

import { spokenPrompt } from "@/app/(family)/record/[token]/kk-voice";
import { kkBankQuestions, KK_SKIP, kkSpeech, librarySynthText, libraryTexts } from "./library-texts";
import { ruRule } from "./pronounce";
import { kkQuestionVoice } from "./kk";
import { MemoryVoiceStore } from "./store";
import { generateLibraryBatch, planSpeech, resetVoiceCaches } from "./synth";
import { textKey } from "./text";

const INFORMAL = new Set(["сен", "сені", "сенің", "саған", "сенде", "сенен", "сенімен"]);

describe("Д9: казахские вопросы в библиотеке голоса", () => {
  const kk = libraryTexts().filter((t) => t.lang === "kk");

  it("вопросы костяка и слоя kz — в библиотеке; обращение только на «Сіз»", () => {
    const keys = new Set(kk.map((t) => t.key));
    for (const q of kkBankQuestions()) expect(keys.has(textKey(q.kk)), q.id).toBe(true);
    expect(keys.has(textKey(KK_SKIP))).toBe(true);
    for (const t of kk) for (const w of t.text.toLowerCase().split(/[^\p{L}]+/u)) expect(INFORMAL.has(w), t.ref).toBe(false);
  });

  it("казахский синтезируется как есть, русский — с заменой казахских букв", () => {
    for (const t of kk) expect(librarySynthText(t.text), t.ref).toBe(t.text);
    expect(librarySynthText("Расскажите о жеті ата.")).toBe(ruRule("Расскажите о жеті ата."));
  });

  it("бережный вопрос без разрешения в тексте — с припиской", () => {
    expect(kkSpeech("love-01", "Қалай таныстыңыз?")).toBe(`Қалай таныстыңыз? ${KK_SKIP}`);
    expect(kkSpeech("hardship-02", "Еске алу ауыр болса — жауап бермеуге болады.")).not.toContain(KK_SKIP);
  });

  it("экран берёт kk-клип; без клипа, на уточнении и «углублении» — русский", () => {
    const q = { kind: "question", prompt: "Где вы родились?", kk: "Сіз қай жерде тудыңыз?" };
    const voice = { [q.kk]: q.kk };
    expect(spokenPrompt(q, voice)).toBe(q.kk);
    expect(spokenPrompt(q, {})).toBe(q.prompt);
    expect(spokenPrompt(q, undefined)).toBe(q.prompt);
    expect(spokenPrompt({ ...q, kind: "followup" }, voice)).toBe(q.prompt);
    expect(spokenPrompt({ ...q, prompt: "Вы рассказывали: «…». А где вы учились?" }, voice)).toBe("Вы рассказывали: «…». А где вы учились?");
    // #2020: углубление без цитаты — тоже русский вопрос, а не клип пункта
    for (const p of ["Вы уже вспоминали о маме. А где вы учились?", "Вы уже немного рассказывали об этом. А где вы учились?"]) expect(spokenPrompt({ ...q, prompt: p }, voice)).toBe(p);
  });

  it("готовый клип: экран получает kk-текст, а озвучка — файл библиотеки; нет клипа — вопроса в списке нет", async () => {
    resetVoiceCaches();
    const store = new MemoryVoiceStore();
    const [first, second] = kkBankQuestions();
    await generateLibraryBatch({ only: textKey(first!.kk) }, store);
    const voice = await kkQuestionVoice(store);
    expect(voice[first!.kk]).toBe(kkSpeech(first!.id, first!.kk));
    expect(voice[second!.kk]).toBeUndefined();
    const plan = await planSpeech(voice[first!.kk]!, { waitMs: 0 }, store);
    expect(plan.parts.map((p) => p.kind)).toEqual(["library"]);
    expect(plan.urls).toHaveLength(1);
  });
});
