// А3-8: прежний доступ к данным бота (lib/bot/ops.ts) через supabase-js — перенесён без изменений в запросах, только
// разложен по методам OpsData (lib/bot/ops-data.ts). Принцип приватности №1: колонки перечислены явно, наружу — только числа
// и время (privacy.test.ts). Без server-only: createOps гоняют тесты без Next, а staging-клиент строится из окружения.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { DigestStats } from "@/lib/bot/digest";
import type { JobStats } from "@/lib/jobs/types";
import { jobStats } from "../jobs";
import { CLOSED_COUNTER_KEY } from "@/lib/book/assemble/refresh-core";
import { parseRefreshClosed, PROCESSING, type CostRaw, type OpsData, type QueueRaw, type RefreshClosed, type UsageRaw } from "@/lib/bot/ops-data";
import type { Limits } from "@/lib/bot/ops";
import { BUDGET_WAIT, HOURLY_WAITS } from "@/lib/pipeline/wait-mark";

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

export class SupabaseOpsData implements OpsData {
  /** label — подпись в логе сбоя bot_digest_stats (« (staging)» у базы превью). */
  constructor(
    private db: SupabaseClient,
    private label = "",
  ) {}

  async digestStats(): Promise<DigestStats | null> {
    const { data, error } = await this.db.rpc("bot_digest_stats");
    if (error) {
      console.error(`[bot] bot_digest_stats${this.label}`, error.code ?? "rpc");
      return null;
    }
    return (data as DigestStats | null) ?? null;
  }

  async spendSince(provider: string, since: string) {
    const db = this.db;
    const rows = await paged<{ cost_usd: number | string | null }>(
      (from, to) => db.from("ai_usage").select("cost_usd").eq("provider", provider).gt("created_at", since).gt("cost_usd", 0).order("id", { ascending: true }).range(from, to),
      "spendSince",
    );
    return rows ? rows.reduce((acc, r) => acc + Number(r.cost_usd ?? 0), 0) : null;
  }

  async demoCount() {
    const { count, error } = await this.db.from("families").select("id", { count: "exact", head: true }).eq("is_demo", true);
    if (error) {
      console.error("[bot] demo count", error.code ?? "select");
      return null;
    }
    return count ?? 0;
  }

  async newFamilies(since: string) {
    const db = this.db;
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
  }

  async queue(stuckBefore: string, failedSince: string, refreshBefore: string): Promise<QueueRaw> {
    const out: QueueRaw = { stuck: null, failed: null, refresh: null, budget: null };
    const db = this.db;
    const [stuck, failed, refresh, budget] = await Promise.all([
      db.from("stories").select("updated_at", { count: "exact" }).in("status", PROCESSING).lt("updated_at", stuckBefore).or(`error.is.null,error.not.in.(${HOURLY_WAITS.join(",")})`).order("updated_at", { ascending: true }).limit(1),
      db.from("stories").select("id", { count: "exact", head: true }).eq("status", "failed").gte("updated_at", failedSince),
      db.from("chapter_refresh").select("first_marked_at", { count: "exact" }).lt("first_marked_at", refreshBefore).order("first_marked_at", { ascending: true }).limit(1),
      db.from("stories").select("id", { count: "exact", head: true }).in("status", PROCESSING).eq("error", BUDGET_WAIT),
    ]);
    if (!budget.error) out.budget = budget.count ?? 0;
    else console.error("[bot] queue budget", budget.error.code ?? "select");
    if (!stuck.error) {
      const oldest = (stuck.data as { updated_at?: string }[] | null)?.[0]?.updated_at;
      out.stuck = { count: stuck.count ?? 0, oldest: oldest ?? null };
    } else console.error("[bot] queue stuck", stuck.error.code ?? "select");
    if (!failed.error) out.failed = failed.count ?? 0;
    else console.error("[bot] queue failed", failed.error.code ?? "select");
    // chapter_refresh — чат T (миграция 20261205160000); нет таблицы — просто не показываем.
    if (!refresh.error) {
      const oldest = (refresh.data as { first_marked_at?: string }[] | null)?.[0]?.first_marked_at;
      out.refresh = { count: refresh.count ?? 0, oldest: oldest ?? null };
    }
    return out;
  }

  async aiUsageSince(since: string, env?: string): Promise<UsageRaw[] | null> {
    const db = this.db;
    return paged<UsageRaw>((from, to) => {
      let q = db.from("ai_usage").select("status,cost_usd").gte("created_at", since);
      if (env) q = q.eq("env", env);
      return q.order("id", { ascending: true }).range(from, to);
    }, "ai hour");
  }

  async costRows(since: string): Promise<CostRaw[] | null> {
    const db = this.db;
    return paged<CostRaw>(
      (from, to) => db.from("ai_usage").select("step,cost_usd,created_at,env").gte("created_at", since).gt("cost_usd", 0).order("id", { ascending: true }).range(from, to),
      "costs",
    );
  }

  async limits(): Promise<Limits> {
    const { data, error } = await this.db.rpc("bot_limits");
    if (error) {
      if (error.code === "PGRST202" || /could not find the function|does not exist/i.test(error.message ?? "")) return { missing: true };
      console.error("[bot] bot_limits", error.code ?? "rpc");
      return null;
    }
    const d = data as { db_bytes?: number | string; storage_bytes?: number | string } | null;
    if (!d) return null;
    return { dbBytes: Number(d.db_bytes ?? 0), storageBytes: Number(d.storage_bytes ?? 0) };
  }

  async kickStatus(): Promise<unknown> {
    const r = await this.db.rpc("cron_kick_status");
    return r.error ? undefined : (r.data ?? null);
  }

  async jobStats(now: number): Promise<JobStats | null> {
    return jobStats(this.db, now); // А3-9: прежний запрос — lib/db/jobs.ts (restJobStore), без изменений
  }

  async refreshClosed(): Promise<RefreshClosed | null> {
    const { data, error } = await this.db.from("app_settings").select("value").eq("key", CLOSED_COUNTER_KEY).limit(1);
    if (error) {
      console.error("[bot] refresh closed", error.code ?? "select");
      return null;
    }
    return parseRefreshClosed((data as { value?: unknown }[] | null)?.[0]?.value);
  }
}
