import { describe, expect, it } from "vitest";
import { pcmToWav } from "@/lib/ai/providers/wav";
import { AUDIO_VERSION, clean, decodeWav, encodeMp3, encodeWav, integratedLoudness, peak, processVoice, speechBounds, TARGET_LUFS } from "./audio";

const SR = 24_000;

/** «Речь»: шумовые всплески разной громкости (слоги) с паузами + тишина по краям, тихо (как сырой TTS). */
function speechLike(opts: { lead: number; tail: number; gain: number; seconds?: number }): Float32Array {
  const body = Math.round((opts.seconds ?? 3) * SR);
  const lead = Math.round(opts.lead * SR);
  const tail = Math.round(opts.tail * SR);
  const x = new Float32Array(lead + body + tail);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < body; i++) {
    const t = i / SR;
    const syllable = Math.max(0, Math.sin(2 * Math.PI * 3.3 * t)) ** 2; // ~3 слога в секунду
    const voiced = 0.6 * Math.sin(2 * Math.PI * 180 * t) + 0.3 * Math.sin(2 * Math.PI * 360 * t) + 0.25 * rnd();
    x[lead + i] = opts.gain * syllable * voiced;
  }
  return x;
}

const toWav = (samples: Float32Array) => {
  const b = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2));
  return pcmToWav(b, { sampleRate: SR, channels: 1, bitsPerSample: 16 });
};

describe("#572 громкость по ITU-R BS.1770", () => {
  it("синус 1 кГц с амплитудой 0,1 в одном канале ≈ −23 LUFS (эталон стандарта: 0 dBFS → −3,01)", () => {
    const s = new Float32Array(SR * 3).map((_, i) => 0.1 * Math.sin((2 * Math.PI * 997 * i) / SR));
    expect(integratedLoudness({ sampleRate: SR, samples: s })!).toBeCloseTo(-23, 0);
  });

  it("тишина — null; −6 дБ сигнала — на 6 LU тише", () => {
    expect(integratedLoudness({ sampleRate: SR, samples: new Float32Array(SR) })).toBeNull();
    const a = speechLike({ lead: 0, tail: 0, gain: 0.4 });
    const b = a.map((v) => v / 2);
    expect(integratedLoudness({ sampleRate: SR, samples: a })! - integratedLoudness({ sampleRate: SR, samples: b })!).toBeCloseTo(6.02, 1);
  });
});

describe("#572 чистка: обрезка тишины, −16 LUFS, пик, затухание", () => {
  it("тишина по краям срезана (с запасом), громкость −16 ± 0,5 LUFS, пик ≤ −1,5 dBFS, края без щелчка", () => {
    const x = speechLike({ lead: 0.8, tail: 1.1, gain: 0.05 });
    const b = speechBounds({ sampleRate: SR, samples: x })!;
    expect(b.start / SR).toBeGreaterThan(0.6);
    expect((x.length - b.end) / SR).toBeGreaterThan(0.8);
    const c = clean({ sampleRate: SR, samples: x });
    expect(c.inLufs!).toBeLessThan(-30);
    expect(c.outLufs!).toBeGreaterThan(TARGET_LUFS - 0.5);
    expect(c.outLufs!).toBeLessThan(TARGET_LUFS + 0.5);
    expect(20 * Math.log10(peak(c.pcm.samples))).toBeLessThanOrEqual(-1.49);
    expect(Math.abs(c.pcm.samples[0]!)).toBeLessThan(1e-6);
    expect(Math.abs(c.pcm.samples.at(-1)!)).toBeLessThan(1e-6);
    expect(c.pcm.sampleRate).toBe(SR); // частоту не понижаем
  });

  it("громкий оригинал тоже приводится к −16 (библиотека и живой синтез звучат одинаково)", () => {
    const quiet = clean({ sampleRate: SR, samples: speechLike({ lead: 0.2, tail: 0.2, gain: 0.03 }) });
    const loud = clean({ sampleRate: SR, samples: speechLike({ lead: 0.2, tail: 0.2, gain: 0.9 }) });
    expect(Math.abs(quiet.outLufs! - loud.outLufs!)).toBeLessThan(0.5);
  });

  it("тишина целиком (заглушка tts) — 0,3 с тишины, без усиления шума", () => {
    const c = clean({ sampleRate: 8000, samples: new Float32Array(3200) });
    expect(c.pcm.samples.length).toBe(2400);
    expect(peak(c.pcm.samples)).toBe(0);
    expect(c.outLufs).toBeNull();
  });
});

describe("#572 MP3 64 кбит/с моно с частотой оригинала", () => {
  it("24 кГц → MPEG-2 Layer III, ≈ 8 КБ/с (вопрос 5 с ≈ 40 КБ)", async () => {
    const mp3 = await encodeMp3({ sampleRate: SR, samples: speechLike({ lead: 0, tail: 0, gain: 0.3, seconds: 5 }) });
    expect(mp3[0]).toBe(0xff);
    expect(mp3[1]! & 0xf8).toBe(0xf0); // кадр MPEG-2 (LSF): 24 кГц не понижены до 22,05 / 16
    expect(mp3.length / 1024 / 5).toBeGreaterThan(7.5);
    expect(mp3.length / 1024 / 5).toBeLessThan(8.5);
  });

  it("processVoice: WAV провайдера → MP3 и цифры для админки", async () => {
    const r = await processVoice(toWav(speechLike({ lead: 0.5, tail: 0.7, gain: 0.08 })));
    expect(r.mime).toBe("audio/mpeg");
    expect(r.stats).toMatchObject({ version: AUDIO_VERSION, sampleRate: SR, kbps: 64 });
    expect(r.stats.trimStartMs).toBeGreaterThan(400);
    expect(r.stats.trimEndMs).toBeGreaterThan(500);
    expect(r.stats.outLufs!).toBeCloseTo(-16, 0);
    expect(r.stats.durationSec).toBeLessThan(3.3);
  });

  it("decodeWav ↔ encodeWav: 16 бит моно туда и обратно", () => {
    const x = speechLike({ lead: 0, tail: 0, gain: 0.5, seconds: 0.5 });
    const back = decodeWav(encodeWav({ sampleRate: SR, samples: x }));
    expect(back.sampleRate).toBe(SR);
    expect(back.samples.length).toBe(x.length);
    expect(Math.abs(back.samples[1000]! - x[1000]!)).toBeLessThan(1e-4);
  });
});
