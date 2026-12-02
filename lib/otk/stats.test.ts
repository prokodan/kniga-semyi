import { describe, expect, it } from "vitest";
import type { PairwiseVerdict } from "./result";
import { OTK_THRESHOLDS } from "./spec";
import { bootstrapMean, calibrationFrom, marginFor, preference } from "./stats";

const many = (v: PairwiseVerdict, n: number): PairwiseVerdict[] => Array.from({ length: n }, () => v);

describe("ОТК: статистика попарного сравнения", () => {
  it("bootstrap воспроизводим и накрывает среднее", () => {
    const xs = [1, 1, 0.5, 0, 1, 0.5, 0.5, 1, 0, 1, 1, 0.5];
    const a = bootstrapMean(xs);
    const b = bootstrapMean(xs);
    expect(a).toEqual(b);
    expect(a.lo).toBeLessThanOrEqual(a.mean);
    expect(a.hi).toBeGreaterThanOrEqual(a.mean);
    expect(a.hi - a.lo).toBeGreaterThan(0.2);
  });

  it("вердикты: лучше / не хуже / хуже / мало данных", () => {
    expect(preference([...many("chapter", 20), ...many("tie", 8), ...many("stories", 4)]).verdict).toBe("better");
    expect(preference([...many("chapter", 8), ...many("tie", 16), ...many("stories", 8)]).verdict).toBe("not_worse");
    expect(preference([...many("chapter", 3), ...many("tie", 8), ...many("stories", 21)]).verdict).toBe("worse");
    expect(preference(many("chapter", OTK_THRESHOLDS.pairwise.minChapters - 1)).verdict).toBe("insufficient");
    // средняя ниже допуска, но интервал ещё накрывает 0,5 — честно «мало данных», а не «не хуже»
    const p = preference([...many("chapter", 4), ...many("tie", 2), ...many("stories", 8)]);
    expect(p.share).toBeLessThan(0.5 - p.margin);
    expect(p.hi).toBeGreaterThanOrEqual(0.5);
    expect(p.verdict).toBe("insufficient");
  });

  it("допуск «не хуже» — из калибровки: 2σ/√n; без замера — запасной из спецификации", () => {
    expect(marginFor(null, 32)).toBe(OTK_THRESHOLDS.pairwise.marginFallback);
    const cal = calibrationFrom([
      { verdicts: ["chapter", "chapter", "tie"], agreed: [true, true, false] },
      { verdicts: ["tie", "tie", "tie"], agreed: [true, true, true] },
      { verdicts: ["stories", "tie", "stories"], agreed: [true, false, true] },
    ]);
    expect(cal.source).toBe("measured");
    expect(cal.chapters).toBe(3);
    expect(cal.flipShare).toBeCloseTo(2 / 3, 5);
    expect(cal.orderDisagreeShare).toBeCloseTo(2 / 9, 5);
    expect(cal.sd).toBeGreaterThan(0);
    expect(marginFor(cal, 36)).toBeCloseTo(Math.max(0.02, (2 * cal.sd) / 6), 6);
    expect(calibrationFrom([{ verdicts: ["tie"] }]).source).toBe("fallback");
  });
});
