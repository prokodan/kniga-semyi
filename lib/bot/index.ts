import "server-only";
import { getDbOrNull } from "@/lib/db";
import { currentEnvFlags, flag, flagsOn } from "@/lib/flags";
import { getBotConfig } from "./config";
import { createGithub } from "./github";
import { createBot } from "./handler";
import { createOps, stagingDbFromEnv } from "./ops";
import { MemoryBotStore, SupabaseBotStore, type BotStore } from "./store";
import { createTelegram } from "./telegram";
import type { HealthResult } from "./texts";

// Сборка бота для серверных ручек app/api/telegram/* и app/api/cron/{digest,alerts}.
let memory: MemoryBotStore | null = null;

function getStore(): BotStore {
  const db = getDbOrNull();
  if (db) return new SupabaseBotStore(db);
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
      ops: createOps(getDbOrNull(), stagingDbFromEnv(), { aiEnv: cfg.vercelEnv === "production" ? "prod" : undefined }),
      v2: () => flag("bot_v2"),
      flags: () => ({ on: flagsOn(), source: currentEnvFlags().source, env: cfg.vercelEnv ?? "development" }),
    }),
  };
}

export { getBotConfig, safeEqual } from "./config";
export { notifySchema } from "./notify";
