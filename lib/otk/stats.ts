// ОТК: статистика попарного сравнения «глава против рассказов» (docs/v2/QUALITY_OTK.md §4).
//
// Каждая глава даёт очко: 1 — судья предпочёл главу, 0,5 — «равно» (или порядки A/B и B/A не согласились), 0 — рассказы.
// «Доля побед главы» — среднее очков; 95 % интервал — bootstrap по главам (главы — единица выборки). Вердикт:
//   «лучше»       — нижняя граница интервала выше 0,5;
//   «хуже»        — верхняя граница ниже 0,5;
//   «не хуже»     — интервал накрывает 0,5 и средняя не ниже 0,5 − допуск (допуск — шум судьи из калибровки, не на глаз);
//   «мало данных» — глав меньше минимума, или средняя ниже допуска, а интервал всё ещё накрывает 0,5.
// Чистые функции с фиксированным зерном: один и тот же артефакт всегда даёт один и тот же вердикт (--mode rescore).
import type { PairwiseVerdict } from "./result";
import { OTK_THRESHOLDS } from "./spec";

export type Verdict = "better" | "not_worse" | "worse" | "insufficient";
export const VERDICT_RU: Record<Verdict, string> = { better: "лучше", not_worse: "не хуже", worse: "хуже", insufficient: "мало данных" };
export const VERDICT_ICON: Record<Verdict, string> = { better: "🟢", not_worse: "🟢", worse: "🔴", insufficient: "⚪" };
/** Вердикт пропускает ворота флага? */
export const verdictPasses = (v: Verdict) => v === "better" || v === "not_worse";

/**
 * Калибровка шума судьи (--mode calibrate → eval/otk/calibration.json): одни и те же главы сравниваются несколько раз
 * мимо кэша. `sd` — стандартное отклонение очка одной главы между повторами (объединённое по главам).
 */
export interface Calibration {
  /** measured — замер; fallback — замера ещё нет, допуск запасной (OTK_THRESHOLDS.pairwise.marginFallback) */
  source: "measured" | "fallback";
  measuredAt?: string;
  judge?: string;
  chapters: number;
  repeats: number;
  /** σ очка одной главы между повторами */
  sd: number;
  /** Доля глав, у которых повторы дали разный вердикт */
  flipShare: number;
  /** Доля заходов, где порядки A/B и B/A не согласились (позиционный шум) */
  orderDisagreeShare?: number;
  run?: string;
}

export const FALLBACK_CALIBRATION: Calibration = { source: "fallback", chapters: 0, repeats: 0, sd: 0, flipShare: 0 };

/**
 * Допуск «не хуже» для средней по n главам: шум судьи 2σ/√n (≈ 95 %). Калибровки нет — запасной из спецификации.
 * Меньше 0,02 не опускаем: совсем без допуска «не хуже» превращается в «лучше или никак».
 */
export function marginFor(cal: Calibration | null | undefined, n: number): number {
  if (!cal || cal.source !== "measured" || !(n > 0)) return OTK_THRESHOLDS.pairwise.marginFallback;
  return Math.max(0.02, (2 * cal.sd) / Math.sqrt(n));
}

export const scoreOf = (v: PairwiseVerdict): number => (v === "chapter" ? 1 : v === "tie" ? 0.5 : 0);

/** Детерминированный генератор (mulberry32): bootstrap воспроизводим. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Среднее и 95 % интервал bootstrap (перцентили 2,5 и 97,5) по значениям. */
export function bootstrapMean(values: readonly number[], o: { iterations?: number; seed?: number } = {}): { mean: number; lo: number; hi: number } {
  const n = values.length;
  if (!n) return { mean: 0, lo: 0, hi: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / n;
  if (n === 1) return { mean, lo: mean, hi: mean };
  const iterations = o.iterations ?? OTK_THRESHOLDS.pairwise.bootstrap;
  const next = rng(o.seed ?? 20261206);
  const means = new Float64Array(iterations);
  for (let i = 0; i < iterations; i++) {
    let s = 0;
    for (let j = 0; j < n; j++) s += values[Math.floor(next() * n)]!;
    means[i] = s / n;
  }
  means.sort();
  const at = (q: number) => means[Math.min(iterations - 1, Math.max(0, Math.round(q * (iterations - 1))))]!;
  return { mean, lo: at(0.025), hi: at(0.975) };
}

export interface Preference {
  /** Глав с ответом судьи */
  n: number;
  wins: number;
  ties: number;
  losses: number;
  /** Доля побед главы: (победы + ½ ничьих) / n */
  share: number;
  lo: number;
  hi: number;
  /** Допуск «не хуже» и откуда он */
  margin: number;
  calibrated: boolean;
  verdict: Verdict;
}

export function preference(verdicts: readonly PairwiseVerdict[], o: { calibration?: Calibration | null; minChapters?: number; iterations?: number; seed?: number } = {}): Preference {
  const scores = verdicts.map(scoreOf);
  const n = scores.length;
  const { mean, lo, hi } = bootstrapMean(scores, o);
  const parity = OTK_THRESHOLDS.pairwise.parity;
  const margin = marginFor(o.calibration, n);
  const min = o.minChapters ?? OTK_THRESHOLDS.pairwise.minChapters;
  let verdict: Verdict;
  if (n < min) verdict = "insufficient";
  else if (lo > parity) verdict = "better";
  else if (hi < parity) verdict = "worse";
  else if (mean >= parity - margin) verdict = "not_worse";
  else verdict = "insufficient";
  return {
    n,
    wins: verdicts.filter((v) => v === "chapter").length,
    ties: verdicts.filter((v) => v === "tie").length,
    losses: verdicts.filter((v) => v === "stories").length,
    share: mean,
    lo,
    hi,
    margin,
    calibrated: o.calibration?.source === "measured",
    verdict,
  };
}

/** Калибровка из повторов: по главе — вердикты каждого повтора (и согласие порядков в каждом заходе). */
export function calibrationFrom(samples: readonly { verdicts: readonly PairwiseVerdict[]; agreed?: readonly boolean[] }[], meta: { judge?: string; measuredAt?: string; run?: string } = {}): Calibration {
  const ok = samples.filter((s) => s.verdicts.length >= 2);
  let ss = 0;
  let df = 0;
  for (const s of ok) {
    const xs = s.verdicts.map(scoreOf);
    const m = xs.reduce((a, b) => a + b, 0) / xs.length;
    ss += xs.reduce((acc, x) => acc + (x - m) ** 2, 0);
    df += xs.length - 1;
  }
  const flags = samples.flatMap((s) => s.agreed ?? []);
  return {
    source: ok.length ? "measured" : "fallback",
    ...meta,
    chapters: ok.length,
    repeats: ok.length ? Math.max(...ok.map((s) => s.verdicts.length)) : 0,
    sd: df ? Math.sqrt(ss / df) : 0,
    flipShare: ok.length ? ok.filter((s) => new Set(s.verdicts).size > 1).length / ok.length : 0,
    ...(flags.length ? { orderDisagreeShare: flags.filter((a) => !a).length / flags.length } : {}),
  };
}
