// ОТК #609: сравнение судей — разбор --judges, «два судьи», метрики и таблица.
import { describe, expect, it } from "vitest";
import type { ChapterSource } from "@/lib/book/assemble/source";
import type { CalibrationSample } from "./calibrate";
import { combineJudges, judgeLines, judgeStats, measureJudge, ORDER_AGREE_TARGET, parseJudges, renderJudges, type JudgeMeasure, type JudgeRow } from "./judges";

const J = (verdict: "chapter" | "tie" | "stories", agreed = true) => ({ verdict, agreed });
const row = (title: string, judgings: JudgeRow["judgings"]): JudgeRow => ({ persona: "saule", title, judgings, errors: [] });
const usage = (usd: number, calls = 12) => ({ calls, inputTokens: 1000, outputTokens: 100, usd, avgMs: 4000 });

describe("ОТК #609: сравнение судей", () => {
  it("--judges: одиночные модели и пары через «+»; модель пары добавляется одиночной; мусор — ошибка", () => {
    expect(parseJudges("gpt-5.4-mini, gpt-5.4, gpt-5.4-mini+gpt-5.4").map((j) => j.key)).toEqual(["gpt-5.4-mini", "gpt-5.4", "gpt-5.4-mini+gpt-5.4"]);
    expect(parseJudges("a+b").map((j) => j.key)).toEqual(["a", "b", "a+b"]);
    expect(parseJudges("a,a").length).toBe(1);
    expect(() => parseJudges("a+a")).toThrow(/две разные/);
    expect(() => parseJudges("a+b+c")).toThrow(/пара/);
    expect(() => parseJudges(" , ")).toThrow(/пусто/);
  });

  it("два судьи: итог засчитан, только если оба ответили одно и то же и порядки у каждого согласны; иначе «равно»", () => {
    const a = [row("Корни", [J("chapter"), J("chapter"), J("stories"), J("chapter", true), null])];
    const b = [row("Корни", [J("chapter"), J("tie"), J("stories"), J("chapter", false), J("chapter")])];
    const both = combineJudges(a, b)[0]!.judgings;
    expect(both).toEqual([J("chapter"), J("tie", false), J("stories"), J("tie", false), null]);
  });

  it("метрики: согласие порядков, σ между повторами, чувствительность; цель ≥ 70 %", () => {
    // глава 1 — стабильна; глава 2 — гуляет и порядки не согласны
    const rows = [row("Корни", [J("chapter"), J("chapter"), J("chapter")]), row("Детство", [J("tie", false), J("chapter"), J("tie", false)])];
    const s = judgeStats(rows);
    expect(s).toMatchObject({ chapters: 2, judgings: 6, failed: 0, wins: 4, ties: 2, losses: 0, flipShare: 0.5 });
    expect(s.orderAgree).toBeCloseTo(4 / 6);
    expect(s.decisive).toBeCloseTo(4 / 6);
    expect(s.sd).toBeGreaterThan(0);
    expect(ORDER_AGREE_TARGET).toBe(0.7);
  });

  it("таблица: строка «⚠️ Мозгам», нынешний судья помечен, цена пары — сумма двух моделей, цена на книгу — 8 глав", () => {
    const stable = [row("Корни", [J("chapter"), J("chapter")]), row("Детство", [J("tie"), J("tie")])];
    const shaky = [row("Корни", [J("tie", false), J("chapter")]), row("Детство", [J("tie", false), J("tie", false)])];
    const measures: JudgeMeasure[] = [
      { spec: { key: "mini", models: ["mini"] }, rows: shaky, usage: usage(0.04) },
      { spec: { key: "big", models: ["big"] }, rows: stable, usage: usage(0.4) },
    ];
    const lines = judgeLines(measures, parseJudges("mini,big,mini+big"));
    expect(lines.map((l) => l.key)).toEqual(["mini", "big", "mini+big"]);
    expect(lines[0]!.ok).toBe(false);
    expect(lines[1]!.ok).toBe(true);
    // 4 захода на модель: mini — $0,01 за заход, big — $0,10; пара — $0,11; книга — × 8
    expect(lines[2]!.perChapterUsd).toBeCloseTo(0.11);
    expect(lines[2]!.perBookUsd).toBeCloseTo(0.88);
    const md = renderJudges(lines, { chapters: 2, repeats: 2, current: "mini" });
    expect(md).toContain("⚠️ «Мозгам»: нужен выбор Данила по судье (#609) — таблица ниже");
    expect(md).toContain("**mini** (сейчас)");
    expect(md).toContain("🟢 100 % (4 из 4)");
    expect(md).toContain("🔴 25 % (1 из 4)");
    expect(md).toContain("Маршрут `judge` этим прогоном не меняется");
  });

  it("замер: каждый заход — мимо кэша и в двух порядках; сбой судьи — «без ответа», а не падение", async () => {
    const seen: { noCache?: boolean }[] = [];
    let n = 0;
    const ai = {
      run: async (_step: string, _input: unknown, opts?: { noCache?: boolean }) => {
        seen.push({ noCache: opts?.noCache });
        if (++n === 5) throw new Error("сеть");
        return { chapters: [], pairwise: { winner: "A", axes: { coherence: "A", order: "tie", voice: "tie", repeats: "tie" }, reason: "A связнее" } };
      },
    } as never;
    const src = { block: "roots", stories: [{ id: "s1", title: "Дом", text: "Мы жили в Уштобе.", question: "Где жили?", answers: ["В Уштобе."], followups: [] }], birthYear: 1940 } as unknown as ChapterSource;
    const samples: CalibrationSample[] = [{ persona: "saule", block: "roots", title: "Корни", src, text: "Мы жили в Уштобе." }];
    const rows = await measureJudge(ai, samples, { repeats: 3 });
    expect(seen.every((s) => s.noCache === true)).toBe(true);
    // судья-заглушка всегда выбирает «A»: в порядке A/B это глава, в B/A — рассказы → порядки не согласны → «равно»
    expect(rows[0]!.judgings[0]).toEqual({ verdict: "tie", agreed: false, picks: ["first", "first"] });
    // перекос по месту виден числом: все ответы — «первый вариант»
    expect(judgeStats(rows).position).toEqual({ first: 4, second: 0, tie: 0 });
    expect(rows[0]!.judgings.filter((j) => j === null).length).toBe(1);
    expect(rows[0]!.errors.length).toBe(1);
  });
});
