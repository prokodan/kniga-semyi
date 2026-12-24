// [А4]: придыхание и шёпот по звуку — на синтетическом голосе (импульсы через резонансы) и том же «рте» с шумом вместо голоса.
import { describe, expect, it } from "vitest";
import type { Pcm } from "./audio";
import { BREATH_V, breathFault, breathStale, clipBreath, isBreathFault, measureBreath } from "./breath";

const RATE = 24_000;
/** Речь: слоги по 0,3 с через 0,1 с; breath(t) — доля воздуха в источнике: 0 — голос, 1 — шёпот. */
function speech(breath: (t: number) => number, { f0 = 190, sec = 3 } = {}): Pcm {
  const samples = new Float32Array(RATE * sec);
  let phase = 0;
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const state = [0, 0, 0, 0];
  for (let i = 0; i < samples.length; i++) {
    const t = i / RATE;
    phase += (f0 * (1 + 0.05 * Math.sin(2 * Math.PI * 1.3 * t))) / RATE;
    const pulse = phase >= 1 ? 1 : 0;
    if (pulse) phase -= 1;
    const b = breath(t);
    let y = t % 0.4 < 0.3 ? pulse * (1 - b) + rnd() * 0.13 * b : 0;
    for (const [k, [f, r]] of ([[600, 0.98], [1300, 0.97]] as const).entries()) {
      const out = y + 2 * r * Math.cos((2 * Math.PI * f) / RATE) * state[k * 2]! - r * r * state[k * 2 + 1]!;
      state[k * 2 + 1] = state[k * 2]!;
      state[k * 2] = out;
      y = out * 0.1;
    }
    samples[i] = y + rnd() * 0.0005;
  }
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  return { sampleRate: RATE, samples: samples.map((v) => (v / peak) * 0.8) };
}

describe("[А4] замер придыхания", () => {
  it.each([110, 140, 190, 260])("обычный голос %i Гц — чистый", (f0) => {
    const b = measureBreath(speech(() => 0, { f0 }))!;
    expect(b.hnr).toBeGreaterThan(8);
    expect(breathFault(b)).toBeNull();
  });

  it("шёпот всей фразы — брак с понятной причиной", () => {
    const b = measureBreath(speech(() => 1))!;
    expect(b.hnr).toBeLessThan(4);
    expect(breathFault(b)).toMatch(/^дыхание: /);
  });

  it("воздуха больше — чистота ниже; прошёптано одно место — видно в dip", () => {
    const [none, half] = [measureBreath(speech(() => 0))!, measureBreath(speech(() => 0.6))!];
    expect(half.hnr).toBeLessThan(none.hnr);
    const word = measureBreath(speech((t) => (t > 1.2 && t < 2 ? 1 : 0)))!;
    expect(word.dip).toBeLessThan(none.dip - 6);
  });

  it("тишина заглушки и обрывок — не судим", () => {
    expect(measureBreath({ sampleRate: RATE, samples: new Float32Array(RATE) })).toBeNull();
    expect(measureBreath({ sampleRate: RATE, samples: new Float32Array(100) })).toBeNull();
    expect(breathFault(null)).toBeNull();
  });

  it("замер в строке клипа: не мерили / прежний расчёт / мерили, но речи мало; порог сменился — судить заново", () => {
    const bad = measureBreath(speech(() => 1))!;
    expect(clipBreath({ audio: {} })).toBeUndefined();
    expect(clipBreath({ audio: { breath: { ...bad, v: BREATH_V - 1 } } })).toBeUndefined();
    expect(clipBreath({ audio: { breath: { v: BREATH_V } } })).toBeNull();
    expect(breathStale({ audio: {} })).toBe(true);
    expect(breathStale({ audio: { breath: { v: BREATH_V } }, check_note: null })).toBe(false);
    expect(breathStale({ audio: { breath: bad }, check_note: "ok · совпадение 100 % · распознано: «…»" })).toBe(true);
    expect(breathStale({ audio: { breath: bad }, check_note: `${breathFault(bad)} · распознано: «…»` })).toBe(false);
    expect(isBreathFault("ok · распознано: «дыхание: ровное»")).toBe(false); // слово в распознанном тексте — не причина
  });
});
