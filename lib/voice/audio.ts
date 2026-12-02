// #572 «как студийная запись»: обработка каждого файла озвучки — библиотека, пробы и живой синтез звучат одинаково.
//   WAV от провайдера (PCM 24 кГц моно) → без постоянной составляющей → обрезка тишины в начале и конце → громкость
//   −16 LUFS (ITU-R BS.1770-4, со стробированием) с пиком не выше −1,5 dBFS (лимитер с упреждением) → затухание 15 мс
//   по краям (без щелчков) → MP3 64 кбит/с моно с частотой оригинала (24 кГц → MPEG-2 Layer III), ≈ 8 КБ/с.
// Кодер — @breezystack/lamejs (чистый JS, без ffmpeg-бинарника). Чистые функции: их зовут сервер, скрипт пар и тесты.
type Mp3EncoderCtor = typeof import("@breezystack/lamejs").Mp3Encoder;
let encoderCtor: Promise<Mp3EncoderCtor> | null = null;
/** Кодер грузим через import(): у пакета ESM-сборка; require (tsx-скрипты) отдаёт пустой объект. */
function mp3Encoder(): Promise<Mp3EncoderCtor> {
  encoderCtor ??= import("@breezystack/lamejs").then((m) => m.Mp3Encoder ?? (m as unknown as { default: { Mp3Encoder: Mp3EncoderCtor } }).default.Mp3Encoder);
  return encoderCtor;
}

/** Версия обработки: меняется — старые файлы переобрабатываются из оригинала (voice_clips.audio_version). */
export const AUDIO_VERSION = 1;
export const TARGET_LUFS = -16;
export const PEAK_CEILING_DB = -1.5;
export const MP3_KBPS = 64;
export const FADE_MS = 15;

export interface Pcm {
  sampleRate: number;
  /** Моно, −1…1 */
  samples: Float32Array;
}

export interface AudioStats {
  version: number;
  sampleRate: number;
  kbps: number;
  /** Громкость оригинала и итога, LUFS (тишина — null) */
  inLufs: number | null;
  outLufs: number | null;
  /** Пик итога, dBFS */
  peakDb: number | null;
  /** Срезано тишины в начале и в конце, мс */
  trimStartMs: number;
  trimEndMs: number;
  durationSec: number;
}

export interface Processed {
  bytes: Buffer;
  mime: "audio/mpeg";
  stats: AudioStats;
}

const db = (x: number) => 20 * Math.log10(Math.max(x, 1e-12));
const fromDb = (d: number) => 10 ** (d / 20);

// ---------------- WAV ----------------

/** WAV (PCM 16 / 24 / 32 бит, float 32, моно или стерео) → моно float. Не WAV — ошибка. */
export function decodeWav(buf: Buffer): Pcm {
  if (buf.length < 44 || buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WAVE") throw new Error("не WAV");
  let fmt: { format: number; channels: number; rate: number; bits: number } | null = null;
  let off = 12;
  while (off + 8 <= buf.length) {
    const id = buf.toString("latin1", off, off + 4);
    let size = buf.readUInt32LE(off + 4);
    const body = off + 8;
    if (id === "fmt ") {
      fmt = { format: buf.readUInt16LE(body), channels: buf.readUInt16LE(body + 2), rate: buf.readUInt32LE(body + 4), bits: buf.readUInt16LE(body + 14) };
      if (fmt.format === 0xfffe && size >= 26) fmt.format = buf.readUInt16LE(body + 24); // WAVE_FORMAT_EXTENSIBLE
    }
    if (id === "data") {
      if (!fmt) throw new Error("WAV без fmt");
      if (size === 0 || size === 0xffffffff || body + size > buf.length) size = buf.length - body; // потоковый WAV
      const bytesPer = fmt.bits / 8;
      const frames = Math.floor(size / (bytesPer * fmt.channels));
      const out = new Float32Array(frames);
      for (let i = 0; i < frames; i++) {
        let sum = 0;
        for (let c = 0; c < fmt.channels; c++) {
          const p = body + (i * fmt.channels + c) * bytesPer;
          let v: number;
          if (fmt.format === 3 && fmt.bits === 32) v = buf.readFloatLE(p);
          else if (fmt.bits === 16) v = buf.readInt16LE(p) / 32768;
          else if (fmt.bits === 24) v = buf.readIntLE(p, 3) / 8388608;
          else if (fmt.bits === 32) v = buf.readInt32LE(p) / 2147483648;
          else if (fmt.bits === 8) v = (buf.readUInt8(p) - 128) / 128;
          else throw new Error(`WAV: ${fmt.bits} бит не поддерживаем`);
          sum += v;
        }
        out[i] = sum / fmt.channels;
      }
      return { sampleRate: fmt.rate, samples: out };
    }
    off = body + size + (size % 2);
  }
  throw new Error("WAV без data");
}

/** Моно float → WAV 16 бит (для пар «оригинал → итог» и тестов). */
export function encodeWav(pcm: Pcm): Buffer {
  const n = pcm.samples.length;
  const b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0, "latin1");
  b.writeUInt32LE(36 + n * 2, 4);
  b.write("WAVEfmt ", 8, "latin1");
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(pcm.sampleRate, 24);
  b.writeUInt32LE(pcm.sampleRate * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36, "latin1");
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(toInt16(pcm.samples[i]!), 44 + i * 2);
  return b;
}

function toInt16(v: number): number {
  return Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
}

// ---------------- громкость: ITU-R BS.1770-4 ----------------

interface Biquad {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

/** Фильтры K-взвешивания для любой частоты (формулы как в pyloudnorm: полка +4 дБ ~1,7 кГц и ФВЧ ~38 Гц). */
function kWeighting(fs: number): [Biquad, Biquad] {
  // ступень 1: высокочастотная полка
  const G = 3.999843853973347;
  const Q = 0.7071752369554196;
  const fc = 1681.974450955533;
  const A = 10 ** (G / 40);
  let w0 = (2 * Math.PI * fc) / fs;
  let alpha = Math.sin(w0) / (2 * Q);
  let cos = Math.cos(w0);
  const sq = 2 * Math.sqrt(A) * alpha;
  let a0 = A + 1 - (A - 1) * cos + sq;
  const shelf: Biquad = {
    b0: (A * (A + 1 + (A - 1) * cos + sq)) / a0,
    b1: (-2 * A * (A - 1 + (A + 1) * cos)) / a0,
    b2: (A * (A + 1 + (A - 1) * cos - sq)) / a0,
    a1: (2 * (A - 1 - (A + 1) * cos)) / a0,
    a2: (A + 1 - (A - 1) * cos - sq) / a0,
  };
  // ступень 2: ФВЧ (RLB)
  const Q2 = 0.5003270373238773;
  const fc2 = 38.13547087602444;
  w0 = (2 * Math.PI * fc2) / fs;
  alpha = Math.sin(w0) / (2 * Q2);
  cos = Math.cos(w0);
  a0 = 1 + alpha;
  const hp: Biquad = { b0: (1 + cos) / 2 / a0, b1: -(1 + cos) / a0, b2: (1 + cos) / 2 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 };
  return [shelf, hp];
}

function filter(x: Float32Array, f: Biquad): Float64Array {
  const y = new Float64Array(x.length);
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i]!;
    const o = f.b0 * v + f.b1 * x1 + f.b2 * x2 - f.a1 * y1 - f.a2 * y2;
    x2 = x1;
    x1 = v;
    y2 = y1;
    y1 = o;
    y[i] = o;
  }
  return y;
}

/** Интегральная громкость, LUFS: блоки 400 мс с шагом 100 мс, абсолютный порог −70, относительный −10 LU. Тишина — null. */
export function integratedLoudness(pcm: Pcm): number | null {
  const [shelf, hp] = kWeighting(pcm.sampleRate);
  const s1 = filter(pcm.samples, shelf);
  const k = filter(Float32Array.from(s1), hp);
  const n = k.length;
  if (!n) return null;
  const block = Math.round(0.4 * pcm.sampleRate);
  const step = Math.round(0.1 * pcm.sampleRate);
  // префиксные суммы квадратов
  const cum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) cum[i + 1] = cum[i]! + k[i]! * k[i]!;
  const ms: number[] = [];
  if (n < block) ms.push(cum[n]! / n);
  else for (let s = 0; s + block <= n; s += step) ms.push((cum[s + block]! - cum[s]!) / block);
  const lufs = (m: number) => -0.691 + 10 * Math.log10(Math.max(m, 1e-20));
  const abs = ms.filter((m) => lufs(m) > -70);
  if (!abs.length) return null;
  const meanAbs = abs.reduce((a, b) => a + b, 0) / abs.length;
  const rel = abs.filter((m) => lufs(m) > lufs(meanAbs) - 10);
  const mean = (rel.length ? rel : abs).reduce((a, b) => a + b, 0) / (rel.length || abs.length);
  return lufs(mean);
}

export function peak(x: Float32Array): number {
  let p = 0;
  for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i]!));
  return p;
}

// ---------------- обрезка, лимитер, затухание ----------------

/**
 * Границы речи: окна 10 мс; порог — 40 дБ ниже самого громкого окна, но не ниже −55 dBFS. Запас 30 мс до речи и
 * 80 мс после (хвосты согласных и дыхание не режем). Тишина целиком — null.
 */
export function speechBounds(pcm: Pcm): { start: number; end: number } | null {
  const w = Math.max(1, Math.round(0.01 * pcm.sampleRate));
  const frames = Math.ceil(pcm.samples.length / w);
  const rms = new Float64Array(frames);
  for (let f = 0; f < frames; f++) {
    let s = 0;
    const a = f * w;
    const b = Math.min(pcm.samples.length, a + w);
    for (let i = a; i < b; i++) s += pcm.samples[i]! ** 2;
    rms[f] = Math.sqrt(s / Math.max(1, b - a));
  }
  const top = db(Math.max(...rms));
  const thr = fromDb(Math.max(-55, top - 40));
  let first = -1;
  let last = -1;
  for (let f = 0; f < frames; f++) if (rms[f]! >= thr) {
    if (first < 0) first = f;
    last = f;
  }
  if (first < 0 || top < -70) return null;
  const start = Math.max(0, first * w - Math.round(0.03 * pcm.sampleRate));
  const end = Math.min(pcm.samples.length, (last + 1) * w + Math.round(0.08 * pcm.sampleRate));
  return { start, end };
}

/** Лимитер с упреждением 5 мс и восстановлением 60 мс: пики не выше ceiling, без искажений «срезом». */
export function limit(x: Float32Array, sampleRate: number, ceiling: number): Float32Array {
  const n = x.length;
  const look = Math.max(1, Math.round(0.005 * sampleRate));
  const need = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.abs(x[i]!);
    need[i] = a > ceiling ? ceiling / a : 1;
  }
  // минимум требуемого усиления на окне упреждения (скользящий минимум, деки)
  const minAhead = new Float32Array(n);
  const dq: number[] = [];
  for (let i = n - 1; i >= 0; i--) {
    while (dq.length && need[dq[dq.length - 1]!]! >= need[i]!) dq.pop();
    dq.push(i);
    while (dq[0]! > i + look) dq.shift();
    minAhead[i] = need[dq[0]!]!;
  }
  const rel = 1 - Math.exp(-1 / (0.06 * sampleRate));
  const out = new Float32Array(n);
  let g = 1;
  for (let i = 0; i < n; i++) {
    const target = minAhead[i]!;
    g = target < g ? target : g + (target - g) * rel;
    out[i] = x[i]! * g;
  }
  return out;
}

/** Затухание по краям (половина косинуса): без щелчка на старте и в конце. */
export function fadeEdges(x: Float32Array, sampleRate: number, ms = FADE_MS): Float32Array {
  const out = Float32Array.from(x);
  const len = Math.min(Math.round((ms / 1000) * sampleRate), Math.floor(out.length / 2));
  for (let i = 0; i < len; i++) {
    const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / len);
    out[i]! *= g;
    out[out.length - 1 - i]! *= g;
  }
  return out;
}

/** Чистка без кодирования: DC → обрезка тишины → −16 LUFS с потолком пика → затухание. */
export function clean(input: Pcm): { pcm: Pcm; inLufs: number | null; outLufs: number | null; trimStart: number; trimEnd: number } {
  const sr = input.sampleRate;
  let x: Float32Array = Float32Array.from(input.samples);
  let mean = 0;
  for (let i = 0; i < x.length; i++) mean += x[i]!;
  mean /= Math.max(1, x.length);
  for (let i = 0; i < x.length; i++) x[i]! -= mean;

  const inLufs = integratedLoudness({ sampleRate: sr, samples: x });
  const bounds = speechBounds({ sampleRate: sr, samples: x });
  if (!bounds || inLufs === null) {
    // тишина (заглушка tts): 0,3 с тишины, без усиления
    const keep = x.subarray(0, Math.min(x.length, Math.round(0.3 * sr)));
    return { pcm: { sampleRate: sr, samples: new Float32Array(keep.length) }, inLufs: null, outLufs: null, trimStart: 0, trimEnd: Math.max(0, x.length - keep.length) };
  }
  x = x.slice(bounds.start, bounds.end);
  const ceiling = fromDb(PEAK_CEILING_DB);
  let lufs = integratedLoudness({ sampleRate: sr, samples: x }) ?? TARGET_LUFS;
  // усиление до цели → лимитер (он убавляет громкость пиковых мест) → добор; у речи сходится за 2–4 шага
  for (let it = 0; it < 6 && Math.abs(TARGET_LUFS - lufs) > 0.2; it++) {
    const g = fromDb(TARGET_LUFS - lufs);
    for (let i = 0; i < x.length; i++) x[i]! *= g;
    if (peak(x) > ceiling) x = limit(x, sr, ceiling);
    lufs = integratedLoudness({ sampleRate: sr, samples: x }) ?? lufs;
  }
  if (peak(x) > ceiling) x = limit(x, sr, ceiling);
  x = fadeEdges(x, sr);
  return {
    pcm: { sampleRate: sr, samples: x },
    inLufs,
    outLufs: integratedLoudness({ sampleRate: sr, samples: x }),
    trimStart: bounds.start,
    trimEnd: input.samples.length - bounds.end,
  };
}

// ---------------- MP3 ----------------

const MP3_RATES = [8000, 11025, 12000, 16000, 22050, 24000, 32000, 44100, 48000];

/** Моно float → MP3 CBR kbps с той же частотой (24 кГц не понижаем). */
export async function encodeMp3(pcm: Pcm, kbps = MP3_KBPS): Promise<Buffer> {
  if (!MP3_RATES.includes(pcm.sampleRate)) throw new Error(`MP3: частота ${pcm.sampleRate} Гц не поддерживается`);
  const Mp3Encoder = await mp3Encoder();
  const enc = new Mp3Encoder(1, pcm.sampleRate, kbps);
  const ints = new Int16Array(pcm.samples.length);
  for (let i = 0; i < ints.length; i++) ints[i] = toInt16(pcm.samples[i]!);
  const out: Buffer[] = [];
  const CH = 1152 * 8;
  for (let i = 0; i < ints.length; i += CH) {
    const b = enc.encodeBuffer(ints.subarray(i, i + CH));
    if (b.length) out.push(Buffer.from(b));
  }
  const tail = enc.flush();
  if (tail.length) out.push(Buffer.from(tail));
  return Buffer.concat(out);
}

/** Полная обработка: WAV провайдера → итоговый MP3 и цифры для админки. */
export async function processVoice(wav: Buffer): Promise<Processed> {
  const src = decodeWav(wav);
  const c = clean(src);
  const bytes = await encodeMp3(c.pcm);
  const r = (v: number | null) => (v === null ? null : Math.round(v * 10) / 10);
  return {
    bytes,
    mime: "audio/mpeg",
    stats: {
      version: AUDIO_VERSION,
      sampleRate: c.pcm.sampleRate,
      kbps: MP3_KBPS,
      inLufs: r(c.inLufs),
      outLufs: r(c.outLufs),
      peakDb: c.outLufs === null ? null : r(db(peak(c.pcm.samples))),
      trimStartMs: Math.round((c.trimStart / src.sampleRate) * 1000),
      trimEndMs: Math.round((c.trimEnd / src.sampleRate) * 1000),
      durationSec: Math.round((c.pcm.samples.length / c.pcm.sampleRate) * 100) / 100,
    },
  };
}
