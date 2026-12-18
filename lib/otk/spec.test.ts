import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MEANING_MIN } from "@/eval/assembler-translate";
import { BACK_MEANING_REVIEW } from "@/lib/book/assemble/back";
import { TRANSLATION_POLICY } from "@/lib/book/assemble/translate-policy";
import { nearThreshold, SECOND_JUDGE_BAND } from "@/lib/book/assemble/chapter";
import { CHECK_NAMES, COHERENCE_MIN, LENGTH_MAX, LENGTH_MIN, NAMES_THRESHOLD, NEW_WORDS_MAX, VOICE_MIN } from "@/lib/book/assemble/checks";
import { BEHEST_MAX } from "@/lib/book/level/behest";
import { LINK_MAX_SENTENCES, LINK_MAX_WORDS } from "@/lib/book/level/link";
import { OVERRIDABLE_CHECKS } from "@/lib/book/level/review";
import { METRICS } from "./passport";
import { BOOK_VERSION, EVAL_METRICS, OTK_BY_VERSION, OTK_SPEC, OTK_THRESHOLDS, PRODUCT_RULES, gateCriteria, otkThresholdsFor, type ProductRule } from "./spec";

describe("ОТК: спецификация — одна на продукт и eval", () => {
  it("паритет: у каждого правила продукта есть критерий с метрикой eval", () => {
    const used = new Set(OTK_SPEC.flatMap((c) => c.product?.rules ?? []));
    for (const rule of Object.keys(PRODUCT_RULES) as ProductRule[]) expect(used.has(rule), `правило продукта «${rule}» без критерия`).toBe(true);
    // проверки главы из кода сборщика — все в спецификации («fixed» — отметка «исправлено без ИИ», не правило)
    for (const check of CHECK_NAMES.filter((c) => c !== "fixed")) expect(used.has(check as ProductRule), `проверка главы «${check}» без критерия`).toBe(true);
    // и обратно: критерий не ссылается на правило, которого в продукте нет
    for (const c of OTK_SPEC) for (const r of c.product?.rules ?? []) expect(Object.keys(PRODUCT_RULES)).toContain(r);
  });

  it("паритет: у каждой метрики eval есть критерий, у каждого критерия — ровно одна посчитанная метрика", () => {
    const metrics = OTK_SPEC.map((c) => c.eval.metric);
    expect(new Set(metrics).size).toBe(metrics.length);
    expect([...metrics].sort()).toEqual([...EVAL_METRICS].sort());
    expect(Object.keys(METRICS).sort()).toEqual([...EVAL_METRICS].sort());
  });

  it("критерий только в eval — исключение со сказанной причиной, и их список закреплён", () => {
    const evalOnly = OTK_SPEC.filter((c) => !c.product);
    for (const c of evalOnly) expect(c.evalOnly?.length, c.id).toBeGreaterThan(20);
    for (const c of OTK_SPEC.filter((x) => x.product)) expect(c.evalOnly, c.id).toBeUndefined();
    expect(evalOnly.map((c) => c.id).sort()).toEqual(["book.readable", "story.key_facts"]);
  });

  it("пороги сборщика — те же числа, что в спецификации (дублей в коде нет)", () => {
    const T = OTK_THRESHOLDS;
    expect([VOICE_MIN, LENGTH_MIN, LENGTH_MAX, NEW_WORDS_MAX, NAMES_THRESHOLD, COHERENCE_MIN]).toEqual([T.voiceMin, T.lengthMin, T.lengthMax, T.newWordsMax, T.namesThreshold, T.coherenceMin]);
    expect([LINK_MAX_WORDS, LINK_MAX_SENTENCES, BEHEST_MAX]).toEqual([T.linkMaxWords, T.linkMaxSentences, T.behestMax]);
    // #625: полоса второй оценки «Связности» — тоже из спецификации; у порога спрашиваем ещё раз, вне полосы — нет
    expect(SECOND_JUDGE_BAND).toBe(T.secondJudgeBand);
    expect([nearThreshold(T.coherenceMin - T.secondJudgeBand), nearThreshold(T.coherenceMin + T.secondJudgeBand), nearThreshold(T.coherenceMin + T.secondJudgeBand + 0.05)]).toEqual([true, true, false]);
    expect(readFileSync("lib/book/assemble/chapter.ts", "utf8")).not.toMatch(/export const SECOND_JUDGE_BAND(: number)? = [\d.]/);
    // числовой литерал порога в коде сборщика и eval — только через OTK_THRESHOLDS
    for (const file of ["lib/book/assemble/checks.ts", "lib/book/assemble/source.ts", "lib/book/level/link.ts", "lib/book/level/behest.ts", "eval/assembler-after.ts"]) {
      const src = readFileSync(file, "utf8");
      expect(src, file).not.toMatch(/export const (VOICE_MIN|LENGTH_MIN|LENGTH_MAX|NEW_WORDS_MAX|NAMES_THRESHOLD|CAPTION_MIN_WORDS|COHERENCE_MIN|COHERENCE_NOISE|LINK_MAX_WORDS|LINK_MAX_SENTENCES|BEHEST_MAX|THIN_MIN_SENTENCES|THIN_MIN_WORDS)(: number)? = [\d.]/);
    }
  });

  it("пороги перевода (#567) — тоже из спецификации: TRANSLATION_POLICY и ворота eval читают её числа", () => {
    expect(TRANSLATION_POLICY).toBe(OTK_THRESHOLDS.translation);
    expect(BACK_MEANING_REVIEW).toBe(OTK_THRESHOLDS.translation.meaningHide);
    expect(MEANING_MIN).toBe(OTK_THRESHOLDS.translationMeaningMin);
    expect(readFileSync("lib/book/assemble/translate-policy.ts", "utf8")).not.toMatch(/:\s*\d/);
    expect(readFileSync("eval/assembler-translate.ts", "utf8")).not.toMatch(/export const MEANING_MIN(: number)? = [\d.]/);
    // данные перевода в отчёте есть: критерии перевода больше не «ждут PR»
    for (const c of OTK_SPEC) expect(c.pending, c.id).toBeUndefined();
  });

  it("у каждого критерия — уровень, метод, набор и версия книги «Стандарт»; пороги ворот заданы", () => {
    for (const c of OTK_SPEC) {
      expect(c.bookVersion, c.id).toBe(BOOK_VERSION);
      expect(["full-book", "langs", "hard"], c.id).toContain(c.set);
      if (c.eval.gate && c.eval.op !== "verdict") expect(typeof c.eval.threshold, c.id).toBe("number");
      if (c.eval.gate) expect(c.set, `${c.id}: ворота — только набор «Полная книга»`).toBe("full-book");
    }
    expect(gateCriteria().map((c) => c.id)).toEqual(["chapter.facts", "chapter.voice", "chapter.names", "chapter.pairwise", "book.links", "book.inserts"]);
  });

  it("человек может выпустить главой только отказ по связности, голосу или попарному сравнению", () => {
    expect([...OVERRIDABLE_CHECKS].sort()).toEqual(["coherence", "pairwise", "voice"]);
  });

  it("В2c: пороги по версии — Стандарт, Полная и без версии = общие числа; Короткая плотнее, но не сжатая", () => {
    const T = OTK_THRESHOLDS;
    const base = { lengthMin: T.lengthMin, lengthMax: T.lengthMax, newWordsMax: T.newWordsMax, coherenceMin: T.coherenceMin, thinMinSentences: T.thinMinSentences, thinMinWords: T.thinMinWords };
    expect(OTK_BY_VERSION.standard).toEqual(base);
    expect(OTK_BY_VERSION.full).toEqual(base);
    expect(otkThresholdsFor(null)).toEqual(base);
    expect(otkThresholdsFor(BOOK_VERSION)).toEqual(base);
    const short = otkThresholdsFor("short");
    // не сжатая: нижняя граница длины и тонкий раздел — как у всех
    expect([short.lengthMin, short.thinMinSentences, short.thinMinWords]).toEqual([T.lengthMin, T.thinMinSentences, T.thinMinWords]);
    // плотнее: меньше «воды» и связок, шов сшитой главы — вне полосы второй оценки
    expect(short.lengthMax).toBeLessThan(T.lengthMax);
    expect(short.lengthMax).toBeGreaterThan(short.lengthMin);
    expect(short.newWordsMax).toBeLessThan(T.newWordsMax);
    expect(short.coherenceMin).toBeCloseTo(T.coherenceMin + T.secondJudgeBand, 10);
  });
});
