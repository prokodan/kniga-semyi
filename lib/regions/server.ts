import "server-only";
// А2г: серверная часть реестра регионов — регион данных новой семьи (по region_defaults) и сводка для /api/health.
// Секретов не отдаёт: только id регионов, статусы и «настроен / нет».
import type { SupabaseClient } from "@supabase/supabase-js";
import { regionsRouting } from "@/lib/db";
import { parseSealKeys } from "@/lib/db/keys/sealed";
import { ownUnsealer } from "@/lib/db/keys/server";
import { readRegionDefaults } from "@/lib/db/regions";
import { globalOrigin, parseRegionsSecret } from "@/lib/db/region-index";
import { aiPolicyState, type AiPolicyState } from "@/lib/ai/region-policy";
import * as hosting from "@/lib/hosting";
import { activeRegions, defaultRegionFor, defaultsMap, isRegionConfigured, isRegionId, regionHostsInfo, REGIONS, type RegionHostSource, type RegionId } from "./index";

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
  /** #1068, #1093: откуда эта выкладка читает глобальные индексы (без адреса). */
  index: RegionIndexSource;
  /**
   * А2з (#1095 п. 1): как эта выкладка пишет глобальные индексы. local — своя база (eu = глобальная часть); signed —
   * подписанной ручкой глобального хоста (`GLOBAL_ORIGIN` + `REGIONS_SECRET`); missing — не пишет (строка в лог).
   */
  index_write: RegionIndexWrite;
  /** С2 (ADR 0001 §5): можно ли этой выкладке отправлять данные зарубежным ИИ-провайдерам. У eu ограничений нет — поля нет. */
  /** #1127: открытые ключи каких регионов заданы и открывает ли эта выкладка свою пару. */
  seal?: { regions: string[]; own: boolean };
  ai_policy?: AiPolicyState;
  /** Предупреждения (имена переменных, id регионов) — например, хост из запасного `KZ1_APP_ORIGIN`. Пусто — нет поля. */
  warnings?: string[];
}

/**
 * Откуда выкладка читает глобальные индексы. eu — своя база (глобальная часть = стек eu); регион — копия в своей базе (С2,
 * #1093; заполняется из `GLOBAL_INDEX_DATABASE_URL`), а без прямого Postgres (`DATABASE_URL`) — глобальная база напрямую
 * (#1068); адрес глобальной базы не задан — индекса нет (всё eu) и предупреждение.
 */
export type RegionIndexSource = "local" | "copy" | "global_url" | "missing";

export function regionIndexSource(src: Record<string, string | undefined> = process.env): RegionIndexSource {
  if (hosting.dataRegion(src) === "eu") return "local";
  if (!src.GLOBAL_INDEX_DATABASE_URL?.trim()) return "missing";
  return src.DATABASE_URL?.trim() ? "copy" : "global_url";
}

export type RegionIndexWrite = "local" | "signed" | "missing";

export function regionIndexWrite(src: Record<string, string | undefined> = process.env): RegionIndexWrite {
  if (hosting.dataRegion(src) === "eu") return "local";
  return globalOrigin(src.GLOBAL_ORIGIN?.trim() || undefined) && parseRegionsSecret(src.REGIONS_SECRET) ? "signed" : "missing";
}

export function regionsHealth(src: Record<string, string | undefined> = process.env): RegionsHealth {
  const h = regionHostsInfo(src, REGIONS);
  const index = regionIndexSource(src);
  const warnings = [...h.warnings];
  if (index === "missing") warnings.push("GLOBAL_INDEX_DATABASE_URL не задан — регион не видит глобальные индексы (все ссылки — как eu)");
  const own = hosting.dataRegion(src);
  const ai = isRegionId(own) ? aiPolicyState(own, src) : "any";
  const indexWrite = regionIndexWrite(src);
  if (indexWrite === "missing") warnings.push("GLOBAL_ORIGIN / REGIONS_SECRET не заданы — регион не пишет глобальные индексы (новые семьи, ссылки и аккаунты региона глобальный хост не узнает)");
  if (indexWrite === "local" && h.hosts.size > 0 && !parseRegionsSecret(src.REGIONS_SECRET)) warnings.push("REGIONS_SECRET не задан — глобальный хост не примет запись индекса из регионов");
  // #1127: пары ключей регионов — у каких есть открытый ключ и открывает ли эта выкладка запечатанное для неё (ключей в ответе нет)
  const seal = src.REGION_SEAL_KEYS?.trim() ? parseSealKeys(src.REGION_SEAL_KEYS) : null;
  if (seal?.bad.length) warnings.push(`REGION_SEAL_KEYS: негодный ключ (${seal.bad.join(", ")}) — нужен открытый RSA 3072–4096`);
  return {
    server: hosting.dataRegion(src),
    hosting: hosting.region(src),
    routing: regionsRouting(),
    active: activeRegions().map((r) => r.id),
    registry: REGIONS.map((r) => ({ id: r.id, status: r.status, configured: isRegionConfigured(r, src) })),
    hosts: { ...h.sources },
    index,
    index_write: indexWrite,
    ...(ai === "any" ? {} : { ai_policy: ai }),
    ...(seal ? { seal: { regions: [...seal.keys.keys()], own: ownUnsealer(src) !== null } } : {}),
    ...(warnings.length ? { warnings } : {}),
  };
}
