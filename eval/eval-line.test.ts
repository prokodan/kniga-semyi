// #950: основной прогон eval идёт редактором прода — edit v2 (prompts/edit.v2.md + edit.asr.md), а не удалённым edit v1.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadPersona } from "@/eval/sim/persona";
import { runSimulation } from "@/eval/sim/run";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiRouter } from "@/lib/ai/router";

/** Входы шага edit одного прогона симулятора (mock) */
async function editInputs(asrFix: boolean): Promise<Record<string, unknown>[]> {
  const inputs: Record<string, unknown>[] = [];
  const base = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const ai = { ...base, run: ((step: never, input: never, opts: never) => {
    if (step === "edit") inputs.push(input);
    return base.run(step, input, opts);
  }) as AiRouter["run"] };
  await runSimulation({ persona: loadPersona("kim"), ai, maxQuestions: 2, mode: "mock", bookAssembler: true, asrFix });
  return inputs;
}

describe("#950: базовая линия eval", () => {
  it("вход edit — как у прода: пары «уточнение → ответ» и поле сомнительных мест", async () => {
    const on = await editInputs(true);
    expect(on.length).toBeGreaterThan(0);
    for (const i of on) {
      expect(Array.isArray(i.followups)).toBe(true);
      expect(i.asr_unsure).toEqual([]);
    }
    for (const i of await editInputs(false)) expect(i).not.toHaveProperty("asr_unsure");
  });

  it("scripts/eval.ts гонит один прогон — edit v2, без сравнения «выкл → вкл»", () => {
    const src = readFileSync("scripts/eval.ts", "utf8");
    expect(src).toMatch(/bookAssembler: true,\s+asrFix: true,/);
    expect(src.match(/runAll\(\)/g)).toHaveLength(1);
    expect(src).not.toContain("book_assembler.json");
  });
});
