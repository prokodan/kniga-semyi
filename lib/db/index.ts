import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, isDatabaseConfigured, isPlainPostgres, isSupabaseConfigured } from "@/lib/env";
import { flag } from "@/lib/flags";
import { DEFAULT_DATA_REGION, isPlainRegion, missingRegionEnv, regionEnv, regionInfo, type RegionInfo } from "@/lib/regions";
import { plainClient } from "./plain";

// Серверный клиент Supabase с service-ключом. Владелец — Z6.
// Браузер никогда не ходит в базу напрямую: только через app/api/* и server actions.
// Доступ семьи — по ссылке с токеном; в базе только его хэш (family_tokens, А1б), проверка в lib/db/access.ts и lib/db/tokens.ts.

let client: SupabaseClient | null = null;
let plain: SupabaseClient | null = null;
// lib/db/sql сам берёт регион отсюда — поэтому грузится лениво, при первом запросе
const plainFor = (region: string) => plainClient(region, async () => (await import("./sql")).sqlForRegion(region));

export function getDb(): SupabaseClient {
  // С2: обычный Postgres без Supabase — заглушка, области идут Kysely (lib/db/plain.ts)
  if (isPlainPostgres()) return (plain ??= plainFor(DEFAULT_DATA_REGION));
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase не настроен: нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY");
  }
  client ??= createClient(env.supabaseUrl()!, env.supabaseServiceRoleKey()!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export function getDbOrNull(): SupabaseClient | null {
  return isDatabaseConfigured() ? getDb() : null;
}

// ---------------- А2г: выбор адаптера по региону данных семьи ----------------
// Рубильник — флаг regions_v1 (решается окружением, в Production выключен) и окружение региона (`KZ1_*` …, lib/regions).
// Флаг выключен или регион eu — ровно getDb(), поведение прежнее. Семьи сейчас все в eu, поэтому и с флагом ничего не
// меняется, пока у какой-то семьи не появится data_region другого (настроенного) региона. Порядок: docs/REGIONS.md.

/** Регион не активен или у него нет окружения: запрос не уходит в чужую (пустую) базу, а падает явно. */
export class RegionUnavailableError extends Error {
  constructor(
    readonly regionId: string,
    readonly reason: "unknown" | "planned" | "not_configured",
  ) {
    super(`Регион данных ${regionId} недоступен: ${reason}`);
    this.name = "RegionUnavailableError";
  }
}

/** Включена ли маршрутизация по data_region (флаг regions_v1, global). */
export function regionsRouting(): boolean {
  return flag("regions_v1");
}

/** Регион, в который реально пойдёт запрос: флаг выключен — всегда eu. */
export function routedRegion(dataRegion: string | null | undefined): string {
  return regionsRouting() && dataRegion ? dataRegion : DEFAULT_DATA_REGION;
}

const regionClients = new Map<string, SupabaseClient>();

/** Регион (не eu) известен реестру, активен и настроен — его описание; иначе RegionUnavailableError. */
export function usableRegion(id: string): RegionInfo {
  const info = regionInfo(id);
  if (!info) throw new RegionUnavailableError(id, "unknown");
  if (info.status !== "active") throw new RegionUnavailableError(id, "planned");
  if (missingRegionEnv(info, process.env).length) throw new RegionUnavailableError(id, "not_configured");
  return info;
}

/** Клиент базы региона данных семьи (`families.data_region`). eu / флаг выключен — getDb(). */
export function getDbFor(dataRegion: string | null | undefined): SupabaseClient {
  const id = routedRegion(dataRegion);
  if (id === DEFAULT_DATA_REGION) return getDb();
  const info = usableRegion(id);
  let c = regionClients.get(id);
  if (!c) {
    c = isPlainRegion(info, process.env)
      ? plainFor(id) // С2: регион на обычном Postgres и S3
      : createClient(regionEnv(info, "SUPABASE_URL", process.env)!, regionEnv(info, "SUPABASE_SERVICE_ROLE_KEY", process.env)!, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
    regionClients.set(id, c);
  }
  return c;
}

/**
 * А2г-2 (#980): клиент базы региона или null (базы нет — вызывающий живёт на памяти, как с getDbOrNull()). eu / флаг
 * выключен — ровно getDbOrNull(); другой регион — getDbFor (не настроен — RegionUnavailableError, не чужая база).
 * Селекторы областей семьи зовут его с familyRegion() (lib/db/region-scope.ts).
 */
export function getDbOrNullFor(dataRegion: string | null | undefined): SupabaseClient | null {
  return routedRegion(dataRegion) === DEFAULT_DATA_REGION ? getDbOrNull() : getDbFor(dataRegion);
}

export const BUCKETS = {
  audio: "audio",
  photos: "photos",
  books: "books",
  illustrations: "illustrations",
  // #572: озвучка вопросов (lib/voice) — приватный, миграция 20261202120000
  voice: "voice",
  // #572 студия: итоговые MP3 библиотеки и проб — публичный, имя файла = хэш, кэш на год (миграция 20261202150000)
  voicePublic: "voice-public",
} as const;
