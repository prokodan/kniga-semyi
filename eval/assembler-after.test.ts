// #447: eval сборщика «после» — база #453, ворота и отчёт; прогон в mock (ключи не тратим).
// #498: модели сборки (первая — основная), прошлый отчёт #483, доля отклонённых и цена главы числом, кейсы #483.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { chapterPrice, gates, parseAfterBaseline, parseBaseline, rejectedShare, renderCompareReport, runAssemblerCompared, type AfterRun, type AsmRunCompared, type ChapterCost } from "./assembler-after";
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

describe("#498: модели сборки, прошлый отчёт, доля отклонённых, цена главы", () => {
  it("прошлый отчёт «после» (#483, Flash-Lite, судья Flash): 10 личностей, связность 3,29, перечень имён 7 из 230, собрано 28, отклонено 10", () => {
    const rows = parseAfterBaseline(readFileSync("eval/baseline/assembler-after.md", "utf8"));
    expect(rows.map((b) => b.persona)).toEqual(["saule", "lyudmila", "nikolai", "oksana", "kim", "pak", "tsoi", "galina", "kuljamal", "serik"]);
    expect(rows.reduce((n, b) => n + b.coherence!, 0) / rows.length).toBeCloseTo(3.29, 2);
    expect(rows.reduce((n, b) => n + b.namesFlagged, 0)).toBe(7);
    expect(rows.reduce((n, b) => n + b.namesParagraphs, 0)).toBe(230);
    expect([rows.reduce((n, b) => n + b.assembled, 0), rows.reduce((n, b) => n + b.rejected, 0)]).toEqual([28, 10]);
    expect(rows.find((b) => b.persona === "saule")).toMatchObject({ coherence: 3.83, voice: 0.82, facts: { found: 11, distorted: 0, lost: 1 }, assembled: 6, rejected: 2 });
  });

  it("доля отклонённых — числом, с причинами по видам проверок", () => {
    const after = { chapters: [{ status: "assembled", reasons: [] }, { status: "rejected", reasons: ["facts: новый год", "coherence: связность 2.60 ниже порога 3.2"] }, { status: "rejected", reasons: ["coherence: связность 3.00 ниже порога 3.2"] }, { status: "assembled", reasons: [] }] } as unknown as AfterRun;
    const r = rejectedShare([{ after }]);
    expect(r).toMatchObject({ rejected: 2, total: 4, share: 0.5 });
    expect([...r.reasons.entries()]).toEqual([["facts", 1], ["coherence", 2]]);
  });

  it("цена главы: сборка (с повторами, по цене живых вызовов) + одна оценка; после смены цены — отдельно", () => {
    const cost: ChapterCost = {
      label: "Flash",
      chapters: 10,
      // 12 заходов на 10 глав: 10 живых (по $0.02) и 2 из кэша
      assemble: { model: "gemini-3.6-flash", calls: 10, cached: 2, inputTokens: 60_000, outputTokens: 40_000, usd: 0.2, usdNext: 0.4 },
      judge: { model: "gpt-5.4-mini", calls: 20, cached: 0, inputTokens: 100_000, outputTokens: 6_000, usd: 0.1, usdNext: 0.1 },
    };
    const p = chapterPrice(cost)!;
    expect(p.callsPerChapter).toBeCloseTo(1.2, 5);
    expect(p.assemble).toBeCloseTo(0.024, 5);
    expect(p.judge).toBeCloseTo(0.005, 5);
    expect(p.total).toBeCloseTo(0.029, 5);
    expect(p.totalNext).toBeCloseTo(0.053, 5);
    expect(chapterPrice({ ...cost, assemble: { ...cost.assemble, calls: 0 } })).toBeNull(); // всё из кэша — цены нет
  });

  it("две модели сборки в mock: первая — основная (ворота), вторая — вариант; в отчёте — сравнение, доля отклонённых, цена и кейсы #483", async () => {
    const stories = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const seen: string[] = [];
    const variant = (key: string) => {
      const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
      return { key, label: key === "flash" ? "Flash" : "Flash-Lite", ai: { run: ((step, input, opts) => (seen.push(`${key}:${step}`), router.run(step, input, opts))) as typeof router.run } };
    };
    const r = await runAssemblerCompared({ persona: loadPersona("saule"), ai: stories, blocks: ["roots"], mode: "mock" }, [variant("flash"), variant("flash-lite")]);
    expect(r.afterLabel).toBe("Flash");
    expect(r.variants!.map((v) => v.key)).toEqual(["flash-lite"]);
    expect(new Set(seen)).toEqual(new Set(["flash:assemble", "flash-lite:assemble"])); // истории — общим роутером, сборка — своим
    expect(r.after!.cases.map((c) => c.id)).toEqual(["483-fragment", "483-subject", "483-interviewer", "483-ladder", "483-repeat", "531-subject", "531-ladder-head", "531-naming"]);
    const costs: ChapterCost[] = [{ label: "Flash", chapters: 1, assemble: { model: "gemini-3.6-flash", calls: 1, cached: 0, inputTokens: 6000, outputTokens: 4000, usd: 0.0195, usdNext: 0.039 }, judge: null }];
    const md = renderCompareReport(
      { startedAt: "2026-12-01T12:00:00.000Z", mode: "mock", label: "после", models: { edit: ["mock"], judge: ["mock"], assemble: [{ label: "Flash", models: ["mock"] }, { label: "Flash-Lite", models: ["mock"] }] }, runs: [r] },
      { baseline, afterBaseline: parseAfterBaseline(readFileSync("eval/baseline/assembler-after.md", "utf8")), costs, print: [{ persona: "saule", block: "roots" }] },
    );
    expect(md).toContain("## Ворота включения флага (§4) — сборка: Flash");
    expect(md).toContain("Доля отклонённых глав (числом):");
    expect(md).toContain("## Модели сборки — сравнение (#498)");
    expect(md).toContain("| Байжанова Сәуле Ахметқызы (saule) | 3.42 · 3.83 |"); // база #453 · Flash-Lite #483
    expect(md).toContain("Flash-Lite #483 (прошлый отчёт): 10 из 38 (26 %)");
    expect(md).toContain("## Цена главы (#498)");
    expect(md).toContain("**$0.019**"); // $0.0195 за главу
    expect(md).toContain("## Кейсы главы «Корни» Сәуле из #483");
    expect(md).toContain("| 483-ladder |");
  });
});
