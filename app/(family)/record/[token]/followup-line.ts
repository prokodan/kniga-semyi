// #851 п. 3 (чат V, флаг touch_name_guard вместе с multi_topic): живой поток записи. Над уточнением — связка «Это
// уточнение к вопросу «<вопрос>».» (как PHRASES.resumeFollowup в lib/interview/engine.ts, без «Продолжим с того места…»
// — та часть только при возврате к записи). Плашка перед уточнением — короткая «Записали.»; полное «Спасибо! Рассказ
// сохранён.» — только когда идём к новому вопросу.

import { parseDeepening, stripGentle } from "@/lib/interview/phrases/recall";
import { makeT, type T } from "@/lib/i18n/translate";

const RU = makeT("ru");

/** Короткая плашка перед уточнением. */
export const SAVED_SHORT = RU("iv.saved.short");
export const savedShort = (t: T = RU): string => t("iv.saved.short");

/** Полная плашка: после ответа на уточнение — «Дополнение», после ответа на вопрос — «Рассказ». */
export const savedFull = (kind: "question" | "followup", t: T = RU): string => t(kind === "followup" ? "iv.saved.followup" : "iv.saved.question");

/**
 * Вопрос, к которому уточнение: текст на экране без цитаты углубления («Вы рассказывали: «…».» — её в связке не
 * повторяем, иначе кавычки в кавычках) и без бережной приписки. Пусто — вопрос банка.
 */
export function rootQuestion(prompt: string, bank: string): string {
  const t = prompt
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^Вы рассказывали: «[^»]*»\.\s*/u, "") // i18n-ok: разбор русского текста углубления
    .replace(/\s*Если не хочется — можно пропустить\.?$/u, "") // i18n-ok: разбор русского текста приписки
    .trim();
  // Ф2 (#1649): то же на языке рассказа (kk / ko / en / uk / tr) — по словарю каталога фраз, без ИИ; русский текст уже разобран выше
  const own = stripGentle(parseDeepening(t)?.rest ?? t);
  return own || bank.trim();
}

/** Связка над уточнением. */
export const followupBridge = (question: string, t: T = RU): string => t("iv.fu.bridge", { q: question.replace(/[«»]/g, "") });
