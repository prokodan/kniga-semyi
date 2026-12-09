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

export type FamilyRegion = (typeof REGION_OPTIONS)[number]["id"];

/** Регион по умолчанию: локально, без заголовка страны и пока физически регион один. */
export const DEFAULT_REGION: FamilyRegion = "KZ";

/** Страна АКНЦ: регион семей киоска и центра. Пока константа в одном месте; IP для них не используется. */
export const CENTER_REGION: FamilyRegion = "KZ";

export function isFamilyRegion(v: unknown): v is FamilyRegion {
  return typeof v === "string" && REGION_OPTIONS.some((o) => o.id === v);
}

/**
 * Значение, отмеченное на /start заранее, по стране клиента (`geoCountry` из lib/hosting: x-vercel-ip-country или заголовок балансировщика контейнера).
 * Нет заголовка (локально, превью без Vercel) — KZ; страна вне списка — «другая страна».
 */
export function regionFromCountry(
  header: string | null | undefined,
): FamilyRegion {
  const code = header?.trim().toUpperCase();
  if (!code || !/^[A-Z]{2}$/.test(code)) return DEFAULT_REGION;
  return isFamilyRegion(code) ? code : REGION_OTHER;
}

/** Поле формы `region` → регион; пусто / нет поля — null (старые клиенты); чужое значение — ошибка выше по стеку. */
export function parseRegion(
  v: string | null | undefined,
): FamilyRegion | null | "invalid" {
  const t = v?.trim().toUpperCase();
  if (!t) return null;
  return isFamilyRegion(t) ? t : "invalid";
}
