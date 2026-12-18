// I1 (#1166, флаг i18n_v1): языки интерфейса — отдельная настройка (DECISIONS 27.11), не язык рассказа и не языки книги.
// Языки — по одному: ru (по умолчанию), en, kk, ko, uk (DECISIONS 28.11; uk — решение 16.12, Л1b). Чистые функции — без server-only, проверяются тестами.
import type { FlagName } from "@/lib/flags/registry";
import { LANGUAGES, layerOf, layerStatus, uiLocales, type ListedLang } from "./languages";

/** Д1c: языки переключателя — слой ui реестра lib/i18n/languages.ts (Л1b: ru · en · kk · ko · uk, словари полные). */
export const LOCALES = uiLocales();
export type Locale = ListedLang<"ui">;

export const DEFAULT_LOCALE: Locale = "ru";

/**
 * Д4d (флаг design_v3): что предлагает переключатель — только языки, у которых интерфейс есть (ui ≥ beta в реестре).
 * Языки со слоем ui = off скрыты: остаются допустимыми значениями cookie, но выбрать их нельзя (с Л1b таких нет).
 */
export const READY_LOCALES: readonly Locale[] = LOCALES.filter((l) => layerStatus(l, "ui") !== "off");

/**
 * ТР1: флаг, без которого язык интерфейса не предлагается и не выбирается (кроме общего i18n_v1): tr — lang_tr.
 * Язык без такого флага — null.
 */
export function localeFlag(l: Locale): FlagName | null {
  const f = layerOf(l, "ui").flag;
  return f && f !== "i18n_v1" ? f : null;
}

/** ТР1: языки интерфейса, доступные при включённых флагах (`on(флаг)`); порядок — как в LOCALES. */
export function allowedLocales(on: (f: FlagName) => boolean, from: readonly Locale[] = LOCALES): Locale[] {
  return from.filter((l) => {
    const f = localeFlag(l);
    return !f || on(f);
  });
}

/** Cookie с выбором пользователя (переключатель в шапке и в /account). */
export const LOCALE_COOKIE = "ui_locale";
/** Год: выбор языка — надолго, это не сессия. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Название языка на нём самом — так его узнаёт тот, кто на нём читает. */
export const LOCALE_NAMES = Object.fromEntries(LOCALES.map((l) => [l, LANGUAGES[l].native])) as Record<Locale, string>;

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/**
 * Языки из заголовка Accept-Language по убыванию веса: «en-US,en;q=0.9,ru;q=0.8» → en, ru.
 * Регион отбрасываем (kk-KZ → kk); q=0 — «не надо»; незнакомые языки пропускаем.
 */
export function acceptedLocales(header: string | null | undefined, allowed: readonly Locale[] = LOCALES): Locale[] {
  if (!header) return [];
  const items = header
    .split(",")
    .map((part, i) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.trim().toLowerCase().split("-")[0] ?? "", weight: Number.isFinite(weight) ? weight : 0, i };
    })
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.i - b.i);
  const out: Locale[] = [];
  for (const { lang } of items) if (isLocale(lang) && allowed.includes(lang) && !out.includes(lang)) out.push(lang);
  return out;
}

/**
 * Выбор языка интерфейса: cookie пользователя → Accept-Language браузера → ru. ТР1: `allowed` — языки при текущих флагах
 * (allowedLocales); cookie или браузер с языком вне них (tr без lang_tr) — как будто его нет.
 */
export function pickLocale(cookie: string | null | undefined, acceptLanguage: string | null | undefined, allowed: readonly Locale[] = LOCALES): Locale {
  if (isLocale(cookie) && allowed.includes(cookie)) return cookie;
  return acceptedLocales(acceptLanguage, allowed)[0] ?? DEFAULT_LOCALE;
}
