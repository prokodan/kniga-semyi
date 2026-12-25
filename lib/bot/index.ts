import "server-only";
import { getDbOrNull } from "@/lib/db";
import { currentEnvFlags, flag, flagsOn } from "@/lib/flags";
import { getBotConfig } from "./config";
import { createGithub } from "./github";
import { createBot } from "./handler";
import { paymentsStore } from "@/lib/db/payments";
import type { RegionHealthRow } from "./alerts";
import { createOps, stagingDbFromEnv } from "./ops";
import { evaluatePulse, type KickStatus, type PulseResult } from "./pulse";
import { analyticsRepo } from "@/lib/db/analytics";
import { accessRowsSince } from "@/lib/db/access-log";
import { getVoiceStore } from "@/lib/voice/store";
import { botOpsData, botStore } from "@/lib/db/bot";
import { communityStore } from "@/lib/db/community";
import { MemoryBotStore, type BotStore } from "./store";
import { dataRegion } from "@/lib/hosting";
import { DEFAULT_DATA_REGION, regionHostsInfo, REGIONS } from "@/lib/regions";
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

/** #1719: сайты других регионов из REGION_HOSTS (kz1). Не заданы — пусто, запросов нет. */
export async function fetchRegionsHealth(src: Record<string, string | undefined> = process.env): Promise<RegionHealthRow[]> {
  const own = dataRegion(src);
  const others = [...regionHostsInfo(src, REGIONS).hosts].filter(([id]) => id !== own && id !== DEFAULT_DATA_REGION);
  return Promise.all(others.map(async ([region, origin]) => ({ region, health: await fetchHealth(origin, 5_000) })));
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
      fetchRegionsHealth: () => fetchRegionsHealth(),
      fetchUrlHealth: (url) => fetchHealth(url, 5_000),
      // В Production тревоги ИИ считают только строки прода (превью пишут свои строки в прод с env = 'staging').
      ops: createOps(getDbOrNull(), stagingDbFromEnv(), {
        data: botOpsData(getDbOrNull()),
        analytics: analyticsRepo(getDbOrNull()),
        aiEnv: cfg.vercelEnv === "production" ? "prod" : undefined,
        payments: () => (flag("payments_v2") ? paymentsStore() : null),
        // А6-2 (#1116): переезды семей — модуль грузится лениво (тянет базы регионов)
        moves: async (now) => (await import("@/lib/regions/move/server")).moveAlerts(now.getTime()),
        voice: () => getVoiceStore().eventStats(1), // Т11 (#1087): озвучки за сутки (voice_events) — строка в /status и тревога
      }),
      v2: () => flag("bot_v2"),
      // А5-2 (staff_v1, #1120): суточная сводка доступов к данным семей — только числа; флаг выключен — сводка как была
      accessRows: (since) => (flag("staff_v1") ? accessRowsSince(since) : Promise.resolve(null)),
      // Т16: воронка теста АКНЦ — числа по книгам центра (Kysely, область community); строка в сводке — пока включён test_banner
      akcc: { enabled: () => flag("test_banner"), funnel: async () => (await communityStore()?.orgFunnel("akcc", new Date())) ?? null },
      flags: () => ({ on: flagsOn(), source: currentEnvFlags().source, env: cfg.vercelEnv ?? "development" }),
    }),
  };
}

export { getBotConfig, safeEqual } from "./config";
export { notifySchema } from "./notify";

/**
 * #907: снимок для внешнего пульса (GET /api/cron/pulse): когда в последний раз сработал pg_cron kick-stuck и ушла ли
 * сводка 09:00. Не зависит от bot_v2. null — базы нет или она не ответила. Только числа и фиксированные тексты.
 * Т7б (#907): kickOptional — при jobs_v2 pg_cron может быть снят вместе с функцией cron_kick_status; её отсутствие тогда не «нет данных»
 * (пульс смотрит на тик очереди jobs): kick считается пустым, а «задания нет» на проде — не сбой.
 */
export async function pulseSnapshot(now = new Date(), opts: { kickOptional?: boolean } = {}): Promise<(PulseResult & { env: string }) | null> {
  const db = getDbOrNull();
  if (!db) return null;
  const cfg = getBotConfig();
  const store = getStore();
  const ops = createOps(db, undefined, { data: botOpsData(db), analytics: analyticsRepo(db) });
  const [kick, stats, last, prefs] = await Promise.all([
    ops.kickStatus!().then((k) => k as KickStatus | null | undefined),
    ops.stats().catch(() => null),
    store.getLastDigest().catch(() => null),
    cfg.chatId ? store.getPrefs(cfg.chatId).catch(() => null) : Promise.resolve(null),
  ]);
  if (kick === undefined && !opts.kickOptional) return null; // функции нет или база не ответила — это не «pg_cron мёртв», а нет данных
  const env = cfg.vercelEnv ?? "development";
  return {
    ...evaluatePulse({ now, isProd: env === "production" && kick !== undefined, kick: kick ?? null, digestCron: stats?.cron, lastDigestAt: last?.at ?? null, digestOn: prefs?.digest ?? true }),
    env,
  };
}
