// Ф2 (#2113): на каких языках семья проходит весь путь — рассказ и книга. Для главной (Ф4) и проверки языков: список берётся
// из реестра и флагов, руками не пишем. Чистая функция без server-only.
//   рассказ — язык вопросов (askLangs) с включённым флагом слоя spoken; не русский — ещё interview_lang_full: без него
//             вопросы на своём языке, а отклики, уточнения и «остановимся» — по-русски, это не «работает»;
//   книга  — то же правило, что у выбора и докупки языка (bookLangAllowed).
// Корё мар — не язык вопросов и книги: в список не попадает.
import type { FlagName } from "@/lib/flags/registry";
import { bookLangAllowed } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { askLangs, language } from "./languages";

export type FlagOn = (name: FlagName) => boolean;

/** Рассказ на этом языке целиком: вопросы, отклики и уточнения. */
export function storyWorks(code: BookLang, on: FlagOn): boolean {
  if (!(askLangs() as readonly string[]).includes(code)) return false;
  const { status, flag } = language(code).layers.spoken;
  return status !== "off" && (!flag || on(flag)) && (code === "ru" || on("interview_lang_full"));
}

/** Книга на этом языке: можно выбрать на старте и докупить. */
export function bookWorks(code: BookLang, on: FlagOn): boolean {
  return bookLangAllowed(code, { kk: on("lang_kk"), any: on("book_any_lang"), tr: on("lang_tr") });
}

/** Языки, где включены и рассказ, и книга, — в порядке реестра. */
export function storyAndBookLangs(on: FlagOn): BookLang[] {
  return (askLangs() as readonly BookLang[]).filter((c) => storyWorks(c, on) && bookWorks(c, on));
}
