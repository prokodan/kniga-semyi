// Р4б (флаг family_names, docs/v3/ROD.md §5): подписи древа СЕМЬИ в PDF — собрано из всех книг владельца, снимок на дату. Древо
// одной книги печатается как раньше: у него нет asOf, и ни одна из этих строк в файл не попадает.
// kk, ko, en, uk, tr — Claude, вычитка носителями — отдельной issue.
import type { BookLang } from "@/lib/types";

const LOCALE: Readonly<Record<BookLang, string>> = { ru: "ru-RU", kk: "ru-RU", ko: "ko-KR", en: "en-GB", uk: "uk-UA", tr: "tr-TR" };

/** Дата снимка: 22.12.2026, по-английски 22 Dec 2026, по-корейски 2026년 12월 22일 */
export function treeDate(asOf: string, lang: BookLang): string {
  const month = lang === "en" ? "short" : lang === "ko" ? "long" : "2-digit";
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: "Asia/Almaty", day: lang === "en" || lang === "ko" ? "numeric" : "2-digit", month, year: "numeric" }).format(new Date(asOf));
}

const NOTE: Readonly<Record<BookLang, (date: string) => string>> = {
  ru: (d) => `Древо собрано из книг этой семьи. Снимок на ${d}`,
  kk: (d) => `Шежіре осы отбасының кітаптарынан құралды. Күні: ${d}`,
  ko: (d) => `이 가족의 책들로 만든 가계도입니다. ${d} 기준`,
  en: (d) => `The tree was built from the books of this family, as of ${d}`,
  uk: (d) => `Родовід складено з книг цієї родини. Станом на ${d}`,
  tr: (d) => `Soy ağacı bu ailenin kitaplarından oluşturuldu. Tarih: ${d}`,
};
export const familyTreeNote = (asOf: string, lang: BookLang): string => NOTE[lang](treeDate(asOf, lang));

const BRANCH: Readonly<Record<BookLang, (name: string) => string>> = {
  ru: (n) => `Ветвь ${n}`,
  kk: (n) => `Тармақ: ${n}`,
  ko: (n) => `${n} 가지`,
  en: (n) => `Branch: ${n}`,
  uk: (n) => `Гілка: ${n}`,
  tr: (n) => `Kol: ${n}`,
};
const REST: Readonly<Record<BookLang, string>> = { ru: "Ещё родные", kk: "Басқа туыстар", ko: "그 밖의 친척", en: "More relatives", uk: "Ще рідні", tr: "Diğer akrabalar" };
export const SIBLINGS_ROW: Readonly<Record<BookLang, string>> = { ru: "Братья и сёстры", kk: "Бауырлары", ko: "형제자매", en: "Brothers and sisters", uk: "Брати й сестри", tr: "Kardeşler" };

/** Заголовок страницы ветви */
export const branchTitle = (b: { name: string; rest?: boolean }, lang: BookLang = "ru"): string => (b.rest ? REST[lang] : BRANCH[lang](b.name));

/** Подпись под древом одной книги. */
const TREE_NOTE: Readonly<Record<BookLang, string>> = {
  ru: "Древо собрано из рассказов книги и поправлено семьёй.",
  kk: "Шежіре кітаптағы әңгімелерден құралып, отбасы түзеткен.",
  ko: "이 가계도는 책 속 이야기로 만들고 가족이 바로잡았습니다.",
  en: "The tree was built from the stories in this book and checked by the family.",
  uk: "Родовід складено з розповідей книги й виправлено родиною.",
  tr: "Soy ağacı bu kitaptaki hikâyelerden oluşturuldu ve aile tarafından düzeltildi.",
};

/** #2013: семья древо не правила — и подпись этого не говорит. */
const TREE_NOTE_AUTO: Readonly<Record<BookLang, string>> = {
  ru: "Древо собрано из рассказов книги.",
  kk: "Шежіре кітаптағы әңгімелерден құралған.",
  ko: "이 가계도는 책 속 이야기로 만들었습니다.",
  en: "The tree was built from the stories in this book.",
  uk: "Родовід складено з розповідей книги.",
  tr: "Soy ağacı bu kitaptaki hikâyelerden oluşturuldu.",
};
export const treeNote = (tree: { edited?: true }, lang: BookLang): string => (tree.edited ? TREE_NOTE : TREE_NOTE_AUTO)[lang];
