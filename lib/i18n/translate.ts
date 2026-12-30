// I1 (#1166): перевод по ключу — общий для сервера и клиента (без server-only). Нет строки в словаре языка → русская.
// Подстановки — {имя}: t("start.created", { name }) . Числа с формами — tp("x", n): ключи x.one / x.few / x.many / x.other
// по Intl.PluralRules языка (у ru и uk — one / few / many, у en и kk — one / other, у ko — other).
import { dictOf } from "@/lib/i18n/dicts"; // именно этот адрес: в браузере он ведёт на dicts.browser.ts (один язык, П3 № 6)
import type { Key } from "./dict/ru";
import { fill, type Vars } from "./fill";
import type { Locale } from "./locales";

export type { Key } from "./dict/ru";
export type { Vars } from "./fill";

/** Ключи с формами числа: «x» для x.one / x.few / x.many / x.other. */
type PluralOf<K> = K extends `${infer B}.other` ? B : never;
export type PluralKey = PluralOf<Key>;

/** Есть ли у языка свой перевод ключа (без запасного русского) — для тестов и отчёта о покрытии. */
export function hasOwn(locale: Locale, key: Key): boolean {
  return typeof dictOf(locale)?.[key] === "string";
}

export function translate(locale: Locale, key: Key, vars?: Vars): string {
  // ключа нет ни там, ни в русском — только если словарь не загрузился (браузер): показываем ключ, а не роняем экран
  return fill(dictOf(locale)?.[key] ?? dictOf("ru")?.[key] ?? key, vars, locale);
}

export function translatePlural(locale: Locale, base: PluralKey, n: number, vars?: Vars): string {
  // язык без своих форм этого ключа говорит по-русски — и формы берём по-русски
  const lang: Locale = hasOwn(locale, `${base}.other` as Key) ? locale : "ru";
  const cat = new Intl.PluralRules(lang).select(n);
  const dict = dictOf(lang);
  const s = dict?.[`${base}.${cat}` as Key] ?? dict?.[`${base}.other` as Key] ?? dictOf("ru")?.[`${base}.other` as Key] ?? base;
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
