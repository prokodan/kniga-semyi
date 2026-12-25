import "server-only";
// А3-8: OpsData (данные бота: расход ИИ, семьи, очередь конвейера, лимиты) на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот
// же, что у SupabaseOpsData — тест lib/db/bot/ops.test.ts (оба на одних данных в PGlite). Принцип приватности №1: наружу — только
// числа и время, колонки перечислены явно, имён / токенов / текстов семей нет. Отличия от supabase-js (§3): numeric (cost_usd) —
// строка → Number, суммы считает база (sum), а не листание страниц по 1000 строк; время — «…123Z». Функции bot_digest_stats /
// bot_limits / cron_kick_status — через помощник lib/db/sql/fn (вместо rpc); нет функции (42883) = «миграция не применена».
import type { DigestStats } from "@/lib/bot/digest";
import type { Limits } from "@/lib/bot/ops";
import type { JobStats } from "@/lib/jobs/types";
import { CLOSED_COUNTER_KEY } from "@/lib/book/assemble/refresh-core";
import { parseRefreshClosed, PROCESSING, type CostRaw, type OpsData, type QueueRaw, type RefreshClosed, type UsageRaw } from "@/lib/bot/ops-data";
import { BUDGET_WAIT, HOURLY_WAITS } from "@/lib/pipeline/wait-mark";
import { callJsonFunction } from "../sql/fn";
import type { DbOrTx } from "../sql/core";

const code = (e: unknown): string => (e as { code?: string } | null)?.code ?? "select";

export class SqlOpsData implements OpsData {
  constructor(private db: DbOrTx) {}

  async digestStats(): Promise<DigestStats | null> {
    try {
      return ((await callJsonFunction(this.db, "bot_digest_stats")) as DigestStats | null) ?? null;
    } catch (e) {
      console.error("[bot] bot_digest_stats", code(e) === "select" ? "rpc" : code(e));
      return null;
    }
  }

  async spendSince(provider: string, since: string) {
    try {
      const row = await this.db
        .selectFrom("ai_usage")
        .select((eb) => eb.fn.sum<string | null>("cost_usd").as("total"))
        .where("provider", "=", provider)
        .where("created_at", ">", since)
        .where("cost_usd", ">", "0")
        .executeTakeFirst();
      return Number(row?.total ?? 0);
    } catch (e) {
      console.error("[bot] spendSince", code(e));
      return null;
    }
  }

  async demoCount() {
    try {
      const row = await this.db
        .selectFrom("families")
        .select((eb) => eb.fn.countAll<number>().as("n"))
        .where("is_demo", "=", true)
        .executeTakeFirst();
      return Number(row?.n ?? 0);
    } catch (e) {
      console.error("[bot] demo count", code(e));
      return null;
    }
  }

  async newFamilies(since: string) {
    try {
      const rows = await this.db
        .selectFrom("families")
        .select(["source", (eb) => eb.fn.countAll<number>().as("n")])
        .where("created_at", ">=", since)
        .where("is_demo", "=", false)
        .groupBy("source")
        .execute();
      const by: Record<string, number> = {};
      for (const r of rows) {
        const k = String(r.source ?? "family");
        by[k] = (by[k] ?? 0) + Number(r.n);
      }
      return by;
    } catch (e) {
      console.error("[bot] new families", code(e));
      return null;
    }
  }

  async queue(stuckBefore: string, failedSince: string, refreshBefore: string): Promise<QueueRaw> {
    const out: QueueRaw = { stuck: null, failed: null, refresh: null, budget: null };
    const [stuck, failed, refresh, budget] = await Promise.allSettled([
      (async () =>
        this.db
          .selectFrom("stories")
          .select((eb) => [eb.fn.countAll<number>().as("n"), eb.fn.min("updated_at").as("oldest")])
          .where("status", "in", PROCESSING)
          .where("updated_at", "<", stuckBefore)
          .where((eb) => eb.or([eb("error", "is", null), eb("error", "not in", HOURLY_WAITS as string[])]))
          .executeTakeFirst())(),
      (async () =>
        this.db
          .selectFrom("stories")
          .select((eb) => eb.fn.countAll<number>().as("n"))
          .where("status", "=", "failed")
          .where("updated_at", ">=", failedSince)
          .executeTakeFirst())(),
      (async () =>
        this.db
          .selectFrom("chapter_refresh")
          .select((eb) => [eb.fn.countAll<number>().as("n"), eb.fn.min("first_marked_at").as("oldest")])
          .where("first_marked_at", "<", refreshBefore)
          .executeTakeFirst())(),
      (async () =>
        this.db
          .selectFrom("stories")
          .select((eb) => eb.fn.countAll<number>().as("n"))
          .where("status", "in", PROCESSING)
          .where("error", "=", BUDGET_WAIT)
          .executeTakeFirst())(),
    ]);
    if (stuck.status === "fulfilled")
      out.stuck = {
        count: Number(stuck.value?.n ?? 0),
        oldest: (stuck.value?.oldest as string | null) ?? null,
      };
    else console.error("[bot] queue stuck", code(stuck.reason));
    if (budget.status === "fulfilled") out.budget = Number(budget.value?.n ?? 0);
    else console.error("[bot] queue budget", code(budget.reason));
    if (failed.status === "fulfilled") out.failed = Number(failed.value?.n ?? 0);
    else console.error("[bot] queue failed", code(failed.reason));
    // chapter_refresh — чат T (миграция 20261205160000); нет таблицы — просто не показываем.
    if (refresh.status === "fulfilled")
      out.refresh = {
        count: Number(refresh.value?.n ?? 0),
        oldest: (refresh.value?.oldest as string | null) ?? null,
      };
    return out;
  }

  async aiUsageSince(since: string, env?: string): Promise<UsageRaw[] | null> {
    try {
      let q = this.db.selectFrom("ai_usage").select(["status", "cost_usd"]).where("created_at", ">=", since);
      if (env) q = q.where("env", "=", env);
      return await q.orderBy("id").execute();
    } catch (e) {
      console.error("[bot] ai hour", code(e));
      return null;
    }
  }

  async costRows(since: string): Promise<CostRaw[] | null> {
    try {
      return await this.db
        .selectFrom("ai_usage")
        .select(["step", "cost_usd", "created_at", "env"])
        .where("created_at", ">=", since)
        .where("cost_usd", ">", "0")
        .orderBy("id")
        .execute();
    } catch (e) {
      console.error("[bot] costs", code(e));
      return null;
    }
  }

  async limits(): Promise<Limits> {
    try {
      const d = (await callJsonFunction(this.db, "bot_limits")) as {
        db_bytes?: number | string;
        storage_bytes?: number | string;
      } | null;
      if (!d) return null;
      return {
        dbBytes: Number(d.db_bytes ?? 0),
        storageBytes: Number(d.storage_bytes ?? 0),
      };
    } catch (e) {
      // 42883 — функции нет (миграция 20261207150000_bot_limits.sql не применена): как PGRST202 у PostgREST
      if (code(e) === "42883") return { missing: true };
      console.error("[bot] bot_limits", code(e) === "select" ? "rpc" : code(e));
      return null;
    }
  }

  async kickStatus(): Promise<unknown> {
    try {
      return (await callJsonFunction(this.db, "cron_kick_status")) ?? null;
    } catch {
      return undefined; // функции нет или база не ответила — «нет данных»
    }
  }

  /**
   * А3-9: очередь jobs — те же числа, что у restJobStore.stats и SqlJobStore.stats (lib/jobs/sql-store.ts): счётчики по статусам,
   * самое старое готовое, упавшие и выполненные за сутки, последнее завершённое, упавшие по видам. null — таблицы нет / база не ответила.
   */
  async jobStats(now: number): Promise<JobStats | null> {
    try {
      const at = new Date(now).toISOString();
      const day = new Date(now - 24 * 3_600_000).toISOString();
      const s = await this.db
        .selectFrom("jobs")
        .select((eb) => [
          eb.fn.countAll<number>().filterWhere("status", "=", "queued").filterWhere("available_at", "<=", at).as("ready"),
          eb.fn.countAll<number>().filterWhere("status", "=", "queued").filterWhere("available_at", ">", at).as("delayed"),
          eb.fn.countAll<number>().filterWhere("status", "=", "running").as("running"),
          eb.fn.min("available_at").filterWhere("status", "=", "queued").filterWhere("available_at", "<=", at).as("oldest"),
          eb.fn.countAll<number>().filterWhere("status", "=", "done").filterWhere("finished_at", ">=", day).as("done_day"),
          eb.fn.max("finished_at").as("last_finished"),
        ])
        .executeTakeFirst();
      const dead = await this.db
        .selectFrom("jobs")
        .select(["kind", (eb) => eb.fn.countAll<number>().as("n")])
        .where("status", "=", "dead")
        .where("finished_at", ">=", day)
        .groupBy("kind")
        .execute();
      const oldest = s?.oldest ? Date.parse(s.oldest as string) : null;
      const last = s?.last_finished ? Date.parse(s.last_finished as string) : null;
      const deadKinds = Object.fromEntries(dead.map((r) => [r.kind, Number(r.n)]));
      return {
        ready: Number(s?.ready ?? 0),
        delayed: Number(s?.delayed ?? 0),
        running: Number(s?.running ?? 0),
        oldestReadyMin: oldest === null ? null : Math.floor((now - oldest) / 60_000),
        deadDay: Object.values(deadKinds).reduce((a, b) => a + b, 0),
        doneDay: Number(s?.done_day ?? 0),
        lastFinishedAt: last,
        deadKinds,
      };
    } catch {
      return null;
    }
  }

  /** #913: счётчик закрытий предохранителя очереди пересборки — одна строка app_settings (value jsonb приходит объектом). */
  async refreshClosed(): Promise<RefreshClosed | null> {
    try {
      const row = await this.db.selectFrom("app_settings").select("value").where("key", "=", CLOSED_COUNTER_KEY).executeTakeFirst();
      return parseRefreshClosed(row?.value);
    } catch (e) {
      console.error("[bot] refresh closed", code(e));
      return null;
    }
  }
}
