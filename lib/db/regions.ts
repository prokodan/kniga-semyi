// А2г: запросы реестра регионов — region_defaults (страна → регион) и счётчики семей по families.data_region.
// Только чтение: менять регион по умолчанию и перевозить семьи будет суперадминка (А5 / А6). Владелец — Z6.
// До применения миграции 20261210120000 таблицы и колонки нет — функции отдают null / пустое, вызывающий живёт на eu.
import type { SupabaseClient } from "@supabase/supabase-js";
import { REGIONS, type RegionDefaultRow } from "@/lib/regions";
import { plainSql } from "./plain";

const TTL_MS = 60_000;
let cache: { rows: RegionDefaultRow[] | null; at: number; db: SupabaseClient } | null = null;

/** Строки region_defaults; таблицы нет / ошибка — null (тогда всё — eu). Кэш 60 с на экземпляр: таблица меняется редко. */
export async function readRegionDefaults(db: SupabaseClient, o: { fresh?: boolean } = {}): Promise<RegionDefaultRow[] | null> {
  const now = Date.now();
  if (!o.fresh && cache && cache.db === db && now - cache.at < TTL_MS) return cache.rows;
  let rows: RegionDefaultRow[] | null = null;
  try {
    const sql = await plainSql(db); // С2: обычный Postgres без Supabase
    if (sql) {
      rows = await sql.selectFrom("region_defaults").select(["country", "region_id"]).orderBy("country").execute();
    } else {
      const { data, error } = await db.from("region_defaults").select("country, region_id").order("country");
      rows = error ? null : ((data ?? []) as RegionDefaultRow[]);
    }
  } catch {
    rows = null;
  }
  cache = { rows, at: now, db };
  return rows;
}

/** Только для тестов. */
export function resetRegionDefaultsCache(): void {
  cache = null;
}

export interface RegionFamilyCount {
  region_id: string;
  /** Число семей (сырое; на экран — через kCount). */
  families: number;
}

/**
 * Сколько семей в каждом регионе реестра (по families.data_region), без демо. Счёт — head-запросом (строки не читаются).
 * Колонки ещё нет — null.
 */
export async function countFamiliesByRegion(db: SupabaseClient): Promise<RegionFamilyCount[] | null> {
  const out: RegionFamilyCount[] = [];
  const sql = await plainSql(db); // С2: обычный Postgres без Supabase
  if (sql) {
    const rows = await sql
      .selectFrom("families")
      .select((eb) => ["data_region", eb.fn.countAll<string>().as("n")])
      .where("is_demo", "=", false)
      .groupBy("data_region")
      .execute();
    const n = new Map(rows.map((r) => [r.data_region, Number(r.n)]));
    return REGIONS.map((r) => ({ region_id: r.id, families: n.get(r.id) ?? 0 }));
  }
  for (const r of REGIONS) {
    const { count, error } = await db
      .from("families")
      .select("id", { count: "exact", head: true })
      .eq("data_region", r.id)
      .eq("is_demo", false);
    if (error) return null;
    out.push({ region_id: r.id, families: count ?? 0 });
  }
  return out;
}
