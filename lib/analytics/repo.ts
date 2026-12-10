// А3-9: граница доступа к данным аналитики продукта: метрики за окно (public.bot_product_metrics), стоимость книг
// (public.bot_unit_costs) и запись события (public.product_track). Раньше — supabase-js `rpc` в lib/analytics и lib/bot.
// Адаптеры: lib/db/analytics/supabase.ts (прежний rpc), sql.ts (Kysely, `select public.<fn>(…)`), выбор — lib/db/analytics/index.ts
// (область `analytics`). Логика метрик (приведение типов, воронка, перцентили) осталась в metrics.ts. Без server-only.
import type { ProductMetrics, UnitBook } from "./metrics";
import type { Window } from "./periods";

/** Одно событие продукта для product_track: семья / токен / история — как в lib/analytics/track.ts. */
export type TrackRow = {
  kind: string;
  family: string | null;
  story: string | null;
  props: Record<string, unknown>;
  once: boolean;
};

/** saved — функция вернула true; missing — функции ещё нет (до migrate: тихо); code — код ошибки базы (без текста). */
export type TrackResult = { saved: boolean; missing?: boolean; code?: string };

export interface AnalyticsRepo {
  /** public.bot_product_metrics за окно. null — база не ответила (или функции ещё нет до migrate). */
  metrics(w: Window, now: Date): Promise<ProductMetrics | null>;
  /** public.bot_unit_costs за окно. null — база не ответила. */
  unitBooks(w: Window, now: Date): Promise<UnitBook[] | null>;
  /** public.product_track: событие в product_events. Не бросает — ошибку отдаёт кодом. */
  track(row: TrackRow): Promise<TrackResult>;
}
