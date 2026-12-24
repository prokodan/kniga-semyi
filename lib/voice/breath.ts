// [А4]: придыхание и шёпот дубля — по звуку, без ИИ. Слова при этом верные, распознавание проходит, а диктор вдруг шепчет или
// говорит «с воздухом» (пример Данила — kk:childhood-03, дубль 1). Голос — это повторяющаяся волна, шёпот и воздух — шум:
// по кадрам оригинала WAV считаем, насколько речь периодична. Чистые функции без сети; высота голоса — lib/voice/pitch.ts.
import type { Pcm } from "./audio";

/** Версия замера — в audio.breath.v клипа: поменяли расчёт — дубль меряется ещё раз (без распознавания). */
export const BREATH_V = 1;

/** Замер дубля: числа, по которым судим. */
export interface Breath {
  v: number;
  /** Чистота голоса, дБ: медиана по звонким кадрам речи (голос громче шума). У голоса «с воздухом» ниже */
  hnr: number;
  /** То же у десятой части самых шумных звонких кадров: воздух только в одном слове */
  low: number;
  /** То же в самом плохом месте записи, дБ: медиана по полсекунды речи подряд — прошептано одно слово */
  dip: number;
  /** Кепстральный пик, дБ (медиана по кадрам речи) — обычная мера придыхания в фониатрии */
  cpp: number;
  /** Доля кадров речи без голоса, % — глухие согласные и шёпот */
  mute: number;
  /** Самый долгий кусок речи без голоса, мс: глухая согласная — до ≈ 200, прошептанное слово — дольше */
  run: number;
  /** Шум выше 4 кГц против голоса ниже 4 кГц в звонких кадрах, дБ */
  air: number;
  /** Самый долгий слышный шум между фразами, мс: вдох */
  gasp: number;
  /** Слышный шум до первого звонкого кадра и после последнего, мс: вдох в начале, выдох в конце */
  lead: number;
  tail: number;
}

const FRAME = 0.04;
const HOP = 0.02;
const F0_MIN = 80;
const F0_MAX = 400;
/** Кадр звонкий: период слышен (пик нормированной автокорреляции). */
const VOICED = 0.5;
/** Кадр без голоса: периода почти нет. */
const NOISE = 0.35;
/** Речь — кадры не тише громких (95-й процентиль) на столько дБ; тише, но до GASP — слышный шум в паузе; ещё тише — пауза. */
const SPEECH_DB = -25;
const GASP_DB = -45;
/** Кусок речи, в котором ищем худшее место (dip): 25 кадров — полсекунды, одно слово. */
const DIP_FRAMES = 25;
/** Кадров речи меньше (0,6 с) — не судим. */
const MIN_FRAMES = 30;

const quantile = (list: readonly number[], q: number): number => {
  const s = [...list].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
};
const r1 = (x: number) => Math.round(x * 10) / 10;
const db = (x: number) => 10 * Math.log10(Math.max(x, 1e-12));

/**
 * Пороги (калибровка по 3 924 дублям staging — docs/status/А4-осмотр.md). Брак — только явный шёпот (hnr ниже `whisper`).
 * Остальное — «на слух»: голос с воздухом (hnr ниже `airy`), половина речи без голоса, прошёптанное слово, выдох в конце. Такой
 * дубль сам не играет, если есть чище, и сам не едет в прод, но и повторно не синтезируется.
 */
export const BREATH_LIMITS = { whisper: 4, airy: 6, mute: 50, run: 300, tail: 420 } as const;

/** Быстрое преобразование Фурье на месте (длина — степень двойки). */
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    for (let k = 0; k < len / 2; k++) {
      const wr = Math.cos(ang * k);
      const wi = Math.sin(ang * k);
      for (let i = k; i < n; i += len) {
        const j = i + len / 2;
        const xr = re[j]! * wr - im[j]! * wi;
        const xi = re[j]! * wi + im[j]! * wr;
        re[j] = re[i]! - xr;
        im[j] = im[i]! - xi;
        re[i] = re[i]! + xr;
        im[i] = im[i]! + xi;
      }
    }
  }
}

interface FrameInfo {
  /** Громкость полосы голоса (200–4000 Гц), дБ */
  level: number;
  /** Периодичность 0–1 */
  period: number;
  cpp: number;
  /** Шум выше 4 кГц против полосы голоса, дБ */
  air: number;
}

/** Замер придыхания записи; null — речи мало (тишина заглушки, обрывок). */
export function measureBreath({ samples, sampleRate }: Pcm): Breath | null {
  const size = Math.round(sampleRate * FRAME);
  const hop = Math.round(sampleRate * HOP);
  const n = 2 ** Math.ceil(Math.log2(size * 2)); // вдвое длиннее кадра: автокорреляция без заворота
  const win = Float64Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / size));
  const bin = (hz: number) => Math.round((hz * n) / sampleRate);
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  const pow = new Float64Array(n);
  const lagLo = Math.floor(sampleRate / F0_MAX);
  const lagHi = Math.ceil(sampleRate / F0_MIN);
  // автокорреляция самого окна: ею делим автокорреляцию кадра, иначе длинный период (низкий голос) кажется шумом
  re.set(win);
  fft(re, im);
  for (let i = 0; i < n; i++) re[i] = re[i]! ** 2 + im[i]! ** 2;
  im.fill(0);
  fft(re, im);
  const winAc = Float64Array.from(re);

  const frames: FrameInfo[] = [];
  for (let at = 0; at + size <= samples.length; at += hop) {
    re.fill(0);
    im.fill(0);
    let mean = 0;
    for (let i = 0; i < size; i++) mean += samples[at + i]!;
    mean /= size;
    for (let i = 0; i < size; i++) re[i] = (samples[at + i]! - mean) * win[i]!;
    fft(re, im);
    let lf = 0;
    let hf = 0;
    for (let i = 0; i <= n / 2; i++) {
      const p = re[i]! ** 2 + im[i]! ** 2;
      pow[i] = p;
      pow[(n - i) % n] = p;
      if (i >= bin(200) && i < bin(4000)) lf += p;
      else if (i >= bin(4000) && i < bin(8000)) hf += p;
    }
    // периодичность — в полосе голоса до 4 кГц: шипящие её не портят, а воздух в гласной портит
    for (let i = 0; i < n; i++) re[i] = Math.min(i, n - i) < bin(4000) && Math.min(i, n - i) >= bin(60) ? pow[i]! : 0;
    im.fill(0);
    fft(re, im);
    let period = 0;
    const r0 = re[0]! / winAc[0]!;
    if (r0 > 0) for (let lag = lagLo; lag <= lagHi; lag++) period = Math.max(period, re[lag]! / winAc[lag]! / r0);
    // кепстр: гармоники голоса — гребёнка в спектре, гребёнка — пик в кепстре; высота пика над прямой — чистота голоса
    for (let i = 0; i < n; i++) re[i] = db(pow[i]!);
    im.fill(0);
    fft(re, im);
    const q = (lag: number) => db((re[lag]! / n) ** 2 + (im[lag]! / n) ** 2);
    let peak = -Infinity;
    let peakLag = lagLo;
    let [sx, sy, sxx, sxy, m] = [0, 0, 0, 0, 0];
    for (let lag = lagLo; lag <= lagHi; lag++) {
      const y = q(lag);
      if (y > peak) [peak, peakLag] = [y, lag];
      sx += lag;
      sy += y;
      sxx += lag * lag;
      sxy += lag * y;
      m++;
    }
    const slope = (m * sxy - sx * sy) / (m * sxx - sx * sx);
    frames.push({ level: db(lf), period: Math.min(period, 0.9999), cpp: peak - ((sy - slope * sx) / m + slope * peakLag), air: db(hf) - db(lf) });
  }
  if (!frames.length) return null;
  const loud = quantile(frames.map((f) => f.level), 0.95);
  if (loud < -20) return null; // тихий файл заглушки
  const speech = frames.filter((f) => f.level >= loud + SPEECH_DB);
  const voiced = speech.filter((f) => f.period >= VOICED);
  if (speech.length < MIN_FRAMES) return null;
  const clear = (f: FrameInfo) => 10 * Math.log10(Math.max(f.period, 0.01) / (1 - f.period));
  const hnr = voiced.map(clear);
  let dip = Infinity;
  for (let i = 0; i + DIP_FRAMES <= speech.length; i++) dip = Math.min(dip, quantile(speech.slice(i, i + DIP_FRAMES).map(clear), 0.5));
  const heard = (f: FrameInfo) => f.level >= loud + GASP_DB;
  const first = frames.findIndex((f) => f.level >= loud + SPEECH_DB && f.period >= VOICED);
  const last = frames.findLastIndex((f) => f.level >= loud + SPEECH_DB && f.period >= VOICED);
  const ms = (list: readonly FrameInfo[]) => Math.round(list.filter(heard).length * HOP * 1000);
  const longest = (is: (f: FrameInfo) => boolean) => {
    let best = 0;
    let cur = 0;
    for (const f of frames) best = Math.max(best, (cur = is(f) ? cur + 1 : 0));
    return Math.round(best * HOP * 1000);
  };
  const mute = speech.filter((f) => f.period < NOISE).length / speech.length;
  return {
    v: BREATH_V,
    hnr: hnr.length ? r1(quantile(hnr, 0.5)) : 0,
    low: hnr.length ? r1(quantile(hnr, 0.1)) : 0,
    dip: r1(dip),
    cpp: r1(quantile(speech.map((f) => f.cpp), 0.5)),
    mute: Math.round(mute * 100),
    run: longest((f) => f.level >= loud + SPEECH_DB && f.period < NOISE),
    air: voiced.length ? r1(quantile(voiced.map((f) => f.air), 0.5)) : 0,
    gasp: longest((f) => f.level < loud + SPEECH_DB && heard(f) && f.period < NOISE),
    lead: first < 0 ? 0 : ms(frames.slice(0, first)),
    tail: last < 0 ? 0 : ms(frames.slice(last + 1)),
  };
}

/** Замер из строки клипа (audio.breath); ещё не мерили или прежним расчётом — undefined; мерили, но речи мало — null. */
export function clipBreath(c: { audio?: Record<string, unknown> | null } | null | undefined): Breath | null | undefined {
  const b = c?.audio?.breath as Partial<Breath> | null | undefined;
  if (!b || typeof b !== "object" || b.v !== BREATH_V) return undefined;
  return typeof b.hnr === "number" ? (b as Breath) : null;
}

/** Вывод по дыханию: причина и сила — брак или «послушать». */
export interface BreathVerdict {
  text: string;
  listen: boolean;
}

/**
 * Почему дубль шепчет или дышит; null — голос чистый или судить не по чему. У обычного голоса чистота 7–20 дБ, у шёпота —
 * 0–4 дБ. Долгий шум после последнего звука голоса — выдох; фраза на глухую согласную тоже кончается шумом, поэтому решает человек.
 */
export function breathVerdict(b: Breath | null | undefined): BreathVerdict | null {
  if (!b) return null;
  const L = BREATH_LIMITS;
  if (b.hnr < L.whisper) return { listen: false, text: `дыхание: шёпот вместо голоса — чистота ${b.hnr} дБ` };
  const why = [
    b.hnr < L.airy ? `голос с воздухом — чистота ${b.hnr} дБ` : "",
    b.mute > L.mute ? `без голоса ${b.mute} % речи` : "",
    b.run > L.run ? `шёпот в середине — ${b.run} мс` : "",
    b.tail > L.tail ? `придыхание в конце — ${b.tail} мс` : "",
  ].filter(Boolean);
  return why.length ? { listen: true, text: `дыхание: ${why.join(", ")}` } : null;
}

const noteHead = (note: string | null | undefined) => note?.split(" · распознано: ")[0] ?? "";

/** Дубль отмечен по дыханию — брак или «на слух» (по заметке проверки). */
export const isBreathFault = (note: string | null | undefined): boolean => noteHead(note).includes("дыхание: ");

/** Дыхание ещё не мерили (или прежним расчётом) либо порог сменился и вывод в заметке другой — проверить ещё раз. */
export function breathStale(c: { audio?: Record<string, unknown> | null; check_note?: string | null }): boolean {
  const b = clipBreath(c);
  if (b === undefined) return true;
  const verdict = breathVerdict(b);
  return verdict ? !noteHead(c.check_note).includes(verdict.text) : isBreathFault(c.check_note);
}
