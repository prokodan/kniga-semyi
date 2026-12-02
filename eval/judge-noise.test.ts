import { describe, expect, it } from "vitest";
import type { AiRouter } from "@/lib/ai/router";
import { measureJudgeNoise, noiseStats, pickNoiseSamples, renderNoise, type NoiseSample } from "./judge-noise";

const sample = (persona: string, block: string, first = 3): NoiseSample => ({
  persona,
  block: block as NoiseSample["block"],
  title: block,
  src: { block: block as NoiseSample["block"], storytellerName: persona, gender: "f", packs: ["general"], stories: [], entities: [] },
  text: "Родилась я в Үштөбе.",
  first,
});

describe("#527: шум оценщика связности", () => {
  it("главы для замера — сначала по одной от личности, потом остальные", () => {
    const all = [sample("saule", "roots"), sample("saule", "love"), sample("kim", "roots"), sample("pak", "work")];
    expect(pickNoiseSamples(all, 3).map((s) => `${s.persona}:${s.block}`)).toEqual(["saule:roots", "kim:roots", "pak:work"]);
    expect(pickNoiseSamples(all, 6)).toHaveLength(4);
  });

  it("каждая глава оценивается мимо кэша нужное число раз; сбой одной оценки — не срыв замера", async () => {
    const seen: (boolean | undefined)[] = [];
    const scores = [3, 3, 4, 2, 3, 3];
    let n = 0;
    const ai = {
      run: async (_step: string, input: { coherence: { chapters: { id: string }[] } }, opts?: { noCache?: boolean }) => {
        seen.push(opts?.noCache);
        const v = scores[n++ % scores.length]!;
        return { scores: [], coherence: [{ id: input.coherence.chapters[0]!.id, seams: v, flow: v, order: v, consistency: v, repeats: v, comment: "" }] };
      },
    } as unknown as Pick<AiRouter, "run">;
    const rows = await measureJudgeNoise(ai, [sample("saule", "roots"), sample("kim", "roots")], 3);
    expect(seen).toEqual(Array(6).fill(true));
    expect(rows.map((r) => r.avgs)).toEqual([[3, 3, 4], [2, 3, 3]]);
    const s = noiseStats(rows, 2.8);
    expect(s).toMatchObject({ chapters: 2, repeats: 3, meanRange: 1, maxRange: 1, flips: 1 });
    expect(s.sd).toBeCloseTo(Math.sqrt((2 * (2 / 3)) / 4), 5);
    const md = renderNoise(rows, { judge: "gpt-5.4-mini", totalChapters: 38 });
    expect(md).toContain("| saule · roots | 3,00 | 3,00 · 3,00 · 4,00 | 1,00 |");
    expect(md).toMatch(/Средняя по 38 главам/);
  });

  it("нет повторов — «не измерен», без деления на ноль", () => {
    expect(noiseStats([])).toMatchObject({ chapters: 0, sd: 0, meanRange: 0 });
    expect(renderNoise([])).toContain("Не измерен");
  });
});

describe("#527: ворота «не хуже» по замеру шума", () => {
  it("шум разности средних: 2σ·√2/√n; замер 02.12 (σ 0,24) — ±0,11 на 38 главах; нет замера — запасные ±0,25", async () => {
    const { COHERENCE_NOISE, gateNoise } = await import("./assembler-after");
    expect(gateNoise(0.24, 38)).toBeCloseTo(0.11, 2);
    expect(gateNoise(0.24, 16)).toBeCloseTo(0.17, 2);
    expect(gateNoise(0, 38)).toBe(COHERENCE_NOISE);
    expect(gateNoise(0.24, 0)).toBe(COHERENCE_NOISE);
  });
});
