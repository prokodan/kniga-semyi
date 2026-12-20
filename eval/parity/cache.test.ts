// [Л7-аудит] Гипотеза «кэш ИИ: ключ без языка → чужой язык из кэша». Ключ ai_cache = шаг | версия промпта | вход
// (lib/ai/router.ts). Язык попадает в ключ двумя путями: полем входа и вариантом / дополнением промпта. Здесь для каждого
// шага, чей ответ зависит от языка, проверено: тот же вход на другом языке даёт другой ключ. Вывод: гипотеза не подтвердилась.
// ТР4 (#1547): + tr во всех шагах (шесть языков).
import { describe, expect, it } from "vitest";
import { promptAddenda, promptVariant } from "@/lib/ai/prompts";
import { AI_STEPS, inputSchemas, type AiStep } from "@/lib/ai/types";
import { stableStringify } from "@/lib/ai/util";

/** То, что различает ключ кэша, кроме текста промпта: вариант и дополнения промпта + вход после разбора схемой. */
function keyParts(step: AiStep, raw: unknown): string {
  const input = inputSchemas[step].parse(raw);
  return `${step}|${promptVariant(step, input) ?? ""}|${promptAddenda(step, input).join("+")}|${stableStringify(input)}`;
}

const EDIT = { transcript: "текст", storytellerName: "Рассказчик", questionText: "Вопрос", block: "roots" };
const TR = { text_ru: "текст", title: "заголовок", quote: "" };
const ASM = { storytellerName: "Рассказчик", gender: null, block: "roots", chapterTitle: "Корни", stories: [{ id: "s1", question: "Вопрос", title: "t", text: "текст" }] };
const NEXT = { storytellerName: "Рассказчик", coveredBlocks: [], recentAnswers: [], candidateQuestions: [{ id: "q1", block: "roots", text: "Вопрос" }] };
const DONE = { questionText: "Вопрос", block: "roots", minimum: ["место"], answer: "ответ", followupsAsked: 0 };
const RECIPE = { answers: [{ item: "dish", question: "Что готовили?", text: "ответ" }] };
const AUDIO = { audioBase64: "AAAA", mimeType: "audio/webm", durationSec: 10 };

describe("кэш ИИ: язык входит в ключ у каждого шага, чей ответ зависит от языка", () => {
  it("edit: история на языке рассказа — свой ключ на каждый язык", () => {
    const keys = [undefined, "kk", "ko", "en", "uk", "tr"].map((lang) => keyParts("edit", lang ? { ...EDIT, lang } : EDIT));
    expect(new Set(keys).size).toBe(6);
  });

  it("translate: каждая пара «с какого → на какой» — свой ключ (в том числе ru → ko против kk → ko)", () => {
    const langs = ["ru", "kk", "ko", "en", "uk", "tr"];
    const pairs = langs.flatMap((from) => langs.filter((to) => to !== from).map((to) => keyParts("translate", { ...TR, from, to })));
    expect(new Set(pairs).size).toBe(30);
  });

  it("assemble: глава на языке рассказа — свой ключ на каждый язык", () => {
    const keys = [undefined, "kk", "ko", "en", "uk", "tr"].map((lang) => {
      try {
        return keyParts("assemble", lang ? { ...ASM, lang } : ASM);
      } catch (e) {
        return `схема: ${(e as Error).message.slice(0, 80)}`;
      }
    });
    expect(keys.filter((k) => k.startsWith("схема"))).toEqual([]);
    expect(new Set(keys).size).toBe(6);
  });

  it("next_question и completeness: мостик и уточнение на языке вопросов — свой ключ", () => {
    for (const [step, base] of [["next_question", NEXT], ["completeness", DONE]] as const) {
      const keys = [undefined, "kk", "ko", "en", "uk", "tr"].map((lang) => keyParts(step, lang ? { ...base, lang } : base));
      expect(new Set(keys).size, step).toBe(6);
    }
  });

  it("recipe_extract: карточка рецепта словами рассказчика — свой ключ на каждый язык", () => {
    const keys = [undefined, "kk", "ko", "en", "uk", "tr"].map((lang) => keyParts("recipe_extract", lang ? { ...RECIPE, lang } : RECIPE));
    expect(new Set(keys).size).toBe(6);
  });

  it("transcribe: язык рассказа (spokenLangs / languageHint) — в ключе", () => {
    const keys = [
      keyParts("transcribe", { ...AUDIO, languageHint: "ru" }),
      keyParts("transcribe", { ...AUDIO, languageHint: "kk", spokenLangs: ["kk"] }),
      keyParts("transcribe", { ...AUDIO, languageHint: "mixed", spokenLangs: ["ru", "kk"] }),
      keyParts("transcribe", { ...AUDIO, languageHint: "en", spokenLangs: ["en"] }),
      keyParts("transcribe", { ...AUDIO, languageHint: "uk", spokenLangs: ["uk"] }),
      keyParts("transcribe", { ...AUDIO, languageHint: "ko", spokenLangs: ["ko"] }), // Л9b (#1423): «По-корейски»
      keyParts("transcribe", { ...AUDIO, languageHint: "tr", spokenLangs: ["tr"] }), // ТР2 (#1540): «Türkçe»
    ];
    expect(new Set(keys).size).toBe(7);
  });

  it("Л9b (#1431): сказка на языке книги — lang во входе и дополнение промпта; без lang — ключ прежний", () => {
    const TALE = { storytellerName: "Рассказчик", stories: [{ title: "t", text_ru: "текст" }], grandchildren: [] };
    const PLAN = { gender: null, pages: 10, stories: [{ id: "s1", part: "из жизни", title: "t", text_ru: "текст" }] };
    for (const [step, input] of [["tale", TALE], ["tale_plan", PLAN]] as const) {
      const keys = [undefined, "kk", "ko", "en", "uk", "tr"].map((lang) => keyParts(step, lang ? { ...input, lang } : input));
      expect(new Set(keys).size, step).toBe(6);
      expect(promptAddenda(step, inputSchemas[step].parse(input)), step).not.toContain("kk");
      expect(promptAddenda(step, inputSchemas[step].parse({ ...input, lang: "kk" })), step).toContain("kk");
    }
    expect(() => inputSchemas.tale.parse({ ...TALE, lang: "ru" }), "ru — без поля").toThrow();
  });

  it("шаги без поля языка: их вход — сам текст на своём языке, поэтому чужой ответ из кэша прийти не может", () => {
    // touch — разметка ответа (вход: сам ответ); tts — озвучка (вход: текст фразы; в ai_cache не пишется);
    // pronounce — ударения русского голоса. Новый шаг с ответом на языке рассказа обязан получить поле языка — этот список
    // закреплён, чтобы решение принималось явно. Л9b (#1431): сказка (tale, tale_v2, tale_plan) — с полем lang (книга без русского).
    const withLang: AiStep[] = ["edit", "translate", "assemble", "next_question", "completeness", "recipe_extract", "transcribe", "back_translate", "align", "tts", "pronounce", "quality_bank_check", "transcribe_book", "tale", "tale_v2", "tale_plan", "voice_judge"];
    const noLang = AI_STEPS.filter((s) => !withLang.includes(s)).sort();
    const shape = (s: AiStep) => Object.keys((inputSchemas[s] as unknown as { shape: Record<string, unknown> }).shape ?? {});
    for (const s of noLang) expect(shape(s).filter((k) => k === "lang" || k === "to" || k === "spokenLangs" || k === "languageHint"), s).toEqual([]);
    for (const s of withLang) expect(shape(s).some((k) => k === "lang" || k === "to" || k === "spokenLangs" || k === "languageHint"), s).toBe(true);
  });
});
