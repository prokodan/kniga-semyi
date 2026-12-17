// Л5b (#1372, решение Данила 17.12): ворота языка «eval» — одно правило для комментария eval (eval/lang-paths.ts) и
// карточки /admin/languages (app/admin/languages/_lib/model.ts → evalGate). Чистая функция.
//
// Правило — по сумме, а не по одной главе:
//   1. на языке рассказа не потерян ни один факт эталона (у глав рекомендованной модели);
//   2. доля побед главы на языке рассказа по ВСЕМУ набору (все языки, (победы + ½ ничьих) / главы) — нижняя граница
//      95 % интервала не ниже 50 % (паритет с путём через русский).
// Отдельная глава, где судья выбрал путь через русский (и запасная модель не исправила), язык не закрывает — это
// замечание рядом с воротами. На 8 главах языка одно решение судьи — шум (#1372: в трёх прогонах подряд «проигранная»
// глава каждый раз была другой).

/** Меньше стольких глав с ответом судьи интервал слишком широк — «мало данных» (на язык — 8 глав, на весь набор — 32). */
export const PAIRWISE_MIN_CHAPTERS = 12;
/** Нижняя граница 95 % интервала доли побед по набору — не ниже паритета. */
export const GATE_LO_MIN = 0.5;

export interface WinShare {
  n: number;
  share: number;
  lo: number;
  hi: number;
}

export interface LangGateInput {
  /** Потеряно фактов эталона на языке рассказа (главы рекомендованной модели) */
  factsLost: number;
  /** Собрано глав на языке рассказа; 0 — проверять нечего */
  assembled: number;
  /** Доля побед по всему набору; нет — «мало данных» */
  overall: WinShare | null | undefined;
  /** Глав, где судья выбрал путь через русский, — для замечания */
  losses?: number;
}

export type LangGateState = "pass" | "fail" | "no-data";

export interface LangGateResult {
  state: LangGateState;
  /** Почему так — одной строкой */
  reason: string;
  /** Замечание, которое ворота не закрывает (проигранные главы); нет — null */
  note: string | null;
}

const pct = (x: number) => `${Math.round(x * 100)} %`;
export const shareText = (o: WinShare) => `${pct(o.share)} [${Math.round(o.lo * 100)}–${pct(o.hi)}]`;

export function langGate(i: LangGateInput): LangGateResult {
  const losses = i.losses ?? 0;
  const note = losses > 0 ? `судья выбрал путь через русский на ${losses} ${losses === 1 ? "главе" : "главах"} — замечание, язык не закрывает` : null;
  if (i.assembled <= 0) return { state: "no-data", reason: "нет собранных глав на языке рассказа", note };
  if (i.factsLost > 0) return { state: "fail", reason: `🔴 потеряно фактов на языке рассказа: ${i.factsLost}`, note };
  const o = i.overall;
  if (!o || o.n < PAIRWISE_MIN_CHAPTERS) return { state: "no-data", reason: `доля побед по набору: мало данных (${o?.n ?? 0} < ${PAIRWISE_MIN_CHAPTERS} глав)`, note };
  if (o.lo < GATE_LO_MIN) return { state: "fail", reason: `доля побед по набору ${shareText(o)} — нижняя граница ниже ${pct(GATE_LO_MIN)}`, note };
  return { state: "pass", reason: `0 потерь фактов · доля побед по набору ${shareText(o)}`, note };
}
