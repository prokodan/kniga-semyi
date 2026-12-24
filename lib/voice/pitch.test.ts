// [П3]: высота голоса дубля — медиана основного тона и сравнение с нормой диктора (без ИИ).
import { describe, expect, it } from "vitest";
import type { Pcm } from "./audio";
import { medianF0, PITCH_NORM_MIN, pitchFault, pitchNorm } from "./pitch";

const RATE = 24_000;
/** «Голос»: импульсы с частотой f0 (интонация ± 8 %) через два резонанса, паузы между слогами, немного шума. */
function voice(f0: number, sec = 1.5): Pcm {
  const samples = new Float32Array(RATE * sec);
  let phase = 0;
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.02;
  const state = [0, 0, 0, 0];
  for (let i = 0; i < samples.length; i++) {
    const t = i / RATE;
    phase += (f0 * (1 + 0.08 * Math.sin(2 * Math.PI * 1.3 * t))) / RATE;
    const pulse = phase >= 1 ? 1 : 0;
    if (pulse) phase -= 1;
    let y = pulse;
    for (const [k, [f, r]] of ([[600, 0.98], [1300, 0.97]] as const).entries()) {
      const out = y + 2 * r * Math.cos((2 * Math.PI * f) / RATE) * state[k * 2]! - r * r * state[k * 2 + 1]!;
      state[k * 2 + 1] = state[k * 2]!;
      state[k * 2] = out;
      y = out * 0.1;
    }
    samples[i] = (t % 0.4 < 0.3 ? y : 0) + rnd();
  }
  return { sampleRate: RATE, samples };
}

describe("[П3] высота голоса", () => {
  it.each([95, 120, 150, 190, 230, 280])("голос %i Гц измеряется с точностью 5 %", (f0) => {
    const got = medianF0(voice(f0))!;
    expect(Math.abs(got - f0) / f0).toBeLessThan(0.05);
  });

  it("тишина и слишком короткая запись — не судим", () => {
    expect(medianF0({ sampleRate: RATE, samples: new Float32Array(RATE) })).toBeNull();
    expect(medianF0(voice(190, 0.2))).toBeNull();
  });

  it("съехавший в мужской — брак, обычная интонация — нет; нет нормы или высоты — нет вывода", () => {
    expect(pitchFault(118, 192)).toBe("тембр: 118 Гц при норме диктора 192 Гц — голос съехал в мужской");
    expect(pitchFault(165, 192)).toBeNull();
    expect(pitchFault(240, 192)).toBeNull();
    // калибровка: дубль kk:love-05, забракованный на слух, и выбранный взамен
    expect(pitchFault(111, 141)).toContain("съехал в мужской");
    expect(pitchFault(140, 141)).toBeNull();
    expect(pitchFault(121, 141)).toBeNull();
    expect(pitchFault(null, 192)).toBeNull();
    expect(pitchFault(118, null)).toBeNull();
  });

  it("норма — медиана готовых дублей этого голоса; мало дублей — норма голоса по умолчанию", () => {
    const clip = (f0: number, v = "Gacrux") => ({ status: "ready", voice: v, audio: { f0, check_v: 3 } });
    const many = [...Array.from({ length: PITCH_NORM_MIN }, (_, i) => clip(195 + (i % 11))), clip(110), clip(108), clip(400, "Другой")];
    expect(pitchNorm(many, "Gacrux")).toBe(199);
    expect(pitchNorm([clip(120)], "Gacrux")).toBe(141);
    // русские дубли (измерены, но словами не проверялись) норму не сдвигают
    expect(pitchNorm([...many, ...Array.from({ length: 60 }, () => ({ status: "ready", voice: "Gacrux", audio: { f0: 260 } }))], "Gacrux")).toBe(199);
    expect(pitchNorm([clip(120, "Другой")], "Другой")).toBeNull();
  });
});
