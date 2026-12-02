// #553 (флаг book_assembler): строка под вопросом на языке семьи — перевод того, что прозвучало.
//
// Интервью по костяку задаёт вопрос формулировкой модели (имя вплетено, уточнение вместо вопроса заново, #446 / #486),
// а под ним стоял перевод вопроса банка со знаком «≈» (#485). Теперь экран после показа вопроса просит перевод самой
// формулировки: существующий шаг translate (контракт ИИ не меняется), ответ кэшируется роутером по входу (ai_cache) —
// тот же вопрос второй раз модель не зовёт. Пока перевода нет или он не прошёл проверку — как было: «≈» и вопрос банка.
// Корейский — у семей с корейским в книге; казахский — когда рассказчик говорит по-казахски (флаг spoken_kk).
// Чистые функции без базы — их гоняют тесты.
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, translateInput } from "@/lib/ai/types";

export type LineLang = "ko" | "kk";
export const LINE_LANGS: readonly LineLang[] = ["ko", "kk"];
export type NamePair = { ru: string; ko: string };

export interface QuestionLine {
  questionId: string | null;
  /** Текст на экране, который переведён; null — переводить нечего (вопрос банка, уточнение, сессия без костяка) */
  text: string | null;
  lines: Partial<Record<LineLang, string>>;
}

const HANGUL = /[가-힣㄰-㆏]/gu;
const CYRILLIC = /[Ѐ-ӿ]/gu;
const KK_ONLY = /[әғқңөұүһі]/iu;
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

/**
 * Перевод годится для экрана? Одна строка-вопрос на нужном языке, соразмерная оригиналу; иначе null — остаётся «≈» банка.
 * Кириллица в корейской строке (имя, которое переводчик оставил как есть) — не показываем: лучше смысл вопроса банка.
 */
export function lineOk(lang: LineLang, source: string, raw: string | null | undefined): string | null {
  const t = (raw ?? "").replace(/\s+/g, " ").replace(/^[«"“'\s]+|[»"”'\s]+$/gu, "").trim();
  if (t.length < 4 || t.length > Math.max(80, source.length * 2.5) || t.length > 400) return null;
  if (/[?？]/.test(source) && !/[?？]/.test(t)) return null;
  if (/[{}[\]<>]|text_ko|title_ko/.test(t)) return null;
  if (lang === "ko") return count(t, HANGUL) >= 4 && count(t, CYRILLIC) === 0 ? t : null;
  // казахский: кириллица, без хангыля, и это не русский оригинал, вернувшийся как есть
  if (count(t, HANGUL) > 0 || count(t, CYRILLIC) < 4) return null;
  const same = t.toLowerCase().replace(/ё/g, "е") === source.replace(/\s+/g, " ").trim().toLowerCase().replace(/ё/g, "е");
  return !same && KK_ONLY.test(t) ? t : null;
}

/** Имена словаря семьи, которые звучат в вопросе, — чтобы написание в строке было тем же, что в книге. */
export function namesInText(text: string, names: readonly NamePair[] | undefined): NamePair[] {
  const t = text.toLowerCase().replace(/ё/g, "е");
  return (names ?? [])
    .filter((n) => {
      const first = n.ru.trim().toLowerCase().replace(/ё/g, "е").split(/[\s-]+/)[0] ?? "";
      return first.length >= 3 && t.includes(first.slice(0, Math.max(3, first.length - 1)));
    })
    .slice(0, 10);
}

/** Вход шага translate для строки вопроса: текст — формулировка, заголовок и цитата пустые; ru → ko — без пары (ключ как у историй). */
export function lineInput(text: string, lang: LineLang, names?: readonly NamePair[]) {
  const own = namesInText(text, names);
  return translateInput("ru", lang, { text_ru: text, title: "", quote: "", ...(own.length ? { names: own } : {}) });
}

/** Перевод формулировки на один язык. ИИ недоступен или перевод не прошёл проверку — null (на экране остаётся «≈» банка). */
export async function translateLine(
  ai: Pick<AiRouter, "run">,
  text: string,
  lang: LineLang,
  o: { familyId?: string; names?: readonly NamePair[] } = {},
): Promise<string | null> {
  try {
    const out = await ai.run("translate", lineInput(text, lang, o.names), o.familyId ? { familyId: o.familyId } : undefined);
    return lineOk(lang, text, out.text_ko);
  } catch (e) {
    if (!(e instanceof AiUnavailableError)) console.warn("[interview] перевод строки вопроса:", (e as Error).message);
    return null;
  }
}
