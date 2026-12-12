"use client";
// I1 (#1166): язык интерфейса в клиентских компонентах — из корневого layout (I18nProvider), без запроса к серверу.
// Без провайдера (тесты, флаг выключен) — ru.
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LOCALE, type Locale } from "./locales";
import { makeT, makeTp, type T, type TP } from "./translate";

const Ctx = createContext<{ locale: Locale; enabled: boolean }>({ locale: DEFAULT_LOCALE, enabled: false });

export function I18nProvider({ locale, enabled, children }: { locale: Locale; enabled: boolean; children: ReactNode }) {
  const value = useMemo(() => ({ locale, enabled }), [locale, enabled]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Язык и включён ли выбор языка (флаг i18n_v1) — переключателю. */
export function useLocale(): { locale: Locale; enabled: boolean } {
  return useContext(Ctx);
}

export function useT(): { locale: Locale; t: T; tp: TP } {
  const { locale } = useContext(Ctx);
  return useMemo(() => ({ locale, t: makeT(locale), tp: makeTp(locale) }), [locale]);
}
