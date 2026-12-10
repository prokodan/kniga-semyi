// Данные бота из базы (#212 → P1a). Принцип приватности №1: отсюда наружу уходят ТОЛЬКО числа и время.
// Ни одна функция не выбирает name / access_token / тексты историй / контакты — колонки перечислены явно (select("*") нет),
// и это проверяет тест-сторож (privacy.test.ts): фейковая база отдаёт ровно запрошенные колонки.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { fetchMetrics, fetchUnitBooks, type ProductMetrics, type UnitBook } from "@/lib/analytics/metrics";
import type { Window } from "@/lib/analytics/periods";
import { ALERTS } from "./config";
import type { DigestStats } from "./digest";
import { jobStats } from "@/lib/db/jobs";
import type { JobStats } from "@/lib/jobs/types";
import type { PaymentsStore } from "@/lib/payments/store";
import { averageBookPriceKzt, withOrderFunnel } from "./orders-metrics";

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

async function rpcStats(db: SupabaseClient, label: string): Promise<DigestStats | null> {
  const { data, error } = await db.rpc("bot_digest_stats");
  if (error) {
    console.error(`[bot] bot_digest_stats${label}`, error.code ?? "rpc");
    return null;
  }
  return (data as DigestStats | null) ?? null;
}

/** Очередь конвейера: зависшие истории, свежие failed, главы в очереди пересборки. null у части — не прочиталось. */
export type QueueStats = {
  stuck: { count: number; oldestMin: number | null } | null;
  failed: number | null;
  refresh: { count: number; oldestMin: number | null } | null;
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
  /** А2б: очередь фоновых заданий jobs (флаг jobs_v2) — только числа и виды заданий. null — нет таблицы / база не ответила. */
  jobs?(now: Date): Promise<JobStats | null>;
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

const PROCESSING = ["uploaded", "transcribing", "editing", "translating"];
const AI_FAILED = ["error", "timeout", "rate_limited"];

const minutesSince = (iso: string | null | undefined, now: Date) =>
  iso ? Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000)) : null;

/** PostgREST отдаёт не больше 1000 строк за раз — листаем страницами. */
async function paged<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { code?: string } | null }>, label: string): Promise<T[] | null> {
  const out: T[] = [];
  for (let p = 0; p < 100; p++) {
    const { data, error } = await page(p * 1000, p * 1000 + 999);
    if (error) {
      console.error(`[bot] ${label}`, error.code ?? "select");
      return null;
    }
    out.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return out;
}

/**
 * @param env — какое окружение считать в ai_usage для тревог ИИ: в Production — 'prod' (строки превью, которые оно шлёт
 * в прод, не поднимают тревогу прода); вне Production — все строки своей базы.
 */
export function createOps(db: SupabaseClient | null, staging: SupabaseClient | null = null, opts: { aiEnv?: string; payments?: () => PaymentsStore | null } = {}): Ops {
  /** Т3: хранилище заказов — только при включённом payments_v2 (решает index.ts; здесь нет server-only, тесты гоняют модуль без Next). */
  const orders = () => (db ? (opts.payments?.() ?? null) : null);
  return {
    async stats() {
      if (!db) return null;
      return rpcStats(db, "");
    },
    /** #263: undefined — база staging не настроена; null — не ответила (≤ 8 с). */
    async stagingStats() {
      if (!staging) return undefined;
      const timeout = new Promise<null>((r) => setTimeout(() => r(null), 8_000));
      return Promise.race([rpcStats(staging, " (staging)").catch(() => null), timeout]);
    },
    /**
     * Расход провайдера с момента `since` по ai_usage прода — вместе со строками, которые шлёт staging (env = 'staging'):
     * ключи Gemini и OpenAI у сервиса свои, весь расход на счёте — наш. null — база не ответила.
     */
    async spendSince(provider, since) {
      if (!db) return null;
      const rows = await paged<{ cost_usd: number | string | null }>(
        (from, to) => db.from("ai_usage").select("cost_usd").eq("provider", provider).gt("created_at", since).gt("cost_usd", 0).order("id", { ascending: true }).range(from, to),
        "spendSince",
      );
      return rows ? rows.reduce((acc, r) => acc + Number(r.cost_usd ?? 0), 0) : null;
    },
    async demoCount() {
      if (!db) return null;
      const { count, error } = await db.from("families").select("id", { count: "exact", head: true }).eq("is_demo", true);
      if (error) {
        console.error("[bot] demo count", error.code ?? "select");
        return null;
      }
      return count ?? 0;
    },
    async newFamilies(since) {
      if (!db) return null;
      const rows = await paged<{ source: string | null }>(
        (from, to) => db.from("families").select("source").gte("created_at", since).eq("is_demo", false).order("created_at", { ascending: true }).range(from, to),
        "new families",
      );
      if (!rows) return null;
      const by: Record<string, number> = {};
      for (const r of rows) {
        const k = String(r.source ?? "family");
        by[k] = (by[k] ?? 0) + 1;
      }
      return by;
    },
    async queue(now) {
      const out: QueueStats = { stuck: null, failed: null, refresh: null };
      if (!db) return out;
      const stuckBefore = new Date(now.getTime() - ALERTS.storyStuckMin * 60_000).toISOString();
      const failedSince = new Date(now.getTime() - ALERTS.storyFailedWindowMin * 60_000).toISOString();
      const refreshBefore = new Date(now.getTime() - ALERTS.refreshStuckMin * 60_000).toISOString();
      const [stuck, failed, refresh] = await Promise.all([
        db.from("stories").select("updated_at", { count: "exact" }).in("status", PROCESSING).lt("updated_at", stuckBefore).order("updated_at", { ascending: true }).limit(1),
        db.from("stories").select("id", { count: "exact", head: true }).eq("status", "failed").gte("updated_at", failedSince),
        db.from("chapter_refresh").select("first_marked_at", { count: "exact" }).lt("first_marked_at", refreshBefore).order("first_marked_at", { ascending: true }).limit(1),
      ]);
      if (!stuck.error) {
        const oldest = (stuck.data as { updated_at?: string }[] | null)?.[0]?.updated_at;
        out.stuck = { count: stuck.count ?? 0, oldestMin: minutesSince(oldest, now) };
      } else console.error("[bot] queue stuck", stuck.error.code ?? "select");
      if (!failed.error) out.failed = failed.count ?? 0;
      else console.error("[bot] queue failed", failed.error.code ?? "select");
      // chapter_refresh — чат T (миграция 20261205160000); нет таблицы — просто не показываем.
      if (!refresh.error) {
        const oldest = (refresh.data as { first_marked_at?: string }[] | null)?.[0]?.first_marked_at;
        out.refresh = { count: refresh.count ?? 0, oldestMin: minutesSince(oldest, now) };
      }
      return out;
    },
    async aiHour(now) {
      if (!db) return null;
      const since = new Date(now.getTime() - 3_600_000).toISOString();
      const rows = await paged<{ status: string; cost_usd: number | string | null }>((from, to) => {
        let q = db.from("ai_usage").select("status,cost_usd").gte("created_at", since);
        if (opts.aiEnv) q = q.eq("env", opts.aiEnv);
        return q.order("id", { ascending: true }).range(from, to);
      }, "ai hour");
      if (!rows) return null;
      const calls = rows.filter((r) => r.status !== "cache_hit");
      return {
        calls: calls.length,
        failed: calls.filter((r) => AI_FAILED.includes(r.status)).length,
        costUsd: rows.reduce((acc, r) => acc + Number(r.cost_usd ?? 0), 0),
      };
    },
    async costRows(since) {
      if (!db) return null;
      const rows = await paged<{ step: string; cost_usd: number | string | null; created_at: string; env?: string | null }>(
        (from, to) => db.from("ai_usage").select("step,cost_usd,created_at,env").gte("created_at", since).gt("cost_usd", 0).order("id", { ascending: true }).range(from, to),
        "costs",
      );
      return rows ? rows.map((r) => ({ step: String(r.step), cost: Number(r.cost_usd ?? 0), at: r.created_at, env: r.env ?? "prod" })) : null;
    },
    /**
     * Размер базы (pg_database_size) и хранилища (сумма storage.objects.metadata.size) — функцией public.bot_limits().
     * Функцию создаёт миграция 20261207150000_bot_limits.sql (#906). Нет функции (миграция не применена) — { missing: true }.
     */
    async product(w, now) {
      if (!db) return null;
      const m = await fetchMetrics(db, w, now);
      const store = orders();
      if (!m || !store) return m;
      // Т3 (#985): при payments_v2 «оплачено» считаем по orders (demo_orders переносит payments-backfill).
      const paid = await store.paidBookFamilies(w.from.toISOString(), w.to.toISOString()).catch(() => null);
      return paid === null ? m : withOrderFunnel(m, paid);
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
      const lines = await store.paidBookLines(w.from.toISOString(), w.to.toISOString(), 5000).catch(() => null);
      return lines ? averageBookPriceKzt(lines) : null;
    },
    async unitBooks(w, now) {
      if (!db) return null;
      return fetchUnitBooks(db, w, now);
    },
    async jobs(now) {
      if (!db) return null;
      return jobStats(db, now.getTime());
    },
    async limits() {
      if (!db) return null;
      const { data, error } = await db.rpc("bot_limits");
      if (error) {
        if (error.code === "PGRST202" || /could not find the function|does not exist/i.test(error.message ?? "")) return { missing: true };
        console.error("[bot] bot_limits", error.code ?? "rpc");
        return null;
      }
      const d = data as { db_bytes?: number | string; storage_bytes?: number | string } | null;
      if (!d) return null;
      return { dbBytes: Number(d.db_bytes ?? 0), storageBytes: Number(d.storage_bytes ?? 0) };
    },
  };
}
