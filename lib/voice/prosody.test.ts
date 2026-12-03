// Чат V: признаки «живости» дубля — паузы, разброс громкости и высоты — на синтетическом звуке с известным ответом.
import { describe, expect, it } from "vitest";
import type { Pcm } from "./audio";
import { meanProsody, prosodyOf } from "./prosody";

const SR = 24_000;
type Part = { sec: number; hz?: number | [number, number]; amp?: number };

/** Склейка: тон (с гармониками — как голос; высота постоянная или скользит) или тишина. */
function voice(parts: Part[]): Pcm {
  const total = Math.round(parts.reduce((s, p) => s + p.sec, 0) * SR);
  const samples = new Float32Array(total);
  let at = 0;
  let phase = 0;
  for (const p of parts) {
    const n = Math.round(p.sec * SR);
    for (let i = 0; i < n; i++) {
      if (!p.hz) continue;
      const f = Array.isArray(p.hz) ? p.hz[0] + ((p.hz[1] - p.hz[0]) * i) / n : p.hz;
      phase += (2 * Math.PI * f) / SR;
      samples[at + i] = (p.amp ?? 0.3) * (Math.sin(phase) + 0.5 * Math.sin(2 * phase) + 0.25 * Math.sin(3 * phase)) * 0.57;
    }
    at += n;
  }
  return { sampleRate: SR, samples };
}

describe("чат V: замер «живости» дубля", () => {
  it("ровный голос без пауз: пауз нет, разброс громкости и высоты около нуля, тон найден", () => {
    const p = prosodyOf(voice([{ sec: 0.3 }, { sec: 2, hz: 200 }, { sec: 0.4 }]))!;
    expect(p.totalSec).toBeCloseTo(2.7, 1);
    expect(p.speechSec).toBeCloseTo(2, 1); // тишина по краям не в счёт
    expect(p.pauses).toBe(0);
    expect(p.pauseShare).toBe(0);
    expect(p.loudnessSdDb).toBeLessThan(0.5);
    expect(p.pitchHz).toBeGreaterThan(195);
    expect(p.pitchHz).toBeLessThan(205);
    expect(p.pitchSdSt).toBeLessThan(0.2);
    expect(p.pitchRangeSt).toBeLessThan(0.3);
  });

  it("живой голос: паузы посчитаны (короче 150 мс — не пауза), громкость и высота гуляют", () => {
    const p = prosodyOf(
      voice([
        { sec: 0.2 },
        { sec: 1, hz: [180, 260], amp: 0.3 },
        { sec: 0.5 }, // пауза
        { sec: 0.8, hz: [240, 170], amp: 0.1 },
        { sec: 0.08 }, // смычка согласной — не пауза
        { sec: 0.6, hz: 210, amp: 0.25 },
        { sec: 0.3 }, // пауза
        { sec: 0.5, hz: [200, 150], amp: 0.3 },
        { sec: 0.2 },
      ]),
    )!;
    expect(p.pauses).toBe(2);
    expect(p.pauseSec).toBeGreaterThan(0.7);
    expect(p.pauseSec).toBeLessThan(0.9);
    expect(p.longestPauseSec).toBeGreaterThan(0.45);
    expect(p.longestPauseSec).toBeLessThan(0.55);
    expect(p.speechSec).toBeCloseTo(3.78, 1);
    expect(p.pauseShare).toBeGreaterThan(0.18);
    expect(p.loudnessSdDb).toBeGreaterThan(2);
    expect(p.pitchSdSt).toBeGreaterThan(1);
    expect(p.pitchRangeSt).toBeGreaterThan(3);
  });

  it("у живого разброс высоты и доля пауз больше, чем у ровного, — в ту сторону, которую ищет проба", () => {
    const flat = prosodyOf(voice([{ sec: 1.5, hz: 200 }, { sec: 0.16 }, { sec: 1.5, hz: 205 }]))!;
    const live = prosodyOf(voice([{ sec: 1.5, hz: [170, 250] }, { sec: 0.45 }, { sec: 1.5, hz: [230, 160], amp: 0.15 }]))!;
    expect(live.pitchSdSt!).toBeGreaterThan(flat.pitchSdSt! * 3);
    expect(live.pauseShare).toBeGreaterThan(flat.pauseShare * 2);
    expect(live.loudnessSdDb).toBeGreaterThan(flat.loudnessSdDb + 1);
  });

  it("тишина и пустой файл — null; среднее пропускает пустые", () => {
    expect(prosodyOf(voice([{ sec: 1 }]))).toBeNull();
    expect(prosodyOf({ sampleRate: SR, samples: new Float32Array(0) })).toBeNull();
    const a = prosodyOf(voice([{ sec: 1, hz: 200 }]))!;
    const b = prosodyOf(voice([{ sec: 2, hz: 200 }]))!;
    expect(meanProsody([a, null, b])!.speechSec).toBeCloseTo(1.5, 1);
    expect(meanProsody([null, undefined])).toBeNull();
  });
});
