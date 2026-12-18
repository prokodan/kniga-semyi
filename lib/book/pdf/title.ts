// Л4b (#1348, флаг book_any_lang): название книги на обложке и в колонтитулах PDF — на основном языке книги. Название по
// умолчанию — «Книга семьи: <фамилия>» (bookTitle, lib/book/build.ts); на языке книги — шаблон словаря `book.title.default`,
// фамилия и имя рассказчика — как их пишет словарь имён семьи для языка (ko — name_ko, kk — name_kk; у en / uk своих
// написаний в словаре нет — как семья вписала). Своё название семьи (books.cover.title) не переводим — это их слова.
// Умолчания прежнего /start без двоеточия — правилами языка книги (defaultTitleIn, lib/interview/start-title.ts; Л8b, #1399).
// Чистые функции: их читают сборка PDF и тесты.
import { translate } from "@/lib/i18n/translate";
import { defaultTitleIn } from "@/lib/interview/start-title";
import type { BookLang, FamilyEntity } from "@/lib/types";

export type NameForms = Pick<FamilyEntity, "name_ru" | "name_ko" | "name_kk">;

const DEFAULT = /^Книга семьи\s*[:—–-]?\s*(.+)$/u;
const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase().replace(/ё/g, "е");

/** Написание имени на языке книги по словарю семьи; нет записи или написания — как есть. */
export function nameIn(name: string, lang: BookLang, names: readonly NameForms[]): string {
  if (lang !== "ko" && lang !== "kk") return name;
  const key = norm(name);
  const hit = names.find((n) => norm(n.name_ru) === key);
  const own = (lang === "ko" ? hit?.name_ko : hit?.name_kk)?.trim();
  return own || name;
}

/** Название книги на основном языке: шаблон «Книга семьи: …» — на языке книги; своё название семьи — как есть. */
export function titleIn(title: string, lang: BookLang, names: readonly NameForms[]): string {
  if (lang === "ru") return title;
  // Л8b (A-06, #1399): умолчания прежнего /start («Книга семьи Ахметовых», «Harold Smith — книга семьи») — правилом языка книги
  const rule = defaultTitleIn(title, lang);
  if (rule) return rule;
  const m = title.trim().match(DEFAULT);
  if (!m) return title;
  return translate(lang, "book.title.default", { name: nameIn(m[1]!.trim(), lang, names) });
}
