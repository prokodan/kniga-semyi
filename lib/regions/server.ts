import "server-only";
// А2г: серверная часть реестра регионов — регион данных новой семьи (по region_defaults) и сводка для /api/health.
// Секретов не отдаёт: только id регионов, статусы и «настроен / нет».
import type { SupabaseClient } from "@supabase/supabase-js";
import { regionsRouting } from "@/lib/db";
import { readRegionDefaults } from "@/lib/db/regions";
import * as hosting from "@/lib/hosting";
import { activeRegions, defaultRegionFor, defaultsMap, isRegionConfigured, regionHostsInfo, REGIONS, type RegionHostSource, type RegionId } from "./index";

/**
 * Регион данных новой семьи: страна рассказчика (`families.region`, может не быть) → region_defaults → активный регион.
 * Без базы / без таблицы — eu. Без флага: само значение поведение не меняет (пока все строки — eu), маршрутизация по нему —
 * за regions_v1.
 */
export async function dataRegionForNewFamily(db: SupabaseClient | null, country: string | null | undefined): Promise<RegionId> {
  const rows = db ? await readRegionDefaults(db) : null;
  return defaultRegionFor(country, defaultsMap(rows));
}

export interface RegionsHealth {
  /** Регион данных этой выкладки (`DATA_REGION`, по умолчанию eu). */
  server: string;
  /** Площадка хостинга (fra1 / kz1 / local) — как поле region выше по ответу. */
  hosting: string;
  /** Маршрутизация по data_region включена (флаг regions_v1). */
  routing: boolean;
  /** Активные регионы реестра. */
  active: string[];
  /** Все регионы: статус и «окружение задано» — без имён и значений переменных. */
  registry: { id: string; status: string; configured: boolean }[];
  /** #1069: у каких регионов есть хост и откуда он (REGION_HOSTS или запасной APP_ORIGIN) — без адресов. */
  hosts: Record<string, RegionHostSource>;
  /** #1068: откуда эта выкладка читает глобальные индексы (без адреса). */
  index: RegionIndexSource;
  /** Предупреждения (имена переменных, id регионов) — например, хост из запасного `KZ1_APP_ORIGIN`. Пусто — нет поля. */
  warnings?: string[];
}

/**
 * #1068 (решение Данила 11.12): откуда выкладка читает глобальные индексы. eu — своя база (глобальная часть = стек eu);
 * регион — напрямую глобальная база (`GLOBAL_INDEX_DATABASE_URL`, роль только на select, кэш 60 с); не задан — индекса
 * нет (всё eu) и предупреждение.
 */
export type RegionIndexSource = "local" | "global_url" | "missing";

export function regionIndexSource(src: Record<string, string | undefined> = process.env): RegionIndexSource {
  if (hosting.dataRegion(src) === "eu") return "local";
  return src.GLOBAL_INDEX_DATABASE_URL?.trim() ? "global_url" : "missing";
}

export function regionsHealth(src: Record<string, string | undefined> = process.env): RegionsHealth {
  const h = regionHostsInfo(src, REGIONS);
  const index = regionIndexSource(src);
  const warnings = [...h.warnings];
  if (index === "missing") warnings.push("GLOBAL_INDEX_DATABASE_URL не задан — регион не видит глобальные индексы (все ссылки — как eu)");
  return {
    server: hosting.dataRegion(src),
    hosting: hosting.region(src),
    routing: regionsRouting(),
    active: activeRegions().map((r) => r.id),
    registry: REGIONS.map((r) => ({ id: r.id, status: r.status, configured: isRegionConfigured(r, src) })),
    hosts: { ...h.sources },
    index,
    ...(warnings.length ? { warnings } : {}),
  };
}
