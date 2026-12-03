// #607: параллельные запросы внутри личности — ограничение одновременности, стабильный порядок, общий темп, тот же отчёт.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiRouter, RunOptions, RunResult } from "@/lib/ai/router";
import type { AiInput, AiStep } from "@/lib/ai/types";
import { runAssemblerCompared } from "./assembler-after";
import { evalConcurrency, mapLimit } from "./concurrency";
import { instrument } from "./quality";
import { loadPersona } from "./sim/persona";

const tick = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

describe("mapLimit", () => {
  it("не больше limit сразу; результаты в порядке входа, хотя заканчивают в другом", async () => {
    let active = 0;
    let peak = 0;
    const finished: number[] = [];
    const out = await mapLimit([40, 5, 30, 1, 20, 10], 3, async (ms, i) => {
      active += 1;
      peak = Math.max(peak, active);
      await tick(ms);
      active -= 1;
      finished.push(i);
      return `${i}:${ms}`;
    });
    expect(out).toEqual(["0:40", "1:5", "2:30", "3:1", "4:20", "5:10"]);
    expect(peak).toBe(3);
    expect(finished).not.toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("limit 1 — строго по очереди; пустой список; ошибка останавливает новые вызовы", async () => {
    const order: number[] = [];
    await mapLimit([1, 2, 3], 1, async (x) => {
      order.push(x);
      await tick(1);
      order.push(-x);
    });
    expect(order).toEqual([1, -1, 2, -2, 3, -3]);
    expect(await mapLimit([], 4, async () => 1)).toEqual([]);
    const started: number[] = [];
    await expect(
      mapLimit([1, 2, 3, 4, 5], 1, async (x) => {
        started.push(x);
        if (x === 2) throw new Error("стоп");
      }),
    ).rejects.toThrow("стоп");
    expect(started).toEqual([1, 2]);
  });

  it("EVAL_CONCURRENCY: по умолчанию 3, границы 1–8, мусор — 3", () => {
    expect(evalConcurrency({})).toBe(3);
    expect(evalConcurrency({ EVAL_CONCURRENCY: "1" })).toBe(1);
    expect(evalConcurrency({ EVAL_CONCURRENCY: "0" })).toBe(1);
    expect(evalConcurrency({ EVAL_CONCURRENCY: "50" })).toBe(8);
    expect(evalConcurrency({ EVAL_CONCURRENCY: "много" })).toBe(3);
  });
});

describe("instrument: темп общий на роутер при параллельных вызовах", () => {
  const live = (latency: number, cachedSteps: AiStep[] = []) => {
    const starts: number[] = [];
    const t0 = performance.now();
    const router = {
      async runWithMeta<S extends AiStep>(step: S): Promise<RunResult<S>> {
        const cached = cachedSteps.includes(step);
        if (!cached) starts.push(performance.now() - t0);
        await tick(cached ? 0 : latency);
        return { output: { answer: "да" } as never, provider: "gemini", model: "m", cached, attempts: [] };
      },
    };
    return { router, starts };
  };
  const input = { persona: "p", question: "q", history: [] };

  it("шесть живых вызовов сразу: старты не чаще interval, все ответы получены", async () => {
    const { router, starts } = live(120);
    const inst = instrument(router, { minIntervalMs: 40 });
    const t0 = performance.now();
    await Promise.all(Array.from({ length: 6 }, () => inst.ai.run("persona_reply", input)));
    const total = performance.now() - t0;
    expect(starts).toHaveLength(6);
    for (let i = 1; i < starts.length; i++) expect(starts[i]! - starts[i - 1]!).toBeGreaterThanOrEqual(38);
    // по очереди было бы 6 × (120 + 40) ≈ 960 мс; параллельно — старты через 40 мс + один ответ
    expect(total).toBeLessThan(700);
    expect(inst.steps().persona_reply?.calls).toBe(6);
  });

  it("ответы из кэша темп не держат: двадцать вызовов сразу проходят без пауз", async () => {
    const { router } = live(0, ["persona_reply"]);
    const inst = instrument(router, { minIntervalMs: 200 });
    const t0 = performance.now();
    await Promise.all(Array.from({ length: 20 }, () => inst.ai.run("persona_reply", input)));
    expect(performance.now() - t0).toBeLessThan(190);
    expect(inst.steps().persona_reply?.cached).toBe(20);
  });
});

describe("прогон сборщика: параллельно = по очереди", () => {
  /** Роутер mock с задержкой ответа — как живая модель, только без ключей. */
  const slow = (ms: number): { ai: Pick<AiRouter, "run">; peak: () => number } => {
    const inner = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    let active = 0;
    let peak = 0;
    return {
      peak: () => peak,
      ai: {
        async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: RunOptions) {
          active += 1;
          peak = Math.max(peak, active);
          try {
            await tick(ms);
            return await inner.run(step, input, opts);
          } finally {
            active -= 1;
          }
        },
      },
    };
  };

  it("Сәуле, три главы: отчёт при concurrency 4 совпадает с concurrency 1 до байта; одновременно — не больше 4 на сторону", async () => {
    const persona = loadPersona("saule");
    const blocks = ["roots", "childhood", "youth"] as const;
    const seq = slow(2);
    const par = slow(2);
    const judged = { seq: [] as string[], par: [] as string[] };
    const a = await runAssemblerCompared({ persona, ai: seq.ai, blocks: [...blocks], mode: "mock", concurrency: 1, onJudged: (x) => judged.seq.push(x.block) });
    const b = await runAssemblerCompared({ persona, ai: par.ai, blocks: [...blocks], mode: "mock", concurrency: 4, onJudged: (x) => judged.par.push(x.block) });
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    expect(judged.par).toEqual(judged.seq);
    expect(a.after!.chapters.map((c) => c.block)).toEqual([...blocks]);
    expect(seq.peak()).toBe(1);
    expect(par.peak()).toBeGreaterThan(1);
    // «без флага» и «с флагом» у личности из таблиц идут вместе, у каждой стороны — свой предел: всего не больше 2 × 4
    expect(par.peak()).toBeLessThanOrEqual(8);
  }, 60_000);
});
