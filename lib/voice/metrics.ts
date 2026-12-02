// #593 замер озвучки: доля «синтезом / браузером» (цель ≥ 90 %), время до первого звука (медиана, 90-й процентиль) и
// как часто звучала фраза-ожидание. Чистые функции: их зовут /admin/voice и тесты.

export interface EventRow {
  outcome: string;
  kind: string;
  wait_ms: number | null;
  filler?: boolean | null;
  total_ms?: number | null;
  bridge_neutral?: boolean | null;
}

export const SYNTH_TARGET = 0.9;

/** Перцентиль q (0…1) по возрастанию; пусто — null. */
export function percentile(values: readonly number[], q: number): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil(q * s.length) - 1))]!;
}

export interface EventSummary {
  total: number;
  synth: number;
  browser: number;
  /** доля синтезом, 0…1; вопросов нет — null */
  synthShare: number | null;
  /** до первого звука, мс */
  firstSoundP50: number | null;
  firstSoundP90: number | null;
  /** до звука самого вопроса, мс */
  questionP50: number | null;
  questionP90: number | null;
  fillers: number;
  /** живой мостик модели не успел за 8 с — нейтральный из библиотеки */
  neutralBridges: number;
  byKind: { kind: string; synth: number; browser: number }[];
  /** почему браузер: причина → сколько */
  reasons: Record<string, number>;
}

export function summarizeEvents(rows: readonly (EventRow & { reason?: string | null })[]): EventSummary {
  const synth = rows.filter((r) => r.outcome === "synth").length;
  const browser = rows.filter((r) => r.outcome === "browser").length;
  const first = rows.map((r) => r.wait_ms).filter((v): v is number => typeof v === "number");
  const question = rows.map((r) => r.total_ms ?? r.wait_ms).filter((v): v is number => typeof v === "number");
  const kinds = new Map<string, { kind: string; synth: number; browser: number }>();
  const reasons: Record<string, number> = {};
  for (const r of rows) {
    const k = kinds.get(r.kind) ?? { kind: r.kind, synth: 0, browser: 0 };
    if (r.outcome === "synth") k.synth++;
    else {
      k.browser++;
      const why = r.reason ?? "—";
      reasons[why] = (reasons[why] ?? 0) + 1;
    }
    kinds.set(r.kind, k);
  }
  return {
    total: rows.length,
    synth,
    browser,
    synthShare: rows.length ? synth / rows.length : null,
    firstSoundP50: percentile(first, 0.5),
    firstSoundP90: percentile(first, 0.9),
    questionP50: percentile(question, 0.5),
    questionP90: percentile(question, 0.9),
    fillers: rows.filter((r) => r.filler).length,
    neutralBridges: rows.filter((r) => r.bridge_neutral).length,
    byKind: [...kinds.values()].sort((a, b) => b.synth + b.browser - (a.synth + a.browser)),
    reasons,
  };
}
