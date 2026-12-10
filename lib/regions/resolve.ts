// А2г: чистые правила «страна → регион данных» и «семья → регион данных». Таблица region_defaults приходит снаружи
// (lib/db/regions.ts читает её с сервера), здесь только логика — её проверяют тесты без базы.
import { DEFAULT_DATA_REGION, isRegionId, regionInfo, type RegionId } from "./registry";

/** Строка region_defaults: страна (ISO alpha-2, ZZ — другая) → id региона. */
export interface RegionDefaultRow {
  country: string;
  region_id: string;
}

export type RegionDefaults = ReadonlyMap<string, string>;

export function defaultsMap(rows: readonly RegionDefaultRow[] | null | undefined): RegionDefaults {
  return new Map((rows ?? []).map((r) => [r.country.trim().toUpperCase(), r.region_id]));
}

/** Регион годится для новых семей: известен реестру и активен. Иначе — eu (planned-регион без окружения не принимает). */
function usable(id: string | null | undefined): id is RegionId {
  return isRegionId(id) && regionInfo(id)?.status === "active";
}

/**
 * Регион данных новой семьи по стране рассказчика (`families.region`): строка region_defaults → она, если регион активен;
 * нет страны (флаг family_region выключен) — строка «ZZ»; нет и её / регион не активен — eu.
 */
export function defaultRegionFor(country: string | null | undefined, defaults: RegionDefaults): RegionId {
  const code = country?.trim().toUpperCase() || "ZZ";
  const hit = defaults.get(code) ?? defaults.get("ZZ");
  return usable(hit) ? hit : DEFAULT_DATA_REGION;
}

/** Семья в том виде, что нужен маршрутизации: страна и (если колонка уже есть) регион данных. */
export interface FamilyRegionRef {
  region?: string | null;
  data_region?: string | null;
}

/**
 * Где лежат данные семьи: `families.data_region`, если он записан и известен реестру; иначе (старая строка до миграции,
 * чужое значение) — регион по умолчанию для её страны. Planned-регион из data_region не подменяем: данные уже там —
 * маршрутизация должна честно упасть «регион не настроен», а не читать пустую eu.
 */
export function resolveRegion(family: FamilyRegionRef, defaults: RegionDefaults): RegionId {
  if (isRegionId(family.data_region)) return family.data_region;
  return defaultRegionFor(family.region, defaults);
}

/** Порог k-анонимности счётчиков в админке (ADR 0001 §3.1: агрегаты с k ≥ 3). */
export const K_MIN = 3;

/** Число для экрана: меньше k (но не ноль) — «<3», чтобы по региону с одной семьёй её нельзя было вычислить. */
export function kCount(n: number): string {
  return n > 0 && n < K_MIN ? `<${K_MIN}` : String(n);
}
