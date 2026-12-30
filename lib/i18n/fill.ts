// Подстановки {имя} в строку словаря — отдельно от словарей: их берут и строки «на всех языках сразу» (six.ts).
import { fillKo } from "./ko-josa";
import type { Locale } from "./locales";
import { fillTr } from "./tr-suffix";

export type Vars = Record<string, string | number>;

const words = (vars: Vars): Record<string, string> => Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, String(v)]));

export function fill(s: string, vars?: Vars, locale?: Locale): string {
  if (!vars) return s;
  // Л6b (#1380): у ko частица сразу после подстановки — по 받침 подставленного слова («「{name}」를» → «「…」을»)
  if (locale === "ko") return fillKo(s, words(vars));
  // Х2 (#1571): у tr суффикс после подстановки — по гармонии подставленного слова («{name}'in» → «Ayşe'nin», «Murat'ın»)
  if (locale === "tr") return fillTr(s, words(vars));
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
