import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "@/lib/env";
import { flag } from "@/lib/flags";
import { DEFAULT_DATA_REGION, missingRegionEnv, regionEnv, regionInfo } from "@/lib/regions";

// Серверный клиент Supabase с service-ключом. Владелец — Z6.
// Браузер никогда не ходит в базу напрямую: только через app/api/* и server actions.
// Доступ семьи — по ссылке с токеном; в базе только его хэш (family_tokens, А1б), проверка в lib/db/access.ts и lib/db/tokens.ts.

let client: SupabaseClient | null = null;

export function getDb(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase не настроен: нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY");
  }
  client ??= createClient(env.supabaseUrl()!, env.supabaseServiceRoleKey()!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export function getDbOrNull(): SupabaseClient | null {
  return isSupabaseConfigured() ? getDb() : null;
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

/** Клиент базы региона данных семьи (`families.data_region`). eu / флаг выключен — getDb(). */
export function getDbFor(dataRegion: string | null | undefined): SupabaseClient {
  const id = routedRegion(dataRegion);
  if (id === DEFAULT_DATA_REGION) return getDb();
  const info = regionInfo(id);
  if (!info) throw new RegionUnavailableError(id, "unknown");
  if (info.status !== "active") throw new RegionUnavailableError(id, "planned");
  if (missingRegionEnv(info, process.env).length) throw new RegionUnavailableError(id, "not_configured");
  let c = regionClients.get(id);
  if (!c) {
    c = createClient(regionEnv(info, "SUPABASE_URL", process.env)!, regionEnv(info, "SUPABASE_SERVICE_ROLE_KEY", process.env)!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    regionClients.set(id, c);
  }
  return c;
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
