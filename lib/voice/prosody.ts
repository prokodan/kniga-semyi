// Чат V «голос через Vertex звучит площе»: объективные признаки «живости» дубля — без ИИ, по самому звуку.
// У живого голоса паузы длиннее, а громкость и высота гуляют сильнее; у «плоского» — ровная лента. Считаем по оригиналу
// провайдера (WAV до обработки: обработка режет тишину по краям и выравнивает громкость):
//   речь        — от первого до последнего звучащего окна (тишина по краям не в счёт);
//   паузы       — тихие отрезки внутри речи от 150 мс: сколько, сколько секунд всего, самая длинная, доля от речи;
//   громкость   — разброс уровня звучащих окон, дБ (стандартное отклонение);
//   высота      — основной тон звучащих окон (автокорреляция, 75–400 Гц): медиана, разброс и размах p10–p90 в полутонах.
// Чистые функции: сервер (lib/voice/compare-run.ts) и тесты.
import type { Pcm } from "./audio";

export interface Prosody {
  /** Весь файл, с */
  totalSec: number;
  /** Речь: от первого до последнего звучащего окна, с */
  speechSec: number;
  /** Пауз внутри речи (от 150 мс) */
  pauses: number;
  pauseSec: number;
  longestPauseSec: number;
  /** Доля пауз в речи, 0…1 */
  pauseShare: number;
  /** Разброс громкости звучащих окон, дБ (σ) */
  loudnessSdDb: number;
  /** Медиана основного тона, Гц; null — тон не нашёлся (шёпот, тишина) */
  pitchHz: number | null;
  /** Разброс высоты, полутонов (σ вокруг медианы) и размах p10–p90, полутонов */
  pitchSdSt: number | null;
  pitchRangeSt: number | null;
}

/** Окно уровня 20 мс, шаг 10 мс */
const HOP_SEC = 0.01;
const WIN_SEC = 0.02;
export const MIN_PAUSE_SEC = 0.15;
/** Звучит — не тише чем на 35 дБ от громких окон (p95) и не ниже −55 dBFS */
const ACTIVE_BELOW_TOP_DB = 35;
const FLOOR_DB = -55;
const PITCH_MIN_HZ = 75;
const PITCH_MAX_HZ = 400;
/** Окно тона 40 мс; тон есть, если пик автокорреляции не ниже 0,5 */
const PITCH_WIN_SEC = 0.04;
const VOICED = 0.5;

const round = (x: number, digits = 2) => Math.round(x * 10 ** digits) / 10 ** digits;

function quantile(sorted: readonly number[], q: number): number {
  if (!sorted.length) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (pos - lo);
}

function sd(v: readonly number[]): number {
  if (v.length < 2) return 0;
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length);
}

/** Уровень окон, дБ: окно 20 мс с шагом 10 мс. */
export function frameLevels(pcm: Pcm): Float64Array {
  const hop = Math.max(1, Math.round(HOP_SEC * pcm.sampleRate));
  const win = Math.max(hop, Math.round(WIN_SEC * pcm.sampleRate));
  const n = Math.max(0, Math.floor((pcm.samples.length - win) / hop) + 1);
  const out = new Float64Array(n);
  for (let f = 0; f < n; f++) {
    let s = 0;
    const a = f * hop;
    for (let i = a; i < a + win; i++) s += pcm.samples[i]! ** 2;
    out[f] = 10 * Math.log10(Math.max(s / win, 1e-12));
  }
  return out;
}

/** Основной тон окна (автокорреляция по сигналу 12 кГц или ниже): Гц или null, если окно не тональное. */
function framePitch(x: Float32Array, start: number, win: number, rate: number): number | null {
  const minLag = Math.max(2, Math.floor(rate / PITCH_MAX_HZ));
  const maxLag = Math.min(win - 2, Math.ceil(rate / PITCH_MIN_HZ));
  if (start + win + maxLag > x.length) return null;
  let energy = 0;
  for (let i = start; i < start + win; i++) energy += x[i]! ** 2;
  if (energy < 1e-9) return null;
  let best = 0;
  let bestLag = 0;
  const corr = new Float64Array(maxLag + 2);
  for (let lag = minLag - 1; lag <= maxLag + 1; lag++) {
    let c = 0;
    let e2 = 0;
    for (let i = start; i < start + win; i++) {
      c += x[i]! * x[i + lag]!;
      e2 += x[i + lag]! ** 2;
    }
    corr[lag] = c / Math.sqrt(energy * Math.max(e2, 1e-12));
  }
  for (let lag = minLag; lag <= maxLag; lag++) {
    // первый достаточно высокий пик, а не самый высокий: у кратных периодов корреляция та же — так не ловим октаву вниз
    if (corr[lag]! > corr[lag - 1]! && corr[lag]! >= corr[lag + 1]! && corr[lag]! > best + 0.05) {
      best = corr[lag]!;
      bestLag = lag;
    }
  }
  if (best < VOICED || !bestLag) return null;
  // уточнение пика параболой — иначе у высоких голосов шаг в один отсчёт даёт ступеньки в полтона
  const [a, b, c] = [corr[bestLag - 1]!, corr[bestLag]!, corr[bestLag + 1]!];
  const shift = a - 2 * b + c === 0 ? 0 : (0.5 * (a - c)) / (a - 2 * b + c);
  return rate / (bestLag + shift);
}

/** Сигнал вдвое-вчетверо реже (среднее по отсчётам): тону до 400 Гц хватает 8–12 кГц, а счёт быстрее в разы. */
function decimate(pcm: Pcm): { x: Float32Array; rate: number } {
  const k = Math.max(1, Math.floor(pcm.sampleRate / 12_000));
  if (k === 1) return { x: pcm.samples, rate: pcm.sampleRate };
  const n = Math.floor(pcm.samples.length / k);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < k; j++) s += pcm.samples[i * k + j]!;
    x[i] = s / k;
  }
  return { x, rate: pcm.sampleRate / k };
}

/** Признаки живости одного дубля. Тишина целиком — null. */
export function prosodyOf(pcm: Pcm): Prosody | null {
  const levels = frameLevels(pcm);
  if (!levels.length) return null;
  const top = quantile([...levels].sort((a, b) => a - b), 0.95);
  if (top < -70) return null;
  const thr = Math.max(FLOOR_DB, top - ACTIVE_BELOW_TOP_DB);
  let first = -1;
  let last = -1;
  for (let f = 0; f < levels.length; f++) if (levels[f]! >= thr) {
    if (first < 0) first = f;
    last = f;
  }
  if (first < 0) return null;

  // паузы — тихие отрезки внутри речи
  const minPause = Math.round(MIN_PAUSE_SEC / HOP_SEC);
  let pauses = 0;
  let pauseFrames = 0;
  let longest = 0;
  let run = 0;
  const active: number[] = [];
  const activeFrames: number[] = [];
  for (let f = first; f <= last + 1; f++) {
    const on = f <= last && levels[f]! >= thr;
    if (on) {
      active.push(levels[f]!);
      activeFrames.push(f);
    }
    if (!on && f <= last) run++;
    else {
      if (run >= minPause) {
        pauses++;
        pauseFrames += run;
        longest = Math.max(longest, run);
      }
      run = 0;
    }
  }
  const speechSec = (last - first + 1) * HOP_SEC + (WIN_SEC - HOP_SEC);

  // высота — по звучащим окнам, каждое второе (шаг 20 мс)
  const { x, rate } = decimate(pcm);
  const hop = HOP_SEC * rate;
  const win = Math.round(PITCH_WIN_SEC * rate);
  const hz: number[] = [];
  for (let i = 0; i < activeFrames.length; i += 2) {
    const p = framePitch(x, Math.round(activeFrames[i]! * hop), win, rate);
    if (p) hz.push(p);
  }
  let pitchHz: number | null = null;
  let pitchSdSt: number | null = null;
  let pitchRangeSt: number | null = null;
  if (hz.length >= 5) {
    const sorted = [...hz].sort((a, b) => a - b);
    const med = quantile(sorted, 0.5);
    const st = sorted.map((h) => 12 * Math.log2(h / med));
    // хвосты (сбой на октаву) в разброс не идут: считаем по середине p5–p95
    const core = st.filter((_, i) => i >= Math.floor(st.length * 0.05) && i < Math.ceil(st.length * 0.95));
    pitchHz = round(med, 0);
    pitchSdSt = round(sd(core));
    pitchRangeSt = round(quantile(st, 0.9) - quantile(st, 0.1));
  }
  return {
    totalSec: round(pcm.samples.length / pcm.sampleRate),
    speechSec: round(speechSec),
    pauses,
    pauseSec: round(pauseFrames * HOP_SEC),
    longestPauseSec: round(longest * HOP_SEC),
    pauseShare: round(speechSec > 0 ? (pauseFrames * HOP_SEC) / speechSec : 0, 3),
    loudnessSdDb: round(sd(active)),
    pitchHz,
    pitchSdSt,
    pitchRangeSt,
  };
}

/** Среднее по дублям (пустые поля пропускаются); нет ни одного — null. */
export function meanProsody(list: readonly (Prosody | null | undefined)[]): Prosody | null {
  const ok = list.filter((p): p is Prosody => Boolean(p));
  if (!ok.length) return null;
  const avg = (pick: (p: Prosody) => number | null, digits = 2) => {
    const v = ok.map(pick).filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    return v.length ? round(v.reduce((s, n) => s + n, 0) / v.length, digits) : null;
  };
  return {
    totalSec: avg((p) => p.totalSec) ?? 0,
    speechSec: avg((p) => p.speechSec) ?? 0,
    pauses: avg((p) => p.pauses, 1) ?? 0,
    pauseSec: avg((p) => p.pauseSec) ?? 0,
    longestPauseSec: avg((p) => p.longestPauseSec) ?? 0,
    pauseShare: avg((p) => p.pauseShare, 3) ?? 0,
    loudnessSdDb: avg((p) => p.loudnessSdDb) ?? 0,
    pitchHz: avg((p) => p.pitchHz, 0),
    pitchSdSt: avg((p) => p.pitchSdSt),
    pitchRangeSt: avg((p) => p.pitchRangeSt),
  };
}
