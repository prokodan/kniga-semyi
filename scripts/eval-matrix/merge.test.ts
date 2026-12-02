import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { StepCost } from "@/eval/assembler-after";
// @ts-expect-error — .mjs без типов (служебный скрипт workflow)
import { unionCaches } from "./cache-union.mjs";
import { mergeParts, type Part } from "./merge";

const cost = (model: string, calls: number, usd: number): StepCost => ({ model, calls, cached: 1, inputTokens: calls * 100, outputTokens: calls * 10, usd, usdNext: usd * 2 });

function part(persona: string, startedAt: string, o: { edit?: string[]; asm?: StepCost; judge?: StepCost | null } = {}): Part {
  return {
    startedAt,
    mode: "gemini",
    label: "t",
    commit: "abc",
    models: { edit: o.edit ?? [], judge: ["gpt-5.4-mini"], assemble: [{ label: "Flash-Lite", models: ["gemini-3.5-flash-lite"] }] },
    runs: [{ persona } as Part["runs"][number]],
    steps: { edit: { calls: 3, cached: 1, totalMs: 10, models: o.edit ?? [] } },
    costs: [{ label: "Flash-Lite", chapters: 2, assemble: o.asm ?? cost("gemini-3.5-flash-lite", 4, 0.01), judge: o.judge === undefined ? cost("gpt-5.4-mini", 2, 0.02) : o.judge }],
  };
}

describe("mergeParts — части матрицы как один последовательный прогон", () => {
  it("порядок личностей, модели, цена главы — суммой, дата — самая ранняя", () => {
    const { summary, costs, steps } = mergeParts(
      [part("saule", "2026-12-02T10:05:00Z", { edit: ["b"] }), part("kim", "2026-12-02T10:00:00Z", { edit: ["a", "b"], judge: null })],
      ["kim", "saule"],
    );
    expect(summary.runs.map((r) => r.persona)).toEqual(["kim", "saule"]);
    expect(summary.startedAt).toBe("2026-12-02T10:00:00Z");
    expect(summary.models?.edit).toEqual(["a", "b"]);
    expect(summary.models?.assemble).toEqual([{ label: "Flash-Lite", models: ["gemini-3.5-flash-lite"] }]);
    expect(costs).toHaveLength(1);
    expect(costs[0]!.chapters).toBe(4);
    expect(costs[0]!.assemble.calls).toBe(8);
    expect(costs[0]!.assemble.usd).toBeCloseTo(0.02);
    expect(costs[0]!.judge?.calls).toBe(2);
    expect(steps.edit?.calls).toBe(6);
  });

  it("#494: цена перевода главы — суммой; нет ни у кого — нет и в итоге", () => {
    const withLang = (persona: string, chapters: number): Part => ({ ...part(persona, "x"), langCost: { translate: cost("gemini-3.5-flash-lite", 2, 0.01), back: cost("gpt-5.4-mini", 1, 0.02), chapters } });
    const { langCost } = mergeParts([withLang("kim", 2), withLang("pak", 3)], ["kim", "pak"]);
    expect(langCost?.chapters).toBe(5);
    expect(langCost?.translate.calls).toBe(4);
    expect(langCost?.back.usd).toBeCloseTo(0.04);
    expect(mergeParts([part("kim", "x")], ["kim"]).langCost).toBeUndefined();
  });

  it("оценщик без живых вызовов — null, как у последовательного прогона", () => {
    const { costs } = mergeParts([part("kim", "x", { judge: null })], ["kim"]);
    expect(costs[0]!.judge).toBeNull();
  });
});

describe("unionCaches — кэш eval из нескольких задач", () => {
  it("объединяет одноимённые файлы, первый ответ не перезаписывается", () => {
    const root = mkdtempSync(path.join(tmpdir(), "evalcache-"));
    const [t, a, b] = ["t", "a", "b"].map((d) => path.join(root, d)) as [string, string, string];
    for (const d of [t, a, b]) mkdirSync(d);
    writeFileSync(path.join(t, "cache.json"), JSON.stringify({ k1: "base" }));
    writeFileSync(path.join(a, "cache.json"), JSON.stringify({ k1: "other", k2: "a" }));
    writeFileSync(path.join(b, "cache.json"), JSON.stringify({ k3: "b" }));
    writeFileSync(path.join(b, "judge-openai.json"), JSON.stringify({ j: 1 }));
    writeFileSync(path.join(b, "broken.json"), "{");
    const stats = unionCaches(t, [a, b]);
    expect(JSON.parse(readFileSync(path.join(t, "cache.json"), "utf8"))).toEqual({ k1: "base", k2: "a", k3: "b" });
    expect(JSON.parse(readFileSync(path.join(t, "judge-openai.json"), "utf8"))).toEqual({ j: 1 });
    expect(stats["cache.json"]).toEqual({ total: 3, added: 2 });
  });
});
