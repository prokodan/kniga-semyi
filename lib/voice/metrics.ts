// #593 замер озвучки: доля «синтезом / браузером» (цель ≥ 90 %), время до первого звука (медиана, 90-й процентиль) и
// как часто звучала фраза-ожидание. Чистые функции: их зовут /admin/voice и тесты.

export interface EventRow {
  outcome: string;
  kind: string;
  wait_ms: number | null;
  filler?: boolean | null;
  total_ms?: number | null;
  bridge_neutral?: boolean | null;
  /** Поправка 02.12: этапы хода, мс от нажатия «Отправить» */
  stages?: Record<string, number> | null;
}

/** Этапы хода по порядку — как идёт время от нажатия «Отправить» до звука вопроса. */
export const STAGES = [
  { key: "upload", title: "запись загружена" },
  { key: "ack", title: "отклик зазвучал" },
  { key: "filler", title: "фраза-ожидание зазвучала" },
  { key: "text", title: "текст вопроса пришёл" },
  { key: "bridge", title: "мостик зазвучал" },
  { key: "question", title: "вопрос зазвучал" },
] as const;

export interface StageSummary {
  key: string;
  title: string;
  /** сколько ходов дошло до этапа */
  n: number;
  p50: number | null;
  p90: number | null;
}

/** p50 / p90 по каждому этапу (мс от нажатия) — видно, где теряется время. Ходов с этапами нет — пустой список. */
export function summarizeStages(rows: readonly Pick<EventRow, "stages">[]): { turns: number; stages: StageSummary[] } {
  const withStages = rows.map((r) => r.stages).filter((s): s is Record<string, number> => Boolean(s) && typeof s === "object");
  if (!withStages.length) return { turns: 0, stages: [] };
  return {
    turns: withStages.length,
    stages: STAGES.map(({ key, title }) => {
      const v = withStages.map((s) => s[key]).filter((x): x is number => typeof x === "number" && Number.isFinite(x));
      return { key, title, n: v.length, p50: percentile(v, 0.5), p90: percentile(v, 0.9) };
    }),
  };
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
