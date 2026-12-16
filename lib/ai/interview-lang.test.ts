// Л2a (флаг interview_lang_full, #1279): язык вопросов во входе next_question / completeness → к промпту дописывается
// prompts/<шаг>.<язык>.md (мостик и уточнение — на языке рассказа). Без поля (ru) — промпт, версия и ключ ai_cache прежние.
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadPrompt, promptAddenda, promptVariant } from "./prompts";
import { inputSchemas } from "./types";

const spine = { gender: "f" as const, questions: [{ id: "roots-02", item: "R3 · Мама", level: "must" as const }] };
const nq = {
  storytellerName: "Тестовая",
  coveredBlocks: [],
  recentAnswers: ["Мен Жуалыда тудым."],
  candidateQuestions: [{ id: "roots-02", block: "roots" as const, text: "Расскажите о вашей маме." }],
  sameBlock: true,
  spine,
};
const cp = {
  next: { storytellerName: "Тестовая", coveredBlocks: [], recentAnswers: [], candidateQuestions: nq.candidateQuestions, spine },
  spine: { gender: "f" as const, slots: [] },
  questionText: "Где вы родились?",
  block: "roots" as const,
  minimum: ["где родился"],
  answer: "Мен Жуалыда тудым.",
  followupsAsked: 0,
  maxFollowups: 3,
};
const LANGS = ["kk", "ko", "en", "uk"] as const;

describe("Л2a: промпты интервью на языке рассказа", () => {
  it("без lang — без дополнений, вариант прежний (ru: промпт и ключ кэша байт в байт)", async () => {
    expect(promptAddenda("next_question", nq)).toEqual([]);
    expect(promptAddenda("completeness", cp)).toEqual([]);
    expect(promptVariant("next_question", nq)).toBe("v2");
    expect(promptVariant("completeness", cp)).toBe("nextv2");
    expect("lang" in inputSchemas.next_question.parse(nq)).toBe(false);
    expect("lang" in inputSchemas.completeness.parse(cp)).toBe(false);
    const a = await loadPrompt("next_question", "v2");
    const b = await loadPrompt("next_question", "v2", promptAddenda("next_question", nq));
    expect(b.version).toBe(a.version);
  });

  it.each(LANGS)("%s: дополнение к тому же варианту; версия промпта — новая; файл есть", async (lang) => {
    for (const step of ["next_question", "completeness"] as const) {
      expect(existsSync(path.join(process.cwd(), "prompts", `${step}.${lang}.md`)), `${step}.${lang}.md`).toBe(true);
    }
    expect(promptAddenda("next_question", { ...nq, lang })).toEqual([lang]);
    expect(promptAddenda("completeness", { ...cp, lang })).toEqual([lang]);
    expect(promptVariant("next_question", { ...nq, lang })).toBe("v2");
    expect(promptVariant("completeness", { ...cp, lang })).toBe("nextv2");
    expect(inputSchemas.next_question.parse({ ...nq, lang })).toMatchObject({ lang });
    expect(inputSchemas.completeness.parse({ ...cp, lang })).toMatchObject({ lang });
    const main = await loadPrompt("completeness", "nextv2");
    const withLang = await loadPrompt("completeness", "nextv2", [lang]);
    expect(withLang.version).not.toBe(main.version);
    expect(withLang.text.startsWith(main.text)).toBe(true);
    // формулировка вопроса остаётся по-русски — движок сверяет её с банком
    expect(withLang.text).toContain("ПО-РУССКИ");
  });

  it("ru и чужие языки во входе — ошибка схемы (не тихий промпт без дополнения)", () => {
    expect(() => inputSchemas.next_question.parse({ ...nq, lang: "ru" })).toThrow();
    expect(() => inputSchemas.completeness.parse({ ...cp, lang: "de" })).toThrow();
  });
});
