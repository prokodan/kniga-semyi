"use client";
// I1 (#1166): язык интерфейса в клиентских компонентах — из корневого layout (I18nProvider), без запроса к серверу.
// Без провайдера (тесты, флаг выключен) — ru.
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { needDict } from "@/lib/i18n/dicts"; // в браузере — dicts.browser.ts (П3 № 6)
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./locales";
import { makeT, makeTp, type T, type TP } from "./translate";

interface LocaleState {
  locale: Locale;
  enabled: boolean;
  /** Языки переключателя */
  choices: readonly Locale[];
  /** Л1d (флаг lang_live + design_v3): язык сайта — лист вместо выпадающего списка */
  live: boolean;
}

const Ctx = createContext<LocaleState>({ locale: DEFAULT_LOCALE, enabled: false, choices: LOCALES, live: false });

export function I18nProvider({
  locale,
  enabled,
  choices = LOCALES,
  live = false,
  children,
}: {
  locale: Locale;
  enabled: boolean;
  choices?: readonly Locale[];
  live?: boolean;
  children: ReactNode;
}) {
  needDict(locale); // П3 № 6: в браузере — дождаться словаря этого языка; на сервере словари уже есть
  const value = useMemo(() => ({ locale, enabled, choices, live }), [locale, enabled, choices, live]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Язык, включён ли выбор языка (флаг i18n_v1) и из чего выбирать — переключателю. */
export function useLocale(): LocaleState {
  return useContext(Ctx);
}

export function useT(): { locale: Locale; t: T; tp: TP } {
  const { locale } = useContext(Ctx);
  return useMemo(() => ({ locale, t: makeT(locale), tp: makeTp(locale) }), [locale]);
}
