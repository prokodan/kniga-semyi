// Ц4: язык экрана киоска. Чистый модуль — его зовут и сервер (что показать), и кнопка языка.
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";

export const KIOSK_LANG_COOKIE = "ks_kiosk_lang";

/** Языки центра, у которых есть перевод и включён флаг; выбранный — только из них, иначе первый. Ни одного — русский. */
export function pickKioskLocale(center: readonly string[], on: readonly Locale[], chosen: string | null | undefined): { langs: Locale[]; locale: Locale } {
  const own = [...new Set(center)].filter((l): l is Locale => isLocale(l) && on.includes(l));
  const langs = own.length ? own : [DEFAULT_LOCALE];
  return { langs, locale: langs.find((l) => l === chosen) ?? langs[0]! };
}

/** Кто читает язык: экраны планшета и его запросы — книгу заводит POST /api/kiosk/families, язык вопросов берётся там (#2096). */
export const KIOSK_LANG_PATHS = ["/kiosk", "/api/kiosk"] as const;

/** Строки для document.cookie, по одной на путь. null — забыть выбор: следующий старейшина начнёт с языка центра. Больше суток не живёт. */
export const kioskLangCookies = (l: Locale | null): string[] =>
  KIOSK_LANG_PATHS.map((path) => `${KIOSK_LANG_COOKIE}=${l ?? ""}; path=${path}; max-age=${l ? 86_400 : 0}; samesite=lax`);

/** Запомнить выбор старейшины на этом планшете (только в браузере). */
export function chooseKioskLang(l: Locale | null): void {
  for (const c of kioskLangCookies(l)) document.cookie = c;
}
