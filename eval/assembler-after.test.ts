// #447: eval сборщика «после» — база #453, ворота и отчёт; прогон в mock (ключи не тратим).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { gates, parseBaseline, renderCompareReport, runAssemblerCompared, type AsmRunCompared } from "./assembler-after";
import { loadPersona } from "./sim/persona";

const baseline = parseBaseline(readFileSync("eval/baseline/assembler-before.md", "utf8"));

describe("база «до» из #453 (eval/baseline/assembler-before.md)", () => {
  it("10 личностей; связность 3,49, перечень имён 11 из 328, голос 94 %", () => {
    expect(baseline.map((b) => b.persona)).toEqual(["saule", "lyudmila", "nikolai", "oksana", "kim", "pak", "tsoi", "galina", "kuljamal", "serik"]);
    const mean = baseline.reduce((n, b) => n + b.coherence!, 0) / baseline.length;
    expect(mean).toBeCloseTo(3.49, 2);
    expect(baseline.reduce((n, b) => n + b.namesFlagged, 0)).toBe(11);
    expect(baseline.reduce((n, b) => n + b.namesParagraphs, 0)).toBe(328);
    expect(baseline.find((b) => b.persona === "saule")).toMatchObject({ coherence: 3.42, voice: 0.94, facts: { found: 11, distorted: 0, lost: 1 } });
    expect(baseline.find((b) => b.persona === "kuljamal")!.voice).toBeNull();
  });

  it("база в виде assembler.json читается так же", () => {
    const json = JSON.stringify({ startedAt: "", mode: "mock", label: "до", runs: [{ persona: "kim", coherence: 4, names: { flagged: 1, paragraphs: 5, share: 0.2 }, voice: { share: 0.94 }, facts: { found: 3, distorted: 0, lost: 7 } }] });
    expect(parseBaseline(json)).toEqual([{ persona: "kim", coherence: 4, namesFlagged: 1, namesParagraphs: 5, voice: 0.94, facts: { found: 3, distorted: 0, lost: 7 } }]);
  });
});

describe("ворота включения флага (§4)", () => {
  const run = (o: { before: number; after: number; flagged?: number; lost?: string[]; found?: [number, number] }): AsmRunCompared =>
    ({
      persona: "x",
      name: "Икс",
      coherence: o.before,
      names: { paragraphs: 10, flagged: 1, share: 0.1 },
      facts: { found: o.found?.[0] ?? 5, distorted: 0, lost: 0 },
      after: { coherence: o.after, names: { paragraphs: 10, flagged: o.flagged ?? 0, share: 0 }, facts: { found: o.found?.[1] ?? 5, distorted: 0, lost: 0 }, lostInAssembly: o.lost ?? [] },
    }) as unknown as AsmRunCompared;

  it("всё зелёное: связность выше, перечень имён 0, факты не хуже, потерь нет", () => {
    expect(gates([run({ before: 3.5, after: 4.2 })]).map((g) => g.ok)).toEqual([true, true, true, true]);
  });

  it("красное: связность не выросла / перечень имён остался / факт потерян", () => {
    expect(gates([run({ before: 3.5, after: 3.5 })])[0]!.ok).toBe(false);
    expect(gates([run({ before: 3.5, after: 4, flagged: 1 })])[1]!.ok).toBe(false);
    expect(gates([run({ before: 3.5, after: 4, found: [5, 4] })])[2]!.ok).toBe(false);
    const g = gates([run({ before: 3.5, after: 4, lost: ["1949 — родилась в Үштөбе"] })])[3]!;
    expect(g.ok).toBe(false);
    expect(g.detail).toContain("1949");
  });
});

describe("прогон «без флага → с флагом» в mock", () => {
  it("Сәуле, «Корни»: обе стороны посчитаны, отчёт с воротами, базой и текстом главы", async () => {
    const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const r = await runAssemblerCompared({ persona: loadPersona("saule"), ai: router, blocks: ["roots"], mode: "mock" });
    expect(r.chapters).toHaveLength(1);
    expect(r.after!.chapters).toHaveLength(1);
    expect(r.after!.chapters[0]).toMatchObject({ block: "roots", stories: 7 });
    expect(r.after!.assembled + r.after!.rejected).toBe(1);
    expect(r.after!.lostInAssembly).toEqual([]);
    const md = renderCompareReport({ startedAt: "2026-12-01T05:00:00.000Z", mode: "mock", label: "после", runs: [r] }, { baseline, print: [{ persona: "saule", block: "roots" }] });
    expect(md).toContain("## Ворота включения флага");
    expect(md).toContain("3.42 → 3.00 →"); // база #453 → без флага (заглушка-оценщик) → с флагом
    expect(md).toContain("=== CHAPTER-BEGIN");
    expect(md).toContain("mock, оценка не показательна");
  });
});
