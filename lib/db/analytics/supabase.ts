// А3-9: аналитика продукта на supabase-js — прежние вызовы rpc из lib/analytics/metrics.ts (fetchMetrics, fetchUnitBooks) и
// lib/analytics/track.ts (product_track), перенесены без изменений. Без server-only: бот и тесты гоняют модуль без Next.
import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeMetrics, normalizeUnitBooks, type ProductMetrics, type UnitBook } from "@/lib/analytics/metrics";
import type { Window } from "@/lib/analytics/periods";
import type { AnalyticsRepo, TrackResult, TrackRow } from "@/lib/analytics/repo";

export class SupabaseAnalyticsRepo implements AnalyticsRepo {
  constructor(private db: SupabaseClient) {}

  async metrics(w: Window, now: Date): Promise<ProductMetrics | null> {
    const { data, error } = await this.db.rpc("bot_product_metrics", { p_from: w.from.toISOString(), p_to: w.to.toISOString(), p_now: now.toISOString() });
    if (error) {
      console.error("[analytics] bot_product_metrics", error.code ?? "rpc");
      return null;
    }
    return normalizeMetrics(data);
  }

  async unitBooks(w: Window, now: Date): Promise<UnitBook[] | null> {
    const { data, error } = await this.db.rpc("bot_unit_costs", { p_from: w.from.toISOString(), p_to: w.to.toISOString(), p_now: now.toISOString() });
    if (error) {
      console.error("[analytics] bot_unit_costs", error.code ?? "rpc");
      return null;
    }
    return normalizeUnitBooks(data);
  }

  async track(row: TrackRow): Promise<TrackResult> {
    const { data, error } = await this.db.rpc("product_track", {
      p_kind: row.kind,
      p_family: row.family,
      p_token: null,
      p_story: row.story,
      p_props: row.props,
      p_once: row.once,
    });
    if (error) return { saved: false, missing: error.code === "PGRST202", code: error.code ?? "rpc" };
    return { saved: data === true };
  }
}
