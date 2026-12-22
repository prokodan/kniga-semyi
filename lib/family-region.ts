// Чат 2C-1 (решение Данила 07.12): регион семьи — страна, где живёт рассказчик. Пишется в `families.region` (ISO 3166-1
// alpha-2), пока только записывается: физически регион один, смена региона — «переезд семьи», после ADR 3A.
// Поле на /start — за флагом family_region. Чистые функции, без server-only: их зовут страница, ручки и тесты.

/** «Другое» — код ISO «неизвестно / не указано». */
export const REGION_OTHER = "ZZ";

/** Список на /start: код, подпись. Порядок — как показываем. */
export const REGION_OPTIONS = [
  { id: "KZ", label: "Казахстан" },
  { id: "RU", label: "Россия" },
  { id: "KG", label: "Кыргызстан" },
  { id: "UZ", label: "Узбекистан" },
  { id: "KR", label: "Республика Корея" },
  { id: REGION_OTHER, label: "Другая страна" },
] as const;

/** С1 (флаг country_gate_v1): «Другая страна ЕС» — код ISO, зарезервированный за Евросоюзом (проходит формат region_defaults). */
export const REGION_EU = "EU";

/** С1: список при country_gate_v1. Данные всех — в eu (region_defaults). Порядок — как показываем. */
export const GATE_REGION_OPTIONS = [
  { id: "KZ", label: "Казахстан" },
  { id: "RU", label: "Россия" },
  { id: "KG", label: "Кыргызстан" },
  { id: "UZ", label: "Узбекистан" },
  { id: "KR", label: "Республика Корея" },
  { id: "TR", label: "Турция" },
  { id: "UA", label: "Украина" },
  { id: "US", label: "США" },
  { id: "DE", label: "Германия" },
  { id: REGION_EU, label: "Другая страна ЕС" },
  { id: REGION_OTHER, label: "Другая страна" },
] as const;

/** Страны ЕС без Германии (она в списке отдельно): по ним IP подставляет «Другая страна ЕС». */
const EU_MEMBERS = new Set("AT BE BG HR CY CZ DK EE ES FI FR GR HU IE IT LT LU LV MT NL PL PT RO SE SI SK".split(" "));

export type FamilyRegion = (typeof GATE_REGION_OPTIONS)[number]["id"];

/** Список стран: gate — флаг country_gate_v1 (его читает сервер и передаёт сюда). */
export function regionOptions(gate: boolean): readonly { id: FamilyRegion; label: string }[] {
  return gate ? GATE_REGION_OPTIONS : REGION_OPTIONS;
}

/** Регион по умолчанию: локально, без заголовка страны и пока физически регион один. */
export const DEFAULT_REGION: FamilyRegion = "KZ";

/** Страна АКНЦ: регион семей киоска и центра. Пока константа в одном месте; IP для них не используется. */
export const CENTER_REGION: FamilyRegion = "KZ";

export function isFamilyRegion(v: unknown, gate = false): v is FamilyRegion {
  return typeof v === "string" && regionOptions(gate).some((o) => o.id === v);
}

/**
 * Значение, отмеченное на /start заранее, по стране клиента (`geoCountry` из lib/hosting: x-vercel-ip-country или заголовок балансировщика контейнера).
 * Нет заголовка (локально, превью без Vercel) — KZ; страна вне списка — «другая страна».
 */
export function regionFromCountry(
  header: string | null | undefined,
  gate = false,
): FamilyRegion {
  const code = header?.trim().toUpperCase();
  if (!code || !/^[A-Z]{2}$/.test(code)) return DEFAULT_REGION;
  if (gate && EU_MEMBERS.has(code)) return REGION_EU;
  return isFamilyRegion(code, gate) ? code : REGION_OTHER;
}

/** Поле формы `region` → регион; пусто / нет поля — null (старые клиенты); чужое значение — ошибка выше по стеку. */
export function parseRegion(
  v: string | null | undefined,
  gate = false,
): FamilyRegion | null | "invalid" {
  const t = v?.trim().toUpperCase();
  if (!t) return null;
  return isFamilyRegion(t, gate) ? t : "invalid";
}
