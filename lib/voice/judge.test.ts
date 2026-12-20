// Г4 (#1634): чистые функции оценки «звучит как носитель» — ответ шага, строка базы, калибровка и порог.
import { describe, expect, it } from "vitest";
import { inputSchemas, outputSchemas } from "@/lib/ai/types";
import { addJudge, calibrationRow, emptyLangJudge, issueLabels, judgeFromRow, judgeOf, meanOf, parseIssues, playingNative, suggestThreshold, worstNative } from "./judge";

describe("Г4 voice_judge: контракт", () => {
  it("ответ модели в мягкой форме: число строкой, код в другом регистре, строки вместо объектов, неизвестный код — выкинуть", () => {
    const out = outputSchemas.voice_judge.parse({
      spokenLang: " EN ",
      native: "2,4",
      issues: ["Accent", { code: "STRESS", note: "  'deVELopment'  " }, { code: "timbre", note: "не наш код" }],
    });
    expect(out).toEqual({ spokenLang: "en", native: 2, issues: [{ code: "accent", note: "" }, { code: "stress", note: "'deVELopment'" }] });
  });

  it("без оценки ответа нет (роутер пойдёт к следующей попытке); вне 1–5 — тоже", () => {
    expect(outputSchemas.voice_judge.safeParse({ spokenLang: "en", issues: [] }).success).toBe(false);
    expect(outputSchemas.voice_judge.safeParse({ spokenLang: "en", native: 7 }).success).toBe(false);
  });

  it("вход: только языки библиотеки, клип ≤ 60 с, текст фразы обязателен", () => {
    const ok = { audioBase64: "AA==", mimeType: "audio/mpeg", durationSec: 3, lang: "kk", text: "Асықпаңыз." };
    expect(inputSchemas.voice_judge.safeParse(ok).success).toBe(true);
    expect(inputSchemas.voice_judge.safeParse({ ...ok, lang: "de" }).success).toBe(false);
    expect(inputSchemas.voice_judge.safeParse({ ...ok, durationSec: 61 }).success).toBe(false);
    expect(inputSchemas.voice_judge.safeParse({ ...ok, text: " " }).success).toBe(false);
  });
});

describe("Г4: строка клипа", () => {
  it("judgeOf → поля judge_*; judgeFromRow читает jsonb и строкой", () => {
    const j = judgeOf({ spokenLang: "ru", native: 1, issues: [{ code: "wrong_language", note: "Russian" }] }, "gemini-3.6-flash", new Date("2026-12-20T00:00:00Z"));
    expect(j).toEqual({ judge_native: 1, judge_lang: "ru", judge_issues: [{ code: "wrong_language", note: "Russian" }], judge_model: "gemini-3.6-flash", judged_at: "2026-12-20T00:00:00.000Z" });
    expect(judgeFromRow({ ...j, judge_issues: JSON.stringify(j.judge_issues) })).toEqual(j);
    expect(judgeFromRow({ judge_native: null })).toBeNull();
    expect(parseIssues([{ code: "nope" }, { code: "cut_off", note: 5 }])).toEqual([{ code: "cut_off", note: "5" }]);
    expect(issueLabels(j.judge_issues)).toEqual(["не тот язык"]);
  });

  it("худшая оценка фразы и оценка играющего дубля", () => {
    const takes = [{ judge_native: 4 }, null, { judge_native: 2 }];
    expect(worstNative(takes)).toBe(2);
    expect(worstNative([null, {}])).toBeNull();
    expect(playingNative({ row: { chosen: 2 }, takes })).toBe(2);
    expect(playingNative({ row: null, takes })).toBe(4);
  });

  it("итог по языку: средняя и ≤ 3", () => {
    const acc = emptyLangJudge();
    for (const n of [5, 4, 3, 2]) addJudge(acc, n);
    addJudge(acc, null);
    addJudge(acc, null, true);
    expect(acc).toEqual({ takes: 6, judged: 4, sum: 14, low: 2, error: 1, unjudged: 1 });
    expect(meanOf(acc)).toBe(3.5);
  });
});

describe("Г4: калибровка", () => {
  it("распределение и доли по набору", () => {
    expect(calibrationRow({ name: "плохой", natives: [1, 2, 2, 3, 5] })).toEqual({ name: "плохой", n: 5, dist: [1, 2, 1, 0, 1], mean: 2.6, le2: 0.6, ge4: 0.2 });
  });

  it("порог разводит наборы уверенно — separates; перекрываются — нет", () => {
    const sharp = suggestThreshold([1, 2, 2, 2, 1, 2, 3, 2, 2, 1], [5, 5, 4, 4, 5, 4, 5, 5, 3, 5]);
    expect(sharp).toMatchObject({ threshold: 3, separates: true });
    expect(sharp!.badCut).toBe(0.9);
    const blurry = suggestThreshold([3, 4, 4, 3, 5, 4], [4, 4, 5, 3, 4, 5]);
    expect(blurry!.separates).toBe(false);
    expect(suggestThreshold([], [5])).toBeNull();
  });
});
