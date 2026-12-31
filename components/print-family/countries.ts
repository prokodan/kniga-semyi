// П4 (docs/v3/PRINT.md §7): страны доставки. Коды ISO 3166-1 — здесь, названия — из браузера и сервера (Intl.DisplayNames) на языке экрана:
// переводить двести названий на шесть языков незачем. Где печать уже открыта, решает расчёт цены, а не этот список.
import { HOME_COUNTRY } from "@/lib/print/types";

const CODES =
  "AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW";

export const COUNTRY_CODES: readonly string[] = CODES.split(" ");
const KNOWN = new Set(COUNTRY_CODES);
export const isCountry = (v: unknown): v is string => typeof v === "string" && KNOWN.has(v);

/** Как у нас в остальных списках (lib/family-region.ts): в Intl по-русски — «Киргизия». */
const OWN: Readonly<Record<string, string>> = { "ru:KG": "Кыргызстан" };

/** Название страны на языке экрана; нет в Intl — код. */
export function countryName(code: string, locale: string): string {
  const own = OWN[`${locale}:${code}`];
  if (own) return own;
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Для списка: Казахстан первым, остальные — по алфавиту языка экрана. */
export function countryOptions(locale: string): { code: string; name: string }[] {
  const all = COUNTRY_CODES.map((code) => ({ code, name: countryName(code, locale) }));
  let compare = (a: string, b: string) => a.localeCompare(b);
  try {
    compare = new Intl.Collator(locale).compare;
  } catch {
    // незнакомый язык сервера — обычный порядок
  }
  return all.sort((a, b) => Number(b.code === HOME_COUNTRY) - Number(a.code === HOME_COUNTRY) || compare(a.name, b.name));
}
