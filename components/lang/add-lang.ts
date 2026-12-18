// Л2d (флаг book_any_lang, макет LangAdd): что показать в листе «Добавить язык» на странице семьи — чистая функция без
// server-only (страница семьи, тесты). Языки — из реестра lib/i18n/languages.ts (корё мар — не язык книги, его нет).
// «Можно» — язык, который докупается заказом extra.lang по общему порту языков книги Л2b-1 (addableLangs с флагами семьи:
// слой book реестра ≥ beta); остальное — «скоро».
import { addableLangs } from "@/lib/payments/langs";
import type { BookLangFlags } from "@/lib/pipeline/langs";
import { LANG_CODES, culturePackOf, language, type LangCode } from "@/lib/i18n/languages";
import type { BookLang } from "@/lib/types";

export type AddLangWhy = "spoken" | "culture";

export interface AddLangOption {
  code: LangCode;
  /** название на самом языке — так его узнаёт тот, кто на нём читает */
  native: string;
  /** по-русски, строчными — для поиска */
  ru: string;
  status: "can" | "soon";
  /** почему рекомендуем (язык рассказа / традиции семьи); нет — язык из «Все языки» */
  why?: AddLangWhy;
}

export interface AddLangChip {
  code: string;
  native: string;
  /** на этом языке рассказывает рассказчик */
  spoken: boolean;
}

export interface AddLangView {
  chips: AddLangChip[];
  recommended: AddLangOption[];
  all: AddLangOption[];
}

/** корё мар рассказа — корейский язык книги */
const bookCodeOfSpoken = (l: string): string => (l === "koryo" ? "ko" : l);

export function addLangView(o: { bookLangs: readonly BookLang[]; spokenLangs: readonly string[]; packs: readonly string[]; flags: BookLangFlags }): AddLangView {
  const spoken = new Set(o.spokenLangs.map(bookCodeOfSpoken));
  const addable = new Set<string>(addableLangs(o.bookLangs, o.flags));
  const chips: AddLangChip[] = o.bookLangs.map((code) => ({ code, native: language(code).native, spoken: spoken.has(code) }));
  // ТР1: турецкий без флага lang_tr в листе не показываем даже как «скоро» — его нигде не видно, пока флаг выключен
  const candidates = LANG_CODES.filter((c) => c !== "koryo" && (c !== "tr" || o.flags.tr) && !(o.bookLangs as readonly string[]).includes(c));
  const options = candidates.map((code): AddLangOption => {
    const pack = culturePackOf(code);
    const why: AddLangWhy | undefined = spoken.has(code) ? "spoken" : pack && pack !== "general" && o.packs.includes(pack) ? "culture" : undefined;
    const d = language(code);
    return { code, native: d.native, ru: d.ru, status: addable.has(code) ? "can" : "soon", ...(why ? { why } : {}) };
  });
  // «можно» — выше «скоро»; внутри — порядок реестра
  const byStatus = (a: AddLangOption, b: AddLangOption) => (a.status === b.status ? 0 : a.status === "can" ? -1 : 1);
  return {
    chips,
    recommended: options.filter((x) => x.why).sort(byStatus),
    all: options.filter((x) => !x.why).sort(byStatus),
  };
}

/** Поиск в листе: по названию на языке, по-русски и по коду; регистр и ё не важны. */
export function matchLang(x: { code: string; native: string; ru: string }, q: string): boolean {
  const n = (s: string) => s.toLowerCase().replace(/ё/g, "е").trim();
  const t = n(q);
  return !t || [x.native, x.ru, x.code].some((s) => n(s).includes(t));
}
