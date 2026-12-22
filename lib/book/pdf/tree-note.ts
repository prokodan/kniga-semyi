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
  ru: (d) => `Древо собрано из всех книг этой семьи. Снимок на ${d}`,
  kk: (d) => `Шежіре осы отбасының барлық кітаптарынан құралды. Күні: ${d}`,
  ko: (d) => `이 가족의 모든 책으로 만든 가계도입니다. ${d} 기준`,
  en: (d) => `The tree was built from all the books of this family, as of ${d}`,
  uk: (d) => `Родовід складено з усіх книг цієї родини. Станом на ${d}`,
  tr: (d) => `Soy ağacı bu ailenin tüm kitaplarından oluşturuldu. Tarih: ${d}`,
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
