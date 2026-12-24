// Г4 (#1634): оценка дубля библиотеки «звучит как носитель» — чистые функции без сети (их зовут lib/voice/judge-run.ts,
// library-job, /admin/voice, voice-promote и тесты). Проверка Г2 (распознавание, lib/voice/check.ts) ловит неверный язык и
// потерянные слова, но не акцент при верных словах; эту дыру закрывает шаг ИИ voice_judge (модель слушает аудио).
// Только подсказка: повтора синтеза по оценке нет; voice-promote учитывает её лишь со входом min_judge.
import { playingIndex, type TakeMarks } from "./best-take";
import { VOICE_JUDGE_ISSUES, type AiOutput, type VoiceJudgeIssue } from "@/lib/ai/types";

/** Итог оценки в строке voice_clips (миграция Г4). */
export interface ClipJudge {
  /** 1–5: 5 — неотличимо от носителя … 1 — не тот язык; null — не оценивали */
  judge_native: number | null;
  /** На каком языке прозвучало, по мнению судьи (ISO 639-1 или other) */
  judge_lang: string | null;
  judge_issues: JudgeIssue[] | null;
  /** Модель оценки; cache — ответ из ai_cache */
  judge_model: string | null;
  judged_at: string | null;
}

export interface JudgeIssue {
  code: VoiceJudgeIssue;
  note: string;
}

/** «Худшие»: фильтр /admin/voice «оценка ≤ 3» и счётчик отчёта. */
export const JUDGE_LOW = 3;

/** Как назвать проблему на странице (тёплым языком, коротко). */
export const JUDGE_ISSUE_NAMES: Record<VoiceJudgeIssue, string> = {
  accent: "акцент",
  stress: "ударение",
  mispronounced: "произношение",
  wrong_language: "не тот язык",
  read_instruction: "читает инструкцию",
  extra_words: "лишние слова",
  cut_off: "обрезано",
  unnatural_pause: "пауза",
};

export const isJudgeIssue = (v: unknown): v is VoiceJudgeIssue => typeof v === "string" && (VOICE_JUDGE_ISSUES as readonly string[]).includes(v);

/** Ответ шага → строка клипа. model — чья оценка (meta роутера). */
export function judgeOf(out: AiOutput<"voice_judge">, model: string, now: Date = new Date()): ClipJudge {
  return {
    judge_native: out.native,
    judge_lang: out.spokenLang || "other",
    judge_issues: out.issues.map((i) => ({ code: i.code, note: i.note.slice(0, 200) })),
    judge_model: model.slice(0, 80),
    judged_at: now.toISOString(),
  };
}

/** Проблемы из строки базы (jsonb мог прийти строкой) — только известные коды. */
export function parseIssues(v: unknown): JudgeIssue[] {
  let arr: unknown = v;
  if (typeof v === "string") {
    try {
      arr = JSON.parse(v);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];
  return arr.flatMap((x) => (x && typeof x === "object" && isJudgeIssue((x as { code?: unknown }).code) ? [{ code: (x as JudgeIssue).code, note: String((x as { note?: unknown }).note ?? "").slice(0, 200) }] : []));
}

/** Строка базы → ClipJudge (null — оценки нет). */
export function judgeFromRow(r: { judge_native?: unknown; judge_lang?: unknown; judge_issues?: unknown; judge_model?: unknown; judged_at?: unknown }): ClipJudge | null {
  if (r.judge_native === null || r.judge_native === undefined) return null;
  const n = Number(r.judge_native);
  if (!Number.isFinite(n)) return null;
  return {
    judge_native: n,
    judge_lang: typeof r.judge_lang === "string" ? r.judge_lang : null,
    judge_issues: parseIssues(r.judge_issues),
    judge_model: typeof r.judge_model === "string" ? r.judge_model : null,
    judged_at: r.judged_at ? String(r.judged_at) : null,
  };
}

/** Подпись проблем для значков: «акцент, ударение». */
export const issueLabels = (issues: readonly JudgeIssue[] | null | undefined) => (issues ?? []).map((i) => JUDGE_ISSUE_NAMES[i.code]);

/** Худшая оценка фразы по её дублям (для «худшие сверху»); нет оценок — null. */
export function worstNative(takes: readonly ({ judge_native?: number | null } | null)[]): number | null {
  const ns = takes.map((c) => c?.judge_native).filter((n): n is number => typeof n === "number");
  return ns.length ? Math.min(...ns) : null;
}

/** Оценка играющего дубля (выбранный, без выбора — лучший, lib/voice/best-take.ts). */
export function playingNative(item: { row?: { chosen?: number | null } | null; takes: readonly (TakeMarks | null)[] }): number | null {
  const c = item.takes[playingIndex(item.row?.chosen, item.takes)];
  return typeof c?.judge_native === "number" ? c.judge_native : null;
}

/** Итог оценки по языку: дублей, оценено, сумма (для средней), ≤ JUDGE_LOW, ошибка оценки, не оценено. */
export interface LangJudge {
  takes: number;
  judged: number;
  sum: number;
  low: number;
  error: number;
  unjudged: number;
}

export const emptyLangJudge = (): LangJudge => ({ takes: 0, judged: 0, sum: 0, low: 0, error: 0, unjudged: 0 });

export function addJudge(acc: LangJudge, native: number | null | undefined, error = false): LangJudge {
  acc.takes++;
  if (typeof native === "number") {
    acc.judged++;
    acc.sum += native;
    if (native <= JUDGE_LOW) acc.low++;
  } else if (error) acc.error++;
  else acc.unjudged++;
  return acc;
}

export const meanOf = (j: Pick<LangJudge, "judged" | "sum">) => (j.judged ? Math.round((j.sum / j.judged) * 100) / 100 : null);

// ---------------- калибровка: разводит ли оценка «плохой» и «хороший» наборы ----------------

export interface CalibrationSet {
  name: string;
  natives: readonly number[];
}

export interface CalibrationRow {
  name: string;
  n: number;
  /** Сколько дублей с оценкой 1…5 */
  dist: [number, number, number, number, number];
  mean: number | null;
  /** Доля ≤ 2 и ≥ 4 (0–1) */
  le2: number;
  ge4: number;
}

export function calibrationRow(s: CalibrationSet): CalibrationRow {
  const dist: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  for (const n of s.natives) if (n >= 1 && n <= 5) dist[Math.round(n) - 1]!++;
  const n = s.natives.length;
  return {
    name: s.name,
    n,
    dist,
    mean: n ? Math.round((s.natives.reduce((a, b) => a + b, 0) / n) * 100) / 100 : null,
    le2: n ? (dist[0] + dist[1]) / n : 0,
    ge4: n ? (dist[3] + dist[4]) / n : 0,
  };
}

/**
 * Порог «в прод не ниже»: t ∈ 2…5 — дубль проходит, если native ≥ t. Берём t с наибольшей суммой «плохие отсеяны» +
 * «хорошие пропущены» (индекс Юдена); separates — оценка разводит наборы уверенно: при пороге отсеяно ≥ 80 % плохих и
 * пропущено ≥ 80 % хороших.
 */
export function suggestThreshold(bad: readonly number[], good: readonly number[]): { threshold: number; badCut: number; goodPass: number; separates: boolean } | null {
  if (!bad.length || !good.length) return null;
  let best: { threshold: number; badCut: number; goodPass: number; j: number } | null = null;
  for (let t = 2; t <= 5; t++) {
    const badCut = bad.filter((n) => n < t).length / bad.length;
    const goodPass = good.filter((n) => n >= t).length / good.length;
    const j = badCut + goodPass - 1;
    if (!best || j > best.j) best = { threshold: t, badCut, goodPass, j };
  }
  return { threshold: best!.threshold, badCut: best!.badCut, goodPass: best!.goodPass, separates: best!.badCut >= 0.8 && best!.goodPass >= 0.8 };
}
