// Л1a: типы каталога фраз движка интервью (lib/interview/phrases). Без server-only: каталог читают и движок, и библиотека голоса.

/** Языки каталога (эпик Л, решение Данила 16.12): ru, kk, ko (ko-рассказ — корё мар, фразы — вежливый стандартный корейский), en, uk; ТР2 — tr (на «Siz»). */
export const PHRASE_LANGS = ["ru", "kk", "ko", "en", "uk", "tr"] as const;
export type PhraseLang = (typeof PHRASE_LANGS)[number];

export const isPhraseLang = (v: unknown): v is PhraseLang => typeof v === "string" && (PHRASE_LANGS as readonly string[]).includes(v);

/**
 * Вид фразы — как LibraryKind библиотеки голоса (lib/voice/library-texts.ts), плюс `screen`: текст экрана (оплата),
 * в студийную библиотеку не идёт.
 */
export type PhraseKind = "question" | "bridge" | "reask" | "gentle" | "filler" | "ack" | "neutral" | "screen";

export interface PhraseDef {
  /** Стабильный id: `<группа>:<имя>`. Не меняется — на него ссылаются движок и библиотека (ref клипа). */
  id: string;
  /** Назначение: когда звучит. */
  note: string;
  kind: PhraseKind;
  /** Тексты на всех языках каталога. Плейсхолдеры `{name}` — одинаковым набором во всех языках (тест паритета). */
  text: Record<PhraseLang, string>;
  /**
   * Вычитано носителем. ru — всегда да (исходный текст). kk — true только для уже вычитанного (Д9: KK_SKIP);
   * остальное написал Claude (Л1a) — вычитка через систему Н.
   */
  reviewed: Partial<Record<Exclude<PhraseLang, "ru">, boolean>>;
  /**
   * Короткий вариант без плейсхолдеров — для языков ≠ ru, когда значение подстановки есть только по-русски
   * (заголовок главы пакета, текст вопроса без перевода): лучше общая фраза, чем русская вставка.
   */
  short?: string;
}
