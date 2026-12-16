import "server-only";
// I1 (#1166, флаг i18n_v1): язык интерфейса на сервере. Флаг выключен — всегда ru и cookies / заголовки не читаем
// (страницы, которые были статическими, ими и остаются).
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { flag } from "@/lib/flags";
import { DEFAULT_LOCALE, LOCALE_COOKIE, pickLocale, type Locale } from "./locales";
import { makeT, makeTp, type T, type TP } from "./translate";

export function i18nOn(): boolean {
  return flag("i18n_v1");
}

/** Л1d (флаг lang_live, окружением): «Язык сайта» листом. Лист рисуется токенами v3 — вызывающий добавляет условие design_v3. */
export function langLiveOn(): boolean {
  return flag("lang_live");
}

/** cookie ui_locale → Accept-Language → ru; один раз на запрос. */
export const getLocale = cache(async (): Promise<Locale> => {
  if (!i18nOn()) return DEFAULT_LOCALE;
  const [jar, h] = await Promise.all([cookies(), headers()]);
  return pickLocale(jar.get(LOCALE_COOKIE)?.value, h.get("accept-language"));
});

export async function getT(): Promise<{ locale: Locale; t: T; tp: TP }> {
  const locale = await getLocale();
  return { locale, t: makeT(locale), tp: makeTp(locale) };
}
