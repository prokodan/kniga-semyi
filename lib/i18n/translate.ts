// I1 (#1166): перевод по ключу — общий для сервера и клиента (без server-only). Нет строки в словаре языка → русская.
// Подстановки — {имя}: t("start.created", { name }) . Числа с формами — tp("x", n): ключи x.one / x.few / x.many / x.other
// по Intl.PluralRules языка (у ru и uk — one / few / many, у en и kk — one / other, у ko — other).
import { en } from "./dict/en";
import { kk } from "./dict/kk";
import { ko } from "./dict/ko";
import { uk } from "./dict/uk";
import { tr } from "./dict/tr";
import { ru, type Key } from "./dict/ru";
import { fillKo } from "./ko-josa";
import { fillTr } from "./tr-suffix";
import type { Locale } from "./locales";

export type { Key } from "./dict/ru";
export type Vars = Record<string, string | number>;

const DICTS: Record<Locale, Partial<Record<Key, string>>> = { ru, en, kk, ko, uk, tr };

/** Ключи с формами числа: «x» для x.one / x.few / x.many / x.other. */
type PluralOf<K> = K extends `${infer B}.other` ? B : never;
export type PluralKey = PluralOf<Key>;

function fill(s: string, vars?: Vars, locale?: Locale): string {
  if (!vars) return s;
  // Л6b (#1380): у ko частица сразу после подстановки — по 받침 подставленного слова («「{name}」를» → «「…」을»)
  if (locale === "ko") return fillKo(s, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, String(v)])));
  // Х2 (#1571): у tr суффикс после подстановки — по гармонии подставленного слова («{name}'in» → «Ayşe'nin», «Murat'ın»)
  if (locale === "tr") return fillTr(s, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, String(v)])));
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Есть ли у языка свой перевод ключа (без запасного русского) — для тестов и отчёта о покрытии. */
export function hasOwn(locale: Locale, key: Key): boolean {
  return typeof DICTS[locale][key] === "string";
}

export function translate(locale: Locale, key: Key, vars?: Vars): string {
  return fill(DICTS[locale][key] ?? ru[key], vars, locale);
}

export function translatePlural(locale: Locale, base: PluralKey, n: number, vars?: Vars): string {
  // язык без своих форм этого ключа говорит по-русски — и формы берём по-русски
  const lang: Locale = hasOwn(locale, `${base}.other` as Key) ? locale : "ru";
  const cat = new Intl.PluralRules(lang).select(n);
  const dict = DICTS[lang];
  const s = dict[`${base}.${cat}` as Key] ?? dict[`${base}.other` as Key] ?? ru[`${base}.other` as Key];
  return fill(s, { n, ...vars }, lang);
}

export type T = (key: Key, vars?: Vars) => string;
export type TP = (base: PluralKey, n: number, vars?: Vars) => string;

export function makeT(locale: Locale): T {
  return (key, vars) => translate(locale, key, vars);
}

export function makeTp(locale: Locale): TP {
  return (base, n, vars) => translatePlural(locale, base, n, vars);
}
