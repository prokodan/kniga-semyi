import "server-only";
// Ц4 (docs/v3/CENTERS.md §12.3): оформление планшета — название, цвет, логотип, приветствие, языки и заставка из org_brand. Язык экрана
// выбирает сам старейшина из разрешённых центром: cookie ks_kiosk_lang, до конца записи; в базу не пишем. Язык кабинета и сайта
// (ui_locale) киоск не читает и не меняет. Оформление — не доступ: сбой чтения даёт вид по умолчанию, экран не падает.
import { cache } from "react";
import { cookies } from "next/headers";
import { greetingFor, logoUrl } from "@/lib/centers/brand-write";
import { centerStore } from "@/lib/db/centers";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/locales";
import { localesOn } from "@/lib/i18n/server";
import { makeT, makeTp, type T, type TP } from "@/lib/i18n/translate";
import { ORG_COLORS, type OrgBrandRow, type OrgColor } from "@/lib/types";
import { KIOSK_LANG_COOKIE, pickKioskLocale } from "./lang";

const row = cache(async (orgId: string): Promise<OrgBrandRow | null> => {
  try {
    return (await centerStore()?.brand(orgId)) ?? null;
  } catch (e) {
    console.warn("[kiosk] оформление:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
});

export interface KioskBrand {
  color: OrgColor;
  /** Картинку отдаёт GET /api/kiosk/show/logo: подписанная ссылка живёт час, а экран открыт весь день */
  hasLogo: boolean;
  greeting: string | null;
  idle: "covers" | "logo";
  langs: Locale[];
  locale: Locale;
}

/** null — центра на экране нет (планшет не подключён или отключён): вид memoroots, язык по умолчанию. */
export async function kioskBrand(orgId: string | null): Promise<KioskBrand> {
  const b = orgId ? await row(orgId) : null;
  const { langs, locale } = pickKioskLocale(b?.langs ?? [], localesOn(), (await cookies()).get(KIOSK_LANG_COOKIE)?.value);
  return {
    color: ORG_COLORS.find((c) => c === b?.color) ?? ORG_COLORS[0],
    hasLogo: Boolean(b?.logo_path),
    greeting: greetingFor(b, locale),
    idle: b?.idle ?? "covers",
    langs,
    locale,
  };
}

/** Подписанная ссылка на логотип этого центра (Ц3): файл чужой папки не отдаётся. */
export const kioskLogo = async (orgId: string): Promise<string | null> => logoUrl(await row(orgId));

/** Слова экрана киоска на языке, который выбрал старейшина. */
export async function kioskT(orgId: string | null): Promise<{ locale: Locale; t: T; tp: TP }> {
  const { locale } = await kioskBrand(orgId);
  const l = isLocale(locale) ? locale : DEFAULT_LOCALE;
  return { locale: l, t: makeT(l), tp: makeTp(l) };
}
