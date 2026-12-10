import "server-only";
// А3-9: аналитика продукта на Kysely + pg (docs/REPOSITORY.md §5): те же SQL-функции, что у supabase-js `rpc`, но `select public.<fn>(…)`
// (lib/db/sql/fn.ts, закрытый список). Контракт AnalyticsRepo тот же, что у SupabaseAnalyticsRepo — тест lib/db/analytics/analytics.test.ts
// (оба на одних данных в PGlite). Отличия от supabase-js (§3): время идёт параметрами timestamptz (ISO-строки), jsonb-ответ pg разбирает
// сам, `props` — через json(); нет функции (до migrate) — код 42883 вместо PGRST202 (для track это «молчим», как раньше).
import { normalizeMetrics, normalizeUnitBooks, type ProductMetrics, type UnitBook } from "@/lib/analytics/metrics";
import type { Window } from "@/lib/analytics/periods";
import type { AnalyticsRepo, TrackResult, TrackRow } from "@/lib/analytics/repo";
import type { DbOrTx } from "../sql/core";
import { callProductTrack, callWindowFunction } from "../sql/fn";

const code = (e: unknown): string => (e as { code?: string } | null)?.code ?? "rpc";
const iso = (w: Window, now: Date) => ({ from: w.from.toISOString(), to: w.to.toISOString(), now: now.toISOString() });

export class SqlAnalyticsRepo implements AnalyticsRepo {
  constructor(private db: DbOrTx) {}

  async metrics(w: Window, now: Date): Promise<ProductMetrics | null> {
    try {
      return normalizeMetrics(await callWindowFunction(this.db, "bot_product_metrics", iso(w, now)));
    } catch (e) {
      console.error("[analytics] bot_product_metrics", code(e));
      return null;
    }
  }

  async unitBooks(w: Window, now: Date): Promise<UnitBook[] | null> {
    try {
      return normalizeUnitBooks(await callWindowFunction(this.db, "bot_unit_costs", iso(w, now)));
    } catch (e) {
      console.error("[analytics] bot_unit_costs", code(e));
      return null;
    }
  }

  async track(row: TrackRow): Promise<TrackResult> {
    try {
      return { saved: await callProductTrack(this.db, row) };
    } catch (e) {
      return { saved: false, missing: code(e) === "42883", code: code(e) };
    }
  }
}
