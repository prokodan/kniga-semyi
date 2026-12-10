import "server-only";
import { getDbOrNull } from "@/lib/db";
import { currentEnvFlags, flag, flagsOn } from "@/lib/flags";
import { getBotConfig } from "./config";
import { createGithub } from "./github";
import { createBot } from "./handler";
import { paymentsStore } from "@/lib/db/payments";
import { createOps, stagingDbFromEnv } from "./ops";
import { evaluatePulse, type PulseResult } from "./pulse";
import { jobsOn } from "@/lib/jobs/client";
import { analyticsRepo } from "@/lib/db/analytics";
import { botOpsData, botStore } from "@/lib/db/bot";
import { MemoryBotStore, type BotStore } from "./store";
import { createTelegram } from "./telegram";
import type { HealthResult } from "./texts";

// Сборка бота для серверных ручек app/api/telegram/* и app/api/cron/{digest,alerts}.
let memory: MemoryBotStore | null = null;

function getStore(): BotStore {
  // А3в: Kysely (флаг repo_sql + DATABASE_URL) или supabase-js — выбирает lib/db/bot
  const store = botStore();
  if (store) return store;
  memory ??= new MemoryBotStore(); // локально без Supabase: живёт до перезапуска
  return memory;
}

export async function fetchHealth(baseUrl: string | undefined, timeoutMs = 10_000): Promise<HealthResult | null> {
  if (!baseUrl) return null;
  try {
    const res = await fetch(`${baseUrl}/api/health`, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
    let json: Record<string, unknown> | null = null;
    try {
      json = (await res.json()) as Record<string, unknown>;
    } catch {}
    return { ok: res.ok && json?.status === "ok", http: res.status, json };
  } catch (e) {
    return { ok: false, http: null, json: null, error: e instanceof Error ? e.name : "ошибка сети" };
  }
}

export function getBot() {
  const cfg = getBotConfig();
  if (!cfg.telegramToken) return null;
  return {
    cfg,
    bot: createBot({
      cfg,
      tg: createTelegram(cfg.telegramToken),
      gh: createGithub({ repo: cfg.repo, token: cfg.githubToken }),
      store: getStore(),
      fetchHealth: () => fetchHealth(cfg.prodUrl),
      fetchUrlHealth: (url) => fetchHealth(url, 5_000),
      // В Production тревоги ИИ считают только строки прода (превью пишут свои строки в прод с env = 'staging').
      ops: createOps(getDbOrNull(), stagingDbFromEnv(), {
        data: botOpsData(getDbOrNull()),
        analytics: analyticsRepo(getDbOrNull()),
        aiEnv: cfg.vercelEnv === "production" ? "prod" : undefined,
        payments: () => (flag("payments_v2") ? paymentsStore() : null),
      }),
      v2: () => flag("bot_v2"),
      digestViaJobs: jobsOn,
      flags: () => ({ on: flagsOn(), source: currentEnvFlags().source, env: cfg.vercelEnv ?? "development" }),
    }),
  };
}

export { getBotConfig, safeEqual } from "./config";
export { notifySchema } from "./notify";

/**
 * #907, #966: снимок для внешнего пульса (GET /api/cron/pulse): когда в последний раз что-то выполнилось в очереди jobs (тик
 * /api/cron/tick) и ушла ли сводка 09:00. Не зависит от bot_v2. null — базы нет. Только числа и фиксированные тексты.
 */
export async function pulseSnapshot(now = new Date()): Promise<(PulseResult & { env: string; jobs_ready: number | null; jobs_dead_day: number | null }) | null> {
  const db = getDbOrNull();
  if (!db) return null;
  const cfg = getBotConfig();
  const store = getStore();
  const data = botOpsData(db);
  const ops = createOps(db, undefined, { data, analytics: analyticsRepo(db) });
  const [jobs, stats, last, prefs] = await Promise.all([
    data ? data.jobStats(now.getTime()).catch(() => null) : Promise.resolve(null),
    ops.stats().catch(() => null),
    store.getLastDigest().catch(() => null),
    cfg.chatId ? store.getPrefs(cfg.chatId).catch(() => null) : Promise.resolve(null),
  ]);
  const env = cfg.vercelEnv ?? "development";
  const viaJobs = jobsOn();
  return {
    ...evaluatePulse({
      now,
      tickRequired: viaJobs,
      tick: jobs ? { lastFinishedAt: jobs.lastFinishedAt } : null,
      // bot.digest — задание реестра (jobs_v2); без флага сводку шлёт прежнее pg_cron bot-digest — его состояние даёт bot_digest_stats
      digestScheduled: viaJobs || Boolean(stats?.cron?.scheduled),
      lastDigestAt: last?.at ?? null,
      digestOn: prefs?.digest ?? true,
    }),
    env,
    jobs_ready: jobs?.ready ?? null,
    jobs_dead_day: jobs?.deadDay ?? null,
  };
}
