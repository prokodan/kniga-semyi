// #478 (контур качества B): оценщик ИИ «живая речь» для текстов банка — шаг quality_bank_check (Flash-Lite, кэш по
// тексту). Проверки без ИИ (lib/quality/bank-check.ts) ловят даты, служебные слова, длину и явный канцелярит; а «гладкое
// сочинение, каким вслух не говорят» видит только модель. Оценка 1–5 + причина, ниже 4 — брак.
// Оценщик недоступен (нет квоты, таймаут, лимит $) — текст НЕ бракуем: его оценит следующий запуск.
// Без server-only: тот же код у /admin/quality («Сгенерировать N»), scripts/quality-run.ts и тестов.
import type { AiRouter, RunOptions } from "@/lib/ai/router";
import type { QualityPair } from "./types";

/** Ниже — брак (issue #478: «< 4 — брак») */
export const BANK_SPEECH_MIN = 4;

export interface SpeechVerdict {
  score: number;
  reason: string;
  phrases: string[];
  ok: boolean;
}

/** Язык текста банка = язык оригинала пары: kk-ru — казахский, ru-ko и ru-kk — русский. */
export const speechLang = (pair: QualityPair | string): "ru" | "kk" => (pair.startsWith("kk-") ? "kk" : "ru");

/** Текст для оценщика — как в банке, пробелы по краям и повторы пустых строк не меняют ключ кэша. */
export const speechText = (text: string) => text.trim().replace(/\n{3,}/g, "\n\n").slice(0, 4000);

/** Оценка текста. null — оценщик не ответил (текст не бракуем); `onError` — что случилось, для лога. */
export async function judgeBankText(
  ai: Pick<AiRouter, "run">,
  pair: QualityPair | string,
  text: string,
  opts: RunOptions & { onError?: (e: unknown) => void } = {},
): Promise<SpeechVerdict | null> {
  const { onError, ...run } = opts;
  const input = speechText(text);
  if (input.length < 20) return null;
  try {
    const out = await ai.run("quality_bank_check", { lang: speechLang(pair), text: input }, run);
    return { score: out.score, reason: out.reason, phrases: out.phrases, ok: out.score >= BANK_SPEECH_MIN };
  } catch (e) {
    onError?.(e);
    return null;
  }
}

/** Строка для админки и Summary: «не живая речь — 2 из 5: канцелярит («осуществлял…»)». */
export function speechLine(v: Pick<SpeechVerdict, "score" | "reason" | "phrases">): string {
  const quote = v.phrases[0] ? ` («${v.phrases[0].length > 80 ? `${v.phrases[0].slice(0, 79)}…` : v.phrases[0]}»)` : "";
  return `не живая речь — ${v.score} из 5: ${v.reason.replace(/\s+/g, " ").replace(/[.…]+$/, "")}${quote}`;
}

export interface JudgedText {
  id: string;
  /** generated — сочинён «Сгенерировать N»; seed / manual — написан или отобран человеком */
  source: string;
  text_src: string;
}

export interface BankJudgePlan<T extends JudgedText> {
  /** Годные (и те, что оценщик не смог оценить) — идут в прогон */
  pass: T[];
  /** Брак среди сгенерированных — в архив */
  archive: { text: T; why: string }[];
  /** Брак по мнению оценщика среди сидовых и ручных — НЕ архивируем: их написал человек, решает человек */
  warn: { text: T; why: string }[];
  judged: number;
  unjudged: number;
  /** Оценщик забраковал больше половины (при ≥ 4 оценённых) — похоже на сбой оценщика: никого не архивируем */
  distrust: boolean;
}

/** Больше этой доли брака среди оценённых (при ≥ DISTRUST_MIN) — не верим оценщику */
export const DISTRUST_SHARE = 0.5;
export const DISTRUST_MIN = 4;

/**
 * Оценка очереди текстов перед прогоном (quality-run): по порядку, пока не наберём `want` годных.
 * Автоархив — только сгенерированным; сидовые и ручные тексты — предупреждением. Предохранитель: оценщик бракует
 * больше половины — это он сломан (новая модель в маршруте, промпт), а не банк: ничего не архивируем, все идут в прогон.
 */
export async function judgeQueue<T extends JudgedText>(
  texts: readonly T[],
  judge: (t: T) => Promise<SpeechVerdict | null>,
  want = texts.length,
): Promise<BankJudgePlan<T>> {
  const plan: BankJudgePlan<T> = { pass: [], archive: [], warn: [], judged: 0, unjudged: 0, distrust: false };
  for (const t of texts) {
    if (plan.pass.length >= want) break;
    const v = await judge(t);
    if (!v) {
      plan.unjudged += 1;
      plan.pass.push(t);
      continue;
    }
    plan.judged += 1;
    if (v.ok) plan.pass.push(t);
    else if (t.source === "generated") plan.archive.push({ text: t, why: speechLine(v) });
    else {
      plan.warn.push({ text: t, why: speechLine(v) });
      plan.pass.push(t);
    }
  }
  const bad = plan.archive.length + plan.warn.length;
  if (plan.judged >= DISTRUST_MIN && bad / plan.judged > DISTRUST_SHARE) {
    plan.distrust = true;
    plan.pass.push(...plan.archive.map((a) => a.text));
    plan.warn.push(...plan.archive);
    plan.archive = [];
  }
  return plan;
}
