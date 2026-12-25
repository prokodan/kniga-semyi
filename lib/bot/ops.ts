// Данные бота из базы (#212 → P1a). Принцип приватности №1: отсюда наружу уходят ТОЛЬКО числа и время.
// Ни одна функция не выбирает name / access_token / тексты историй / контакты — колонки перечислены явно (select("*") нет),
// и это проверяет тест-сторож (privacy.test.ts): фейковая база отдаёт ровно запрошенные колонки.
import type { MoveAlertStats } from "@/lib/regions/move/alerts";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SupabaseOpsData } from "@/lib/db/bot/ops-supabase";
import { SupabaseAnalyticsRepo } from "@/lib/db/analytics/supabase";
import type { OpsData, RefreshClosed } from "./ops-data";
import type { ProductMetrics, UnitBook } from "@/lib/analytics/metrics";
import type { Window } from "@/lib/analytics/periods";
import type { AnalyticsRepo } from "@/lib/analytics/repo";
import { ALERTS } from "./config";
import type { DigestStats } from "./digest";
import type { JobStats } from "@/lib/jobs/types";
import type { PaymentsStore } from "@/lib/payments/store";
import { averageBookPriceKzt, withOrderFunnel } from "./orders-metrics";
import { voiceDayFrom, type VoiceDay } from "./voice";

function read(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

/**
 * #263: база staging для строки «ИИ staging» в сводке (у превью свой бюджет и свои ключи, #218 / #237).
 * Нужны BOT_STAGING_SUPABASE_URL (или STAGING_SUPABASE_URL) и BOT_STAGING_SUPABASE_SERVICE_ROLE_KEY
 * (или STAGING_SUPABASE_SERVICE_ROLE_KEY) в Vercel Production. Нет их или это своя же база — null (строка как раньше).
 */
export function stagingDbFromEnv(): SupabaseClient | null {
  const url = (read("BOT_STAGING_SUPABASE_URL") ?? read("STAGING_SUPABASE_URL"))?.replace(/\/+$/, "");
  const key = read("BOT_STAGING_SUPABASE_SERVICE_ROLE_KEY") ?? read("STAGING_SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key || !/^https:\/\//.test(url)) return null;
  if (url === read("NEXT_PUBLIC_SUPABASE_URL")?.replace(/\/+$/, "")) return null; // сводка на самом превью
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Очередь конвейера: зависшие истории, свежие failed, главы в очереди пересборки. null у части — не прочиталось. */
export type QueueStats = {
  stuck: { count: number; oldestMin: number | null } | null;
  failed: number | null;
  refresh: { count: number; oldestMin: number | null } | null;
  /** #1925: сколько глав ждёт бюджета ИИ; нет / null — не прочиталось */
  budget?: number | null;
};

/** Вызовы ИИ за час: всего (без попаданий в кэш), неудачных, расход $. */
export type AiHour = { calls: number; failed: number; costUsd: number };

/** Строка расхода для /costs: шаг, $ и время. Только числа. */
export type CostRow = { step: string; cost: number; at: string; env: string };

/** Размер базы и хранилища, байты. missing — в базе нет функции bot_limits() (миграция 20261207150000_bot_limits.sql не применена). */
export type Limits = { dbBytes: number; storageBytes: number } | { missing: true } | null;

export type Ops = {
  stats(): Promise<DigestStats | null>;
  stagingStats?(): Promise<DigestStats | null | undefined>;
  spendSince?(provider: string, since: string): Promise<number | null>;
  /** Сколько демо-семей (is_demo) — только число, ссылки с токеном бот не показывает (P1a). */
  demoCount?(): Promise<number | null>;
  /** Новые (не демо) семьи с момента since по источнику families.source: { family: 2, kiosk: 1 }. */
  newFamilies?(since: string): Promise<Record<string, number> | null>;
  queue?(now: Date): Promise<QueueStats>;
  aiHour?(now: Date): Promise<AiHour | null>;
  costRows?(since: string): Promise<CostRow[] | null>;
  limits?(): Promise<Limits>;
  /** #907: состояние pg_cron kick-stuck (cron_kick_status). undefined — функции нет или база не ответила (это «нет данных»). */
  kickStatus?(): Promise<unknown>;
  /** А2б: очередь фоновых заданий jobs (флаг jobs_v2) — только числа и виды заданий. null — нет таблицы / база не ответила. */
  jobs?(now: Date): Promise<JobStats | null>;
  /** #913: счётчик закрытий предохранителя очереди пересборки глав (сколько всего, когда последний раз). null — база не ответила. */
  refreshClosed?(): Promise<RefreshClosed | null>;
  /** А6-2 (#1116): переезды семей — только числа. null — флаг regions_v1 выключен или нет глобальной базы. */
  moves?(now: Date): Promise<MoveAlertStats | null>;
  /** Т11 (#1087): озвучки вопросов за сутки — всего и голосом браузера (voice_events). null — замера нет / база не ответила. */
  voiceDay?(): Promise<VoiceDay | null>;
  /** P1b: метрики продукта за окно (public.bot_product_metrics) — только агрегаты. null — база не ответила. */
  product?(w: Window, now: Date): Promise<ProductMetrics | null>;
  /** P1b: книги, записанные в окне, и расход ИИ на каждую (public.bot_unit_costs) — без id семей. */
  unitBooks?(w: Window, now: Date): Promise<UnitBook[] | null>;
  /** Т3 (#984, payments_v2): заказы без ответа провайдера дольше ALERTS.paymentStuckMin. null — флаг выключен / база не ответила. */
  payments?(now: Date): Promise<PaymentsStuck | null>;
  /** Т3 (#985, payments_v2): средняя цена цифровой книги по заказам окна. null — флаг выключен или мало покупок (K_MIN). */
  unitPrice?(w: Window, now: Date): Promise<number | null>;
};

export type PaymentsStuck = { count: number; oldestMin: number | null };

const AI_FAILED = ["error", "timeout", "rate_limited"];

const minutesSince = (iso: string | null | undefined, now: Date) =>
  iso ? Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000)) : null;

/**
 * @param env — какое окружение считать в ai_usage для тревог ИИ: в Production — 'prod' (строки превью, которые оно шлёт
 * в прод, не поднимают тревогу прода); вне Production — все строки своей базы.
 * @param opts.data — А3-8: доступ к данным (lib/db/bot: supabase-js или Kysely по области botops). Нет — прежний supabase-js на db.
 * @param opts.analytics — А3-9: метрики и стоимость книг (lib/db/analytics: supabase-js или Kysely по области analytics). Нет — прежний supabase-js на db.
 * Очередь заданий (jobStats) — часть OpsData (А3-9), метрики продукта — AnalyticsRepo; клиента supabase-js в ops остались только заказы и staging.
 */
export function createOps(
  db: SupabaseClient | null,
  staging: SupabaseClient | null = null,
  opts: {
    aiEnv?: string;
    payments?: () => PaymentsStore | null;
    data?: OpsData | null;
    analytics?: AnalyticsRepo | null;
    /** А6-2 (#1116): числа по переездам (lib/regions/move/server — грузит index.ts, здесь нет server-only). */
    moves?: (now: Date) => Promise<MoveAlertStats | null>;
    /** Т11 (#1087): строки замера озвучки за сутки (VoiceStore.eventStats(1)); решает index.ts — здесь нет server-only. */
    voice?: () => Promise<readonly { outcome: string; n: number }[] | null>;
  } = {},
): Ops {
  /** Т3: хранилище заказов — только при включённом payments_v2 (решает index.ts; здесь нет server-only, тесты гоняют модуль без Next). */
  const orders = () => (db ? (opts.payments?.() ?? null) : null);
  const data: OpsData | null = opts.data !== undefined ? opts.data : db ? new SupabaseOpsData(db) : null;
  const analytics: AnalyticsRepo | null = opts.analytics !== undefined ? opts.analytics : db ? new SupabaseAnalyticsRepo(db) : null;
  return {
    async stats() {
      if (!data) return null;
      return data.digestStats();
    },
    /** #263: undefined — база staging не настроена; null — не ответила (≤ 8 с). */
    async stagingStats() {
      if (!staging) return undefined;
      const timeout = new Promise<null>((r) => setTimeout(() => r(null), 8_000));
      return Promise.race([new SupabaseOpsData(staging, " (staging)").digestStats().catch(() => null), timeout]);
    },
    /**
     * Расход провайдера с момента `since` по ai_usage прода — вместе со строками, которые шлёт staging (env = 'staging'):
     * ключи Gemini и OpenAI у сервиса свои, весь расход на счёте — наш. null — база не ответила.
     */
    async spendSince(provider, since) {
      if (!data) return null;
      return data.spendSince(provider, since);
    },
    async demoCount() {
      if (!data) return null;
      return data.demoCount();
    },
    async newFamilies(since) {
      if (!data) return null;
      return data.newFamilies(since);
    },
    async queue(now) {
      const out: QueueStats = { stuck: null, failed: null, refresh: null };
      if (!data) return out;
      const stuckBefore = new Date(now.getTime() - ALERTS.storyStuckMin * 60_000).toISOString();
      const failedSince = new Date(now.getTime() - ALERTS.storyFailedWindowMin * 60_000).toISOString();
      const refreshBefore = new Date(now.getTime() - ALERTS.refreshStuckMin * 60_000).toISOString();
      const q = await data.queue(stuckBefore, failedSince, refreshBefore);
      if (q.stuck) out.stuck = { count: q.stuck.count, oldestMin: minutesSince(q.stuck.oldest, now) };
      out.failed = q.failed;
      out.budget = q.budget;
      if (q.refresh) out.refresh = { count: q.refresh.count, oldestMin: minutesSince(q.refresh.oldest, now) };
      return out;
    },
    async aiHour(now) {
      if (!data) return null;
      const since = new Date(now.getTime() - 3_600_000).toISOString();
      const rows = await data.aiUsageSince(since, opts.aiEnv);
      if (!rows) return null;
      const calls = rows.filter((r) => r.status !== "cache_hit");
      return {
        calls: calls.length,
        failed: calls.filter((r) => AI_FAILED.includes(r.status)).length,
        costUsd: rows.reduce((acc, r) => acc + Number(r.cost_usd ?? 0), 0),
      };
    },
    async costRows(since) {
      if (!data) return null;
      const rows = await data.costRows(since);
      return rows ? rows.map((r) => ({ step: String(r.step), cost: Number(r.cost_usd ?? 0), at: r.created_at, env: r.env ?? "prod" })) : null;
    },
    /**
     * Размер базы (pg_database_size) и хранилища (сумма storage.objects.metadata.size) — функцией public.bot_limits().
     * Функцию создаёт миграция 20261207150000_bot_limits.sql (#906). Нет функции (миграция не применена) — { missing: true }.
     */
    async limits() {
      if (!data) return null;
      return data.limits();
    },
    /** #907: состояние pg_cron kick-stuck (функция cron_kick_status). undefined — функции нет или база не ответила. */
    async kickStatus() {
      if (!data) return undefined;
      return data.kickStatus();
    },
    async product(w, now) {
      if (!analytics) return null;
      const m = await analytics.metrics(w, now);
      const store = orders();
      if (!m || !store) return m;
      // Т3 (#985): при payments_v2 «оплачено» считаем по orders (demo_orders переносит payments-backfill).
      // S3d (#1000): в воронку — только живые деньги (orders.mode = live); демо и перенос demo_orders — отдельной строкой.
      const [from, to] = [w.from.toISOString(), w.to.toISOString()];
      const [live, demo, totals] = await Promise.all([
        store.paidBookFamilies(from, to, "live"),
        store.paidBookFamilies(from, to, "demo"),
        store.paidTotals(from, to),
      ]).catch(() => [null, null, null] as const);
      return live === null || demo === null || totals === null ? m : withOrderFunnel(m, live, { demoFamilies: demo, ...totals });
    },
    async payments(now) {
      const store = orders();
      if (!store) return null;
      const before = new Date(now.getTime() - ALERTS.paymentStuckMin * 60_000).toISOString();
      const rows = await store.staleOrders(["created", "pending"], before, 100).catch(() => null);
      if (!rows) return null;
      const oldest = rows.reduce<number | null>((a, r) => {
        const t = Date.parse(r.created_at);
        return Number.isFinite(t) && (a === null || t < a) ? t : a;
      }, null);
      return { count: rows.length, oldestMin: minutesSince(oldest === null ? null : new Date(oldest).toISOString(), now) };
    },
    async unitPrice(w) {
      const store = orders();
      if (!store) return null;
      // S3d (#1000): средняя цена — только живые деньги; пока их нет — константа «Стандарт»
      const lines = await store.paidBookLines(w.from.toISOString(), w.to.toISOString(), 5000, "live").catch(() => null);
      return lines ? averageBookPriceKzt(lines) : null;
    },
    async unitBooks(w, now) {
      if (!analytics) return null;
      return analytics.unitBooks(w, now);
    },
    async jobs(now) {
      if (!data) return null;
      return data.jobStats(now.getTime());
    },
    async refreshClosed() {
      if (!data) return null;
      return data.refreshClosed();
    },
    async moves(now) {
      return opts.moves ? opts.moves(now) : null;
    },
    async voiceDay() {
      if (!opts.voice) return null;
      const rows = await opts.voice().catch(() => null);
      return rows ? voiceDayFrom(rows) : null;
    },
  };
}
