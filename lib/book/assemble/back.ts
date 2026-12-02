// #494 (docs/v2/BOOK_ASSEMBLER.md §3.6, флаг book_assembler): обратный перевод главы ЦЕЛИКОМ другой моделью.
// Перевод главы проверяют правила без ИИ (lib/book/assemble/translate.ts); здесь — проверка смысла: другая модель
// (шаг back_translate; модель, которая переводила, исключается — RunOptions.avoidModels) переводит корейскую или
// казахскую главу обратно на русский, ставит «смысл 1–5» и флажки сомнительных мест. Те же функции, что у историй в
// eval: backTranslate (eval/kr-check.ts) и backTranslateKkJudged (eval/kk-check.ts).
//
// Флажок major (или смысл ≤ 3), оставшийся после одного повтора перевода, — пометка «проверить перевод»
// (scores.back.review у строки перевода) в /admin/chapters, и (решение 02.12, вариант «г») перевод главы на этом языке
// НЕ показывается: семья видит переводы историй этой главы (translationHeld, lib/book/level/review.ts); русская глава
// и другие языки — как были. Проверка не ответила (ИИ недоступен) — перевод показывается без пометки, причина — в
// scores.back.error. Без базы: вызывают сервер (job.ts) и eval (eval/assembler-translate.ts).
import { backTranslateKkJudged } from "@/eval/kk-check";
import { backTranslate, koryoGlossary } from "@/eval/kr-check";
import type { AiRouter } from "@/lib/ai/router";
import type { BookLang } from "@/lib/types";

type Ai = Pick<AiRouter, "runWithMeta">;
type RunOpts = Parameters<AiRouter["runWithMeta"]>[2];

/** Смысл по обратному переводу ниже или равен этому — «проверить перевод», даже без флажков major. */
export const BACK_MEANING_REVIEW = 3;

export interface BackFlag {
  /** Фрагмент перевода */
  fragment: string;
  /** Как он читается обратно */
  back: string;
  /** Что было в оригинале */
  ru: string;
  issue: string;
}

export interface ChapterBack {
  lang: Exclude<BookLang, "ru">;
  /** Смысл 1–5 (5 — совпадает полностью); null — проверка не вернула оценку */
  meaning: number | null;
  /** Флажки major: неверные имена, годы, родство, пропущенное или добавленное событие */
  major: BackFlag[];
  /** Сколько флажков minor (тон, оттенки) */
  minor: number;
  /** Глава помечается «проверить перевод» в /admin/chapters */
  review: boolean;
  provider: string;
  model: string;
}

export interface BackInput {
  id: string;
  lang: Exclude<BookLang, "ru">;
  /** Русская глава так, как её читает читатель (без строк подзаголовков) */
  textRu: string;
  /** Перевод главы (без строк подзаголовков) */
  text: string;
  /** Эпиграф перевода */
  quote?: string;
}

const clip = (s: string | undefined, n: number) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, n);

/** Обратный перевод одной главы другой моделью. Ошибки ИИ (AiUnavailableError) не глотает — решает вызывающий. */
export async function backTranslateChapter(ai: Ai, c: BackInput, opts?: RunOpts): Promise<ChapterBack> {
  const textRu = c.textRu.replace(/^## .*$/gm, "").trim();
  if (c.lang === "ko") {
    const r = await backTranslate(ai, [{ id: c.id, kind: "chapter", label: c.id, block: c.id, text_ru: textRu, text_ko: c.text, quote_ko: c.quote ?? "" }], koryoGlossary(), opts);
    const mine = r.flags.filter((f) => f.id === c.id);
    const major = mine.filter((f) => f.severity === "major").map((f) => ({ fragment: clip(f.ko, 80), back: clip(f.back_ru, 120), ru: clip(f.ru, 120), issue: clip(f.issue, 200) }));
    const meaning = r.meaning[c.id] ?? null;
    return { lang: "ko", meaning, major, minor: mine.length - major.length, review: major.length > 0 || (meaning !== null && meaning <= BACK_MEANING_REVIEW), provider: r.provider, model: r.model };
  }
  const r = await backTranslateKkJudged(ai, [{ id: c.id, label: c.id, text_ru: textRu, text_kk: c.text, quote_kk: c.quote ?? "" }], opts);
  const mine = r.flags.filter((f) => f.id === c.id);
  const major = mine.filter((f) => f.severity === "major").map((f) => ({ fragment: clip(f.kk, 80), back: "", ru: "", issue: clip(f.issue, 200) }));
  const meaning = r.meaning[c.id] ?? null;
  return { lang: "kk", meaning, major, minor: mine.length - major.length, review: major.length > 0 || (meaning !== null && meaning <= BACK_MEANING_REVIEW), provider: r.provider, model: r.model };
}

/** Что хранится в book_chapters.scores.back строки перевода. */
export interface StoredBack {
  meaning: number | null;
  major: BackFlag[];
  minor: number;
  review: boolean;
  model: string;
  /** Проверка не состоялась (ИИ недоступен) — глава показана без неё */
  error?: string;
}

export function storedBack(b: ChapterBack): StoredBack {
  return { meaning: b.meaning, major: b.major.slice(0, 12), minor: b.minor, review: b.review, model: b.model };
}

/** Прочитать scores.back строки перевода (форма могла быть записана старым кодом — читаем осторожно). */
export function readBack(scores: Record<string, unknown> | null | undefined): StoredBack | null {
  const b = (scores ?? {})["back"];
  if (!b || typeof b !== "object") return null;
  const o = b as Partial<StoredBack>;
  return {
    meaning: typeof o.meaning === "number" ? o.meaning : null,
    major: Array.isArray(o.major) ? o.major.filter((f): f is BackFlag => Boolean(f && typeof f === "object" && typeof (f as BackFlag).issue === "string")) : [],
    minor: typeof o.minor === "number" ? o.minor : 0,
    review: o.review === true,
    model: typeof o.model === "string" ? o.model : "",
    ...(typeof o.error === "string" ? { error: o.error } : {}),
  };
}

/** Строка перевода помечена «проверить перевод»: обратный перевод нашёл major / смысл ≤ 3, или имя не по словарю (#529). */
export function needsTranslationReview(row: { lang: BookLang; scores?: Record<string, unknown> | null; checks?: { check: string; severity: string }[] | null }): boolean {
  if (row.lang === "ru") return false;
  if (readBack(row.scores)?.review) return true;
  return (row.checks ?? []).some((c) => c.check === "name:dict");
}

// ---------------- повтор перевода по обратному переводу ----------------

/**
 * Замечание к ОДНОМУ повтору перевода главы, если обратный перевод нашёл major: что не так и где. Детерминировано
 * (те же флажки → тот же вход → тот же ключ ai_cache). Нет флажков major — null.
 */
export function backNote(b: Pick<ChapterBack, "major">): string | null {
  if (!b.major.length) return null;
  const items = b.major.slice(0, 5).map((f, i) => `${i + 1}) ${f.fragment ? `«${f.fragment}» — ` : ""}${f.issue}${f.ru ? ` (в оригинале: «${f.ru}»)` : ""}`);
  return `Проверка обратным переводом нашла расхождения с оригиналом: ${items.join("; ")}. Переведи главу заново целиком: передай ровно смысл оригинала, ничего не добавляй и не поясняй, имена — ровно как в names, родство, числа и годы — как в оригинале.`.slice(0, 600);
}

/** Чем меньше, тем лучше результат обратного перевода: сначала флажки major, потом смысл. */
export function backWeight(b: Pick<StoredBack, "major" | "meaning">): number {
  return b.major.length * 10 + (5 - (b.meaning ?? 3));
}
