// [П3]: высота голоса дубля — без ИИ. Синтез изредка уводит женский голос диктора в мужской (пример — kk:love-05):
// слова верные, распознавание проходит, а слышен другой человек. Считаем медиану основного тона (F0) оригинала WAV
// автокорреляцией и сравниваем с нормой диктора — медианой его готовых дублей. Чистые функции без сети.
import type { Pcm } from "./audio";

/** Границы основного тона речи, Гц: ниже — гул, выше — уже не разговор. */
const F0_MIN = 70;
const F0_MAX = 400;
const RATE = 8_000;
const FRAME = 0.04;
const HOP = 0.02;
/** Кадр озвучен: пик нормированной автокорреляции не ниже. */
const VOICED = 0.6;
/** Озвученных кадров меньше (0,3 с) — высоту не определяем. */
const MIN_FRAMES = 15;

/**
 * Ниже нормы в столько раз — съехал в мужской: три полутона вниз (при норме 141 Гц — ниже 118 Гц). Порог — по staging 24.12:
 * играющий дубль kk:love-05, который Данил забраковал на слух, — 111 Гц, выбранный им взамен — 140 Гц; ниже порога ≈ 5 % дублей.
 */
export const PITCH_LOW = 0.84;
/** Дублей с измеренной высотой меньше — норма ещё не набралась, берём норму голоса по умолчанию. */
export const PITCH_NORM_MIN = 30;
/** Норма голоса по умолчанию, Гц (Gacrux — медиана 1 460 дублей на пяти языках, staging 24.12); нет в списке — до набора нормы высоту не судим. */
const DEFAULT_NORM: Readonly<Record<string, number>> = { Gacrux: 141 };

const median = (list: readonly number[]): number => {
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** Понизить частоту дискретизации усреднением (тон ниже 400 Гц сохраняется). */
function downsample({ samples, sampleRate }: Pcm): { x: Float32Array; rate: number } {
  const k = Math.max(1, Math.floor(sampleRate / RATE));
  const x = new Float32Array(Math.floor(samples.length / k));
  for (let i = 0; i < x.length; i++) {
    let sum = 0;
    for (let j = 0; j < k; j++) sum += samples[i * k + j]!;
    x[i] = sum / k;
  }
  return { x, rate: sampleRate / k };
}

/** Основной тон кадра, Гц; null — тишина, шум или глухой звук. */
function frameF0(x: Float32Array, at: number, size: number, rate: number): number | null {
  const lo = Math.floor(rate / F0_MAX);
  const hi = Math.ceil(rate / F0_MIN);
  const r = new Float32Array(hi + 2);
  let best = 0;
  for (let lag = lo - 1; lag <= hi + 1; lag++) {
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (let i = at; i < at + size; i++) {
      const p = x[i]!;
      const q = x[i + lag]!;
      ab += p * q;
      aa += p * p;
      bb += q * q;
    }
    r[lag] = aa && bb ? ab / Math.sqrt(aa * bb) : 0;
    if (lag >= lo && lag <= hi && r[lag]! > best) best = r[lag]!;
  }
  if (best < VOICED) return null;
  // первый (самый короткий) период почти такой же силы, как лучший: иначе берётся двойной период — тон вдвое ниже
  for (let lag = lo; lag <= hi; lag++) {
    if (r[lag]! >= best * 0.9 && r[lag]! >= r[lag - 1]! && r[lag]! >= r[lag + 1]!) return rate / lag;
  }
  return null;
}

/** Медиана основного тона записи, Гц (целое); null — озвученной речи мало (тишина заглушки, шёпот). */
export function medianF0(pcm: Pcm): number | null {
  const { x, rate } = downsample(pcm);
  const size = Math.round(rate * FRAME);
  const hop = Math.round(rate * HOP);
  const tail = Math.ceil(rate / F0_MIN) + 2;
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  if (peak < 0.01) return null;
  const f0: number[] = [];
  for (let at = 0; at + size + tail < x.length; at += hop) {
    let e = 0;
    for (let i = at; i < at + size; i++) e += x[i]! * x[i]!;
    if (Math.sqrt(e / size) < peak * 0.05) continue; // пауза
    const f = frameF0(x, at, size, rate);
    if (f) f0.push(f);
  }
  return f0.length < MIN_FRAMES ? null : Math.round(median(f0));
}

/** Измеренная высота дубля из строки клипа (audio.f0). */
export const clipF0 = (c: { audio?: Record<string, unknown> | null } | null | undefined): number | null => (typeof c?.audio?.f0 === "number" ? c.audio.f0 : null);

/**
 * Норма диктора — медиана высоты готовых дублей этого голоса; мало измеренных — норма голоса по умолчанию или null.
 * [А4] Только дубли, прошедшие проверку словами (audio.check_v): русские меряем лишь на дыхание, говорит в них диктор выше
 * (медиана 154 Гц против 142), и норма от них сдвигалась — порог PITCH_LOW подобран без них.
 */
export function pitchNorm(clips: Iterable<{ status?: string; voice?: string; audio?: Record<string, unknown> | null }>, voice: string): number | null {
  const list: number[] = [];
  for (const c of clips) {
    const f = c.status === "ready" && c.voice === voice && c.audio?.check_v ? clipF0(c) : null;
    if (f) list.push(f);
  }
  return list.length >= PITCH_NORM_MIN ? Math.round(median(list)) : (DEFAULT_NORM[voice] ?? null);
}

/** Вывод о высоте в заметке проверки разошёлся с нынешней нормой (норма уточнилась по всем дублям) — проверить ещё раз. */
export const pitchStale = (c: { audio?: Record<string, unknown> | null; check_note?: string | null }, norm: number | null): boolean =>
  Boolean(pitchFault(clipF0(c), norm)) !== isPitchFault(c.check_note);

/** Дубль забракован из-за высоты голоса (по заметке проверки). */
export const isPitchFault = (note: string | null | undefined): boolean => Boolean(note?.split(" · распознано: ")[0]?.includes("тембр: "));

/** Почему высота — брак: голос заметно ниже нормы диктора; null — в норме или судить не по чему. */
export function pitchFault(f0: number | null, norm: number | null): string | null {
  if (!f0 || !norm || f0 >= norm * PITCH_LOW) return null;
  return `тембр: ${f0} Гц при норме диктора ${norm} Гц — голос съехал в мужской`;
}
