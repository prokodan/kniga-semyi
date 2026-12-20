// #851 п. 3 (чат V, флаг touch_name_guard вместе с multi_topic): живой поток записи. Плашка перед уточнением — короткая
// «Записали.»; полное «Спасибо! Рассказ сохранён.» — только когда идём к новому вопросу.
// З1 (#4, решение Данила 20.12): связки «Это уточнение к вопросу «<вопрос>».» над уточнением больше нет — над уточнением
// только цитата из ответа рассказчика (углубление, #1649) или ничего (служебные пояснения — lib/interview/phrases/meta.ts).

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

/** З1 (#2): сколько плашка «Записали.» / «Спасибо! …» висит поверх экрана, мс. */
export const SAVED_TOAST_MS = 2_500;
