import { centerPin } from "@/app/api/center/_lib/pin";
import { aiConfigFingerprint, routesMatch } from "@/lib/ai/config-fingerprint";
import { vertexProvider } from "@/lib/ai/providers/vertex";
import { getDbOrNull } from "@/lib/db";
import { aiConfigRowsFor } from "@/lib/db/ai/config-rows";
import { cronKickStatus } from "@/lib/db/cron-status";
import { pingDb } from "@/lib/db/ping";
import { plainRegion } from "@/lib/db/plain";
import { sqlHealth, type SqlHealth } from "@/lib/db/sql/health";
import { tokenHealth, type TokenHealth } from "@/lib/db/tokens";
import { env, getAiMode, isAiUsageSinkEnabled } from "@/lib/env";
import { FLAGS, flagsOn } from "@/lib/flags";
import { launchReadiness } from "@/lib/launch";
import { mailDriver, mailMode } from "@/lib/mail";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import * as hosting from "@/lib/hosting";
import { indexCopyHealth, indexRetryStats } from "@/lib/db/region-index";
import { regionsHealth } from "@/lib/regions/server";
import { filesEncState } from "@/lib/db/storage";
import { backupAgeCached } from "@/lib/db/storage/backups";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { minutesSinceTick } from "@/lib/jobs/last-tick";
import { keystoreIsolation, type KeystoreIsolation } from "@/lib/db/keys/isolation";

import { isStageMode } from "@/lib/stage";
import { jsonResponse } from "@/lib/http/json";

/**
 * А4-1: on — новые файлы шифруются; read_only — ключи заданы, флаг выключен (шифртекст читается); off — не настроено.
 * А4-3 (#1044): keystore — изолирован ли он полностью (ADR 0002 §2.1: роль со входом, KEYSTORE_DATABASE_URL, роль приложения
 * без доступа): `isolated: yes | no` и какие шаги сделаны (null — не удалось проверить). Без адресов и имён ролей; кэш 60 с.
 */
async function filesEncHealth(fresh: boolean) {
  const st = filesEncState();
  let keystore: KeystoreIsolation | { error: string } | null = null;
  if (st.configured) {
    try {
      keystore = await keystoreIsolation(process.env, { fresh });
    } catch {
      keystore = { error: "check_failed" };
    }
  }
  return { mode: st.configured ? (st.flag ? "on" : "read_only") : "off", flag: st.flag, missing: st.missing, keystore };
}

export const dynamic = "force-dynamic";

// Проверка живости для smoke и Vercel. 200 + status "ok", если приложение живо и база
// отвечает (или ещё не настроена — тогда db: "not_configured"). 503 + "degraded", если база упала.
export async function GET(req: Request) {
  const started = Date.now();
  const db = getDbOrNull();
  let dbStatus: "ok" | "not_configured" | "error" = "not_configured";
  let dbError: string | undefined;

  if (db) {
    // Проверка самого supabase-js (PostgREST и права) — lib/db/ping.ts: обычный select, не head.
    try {
      const error = await pingDb(db);
      dbStatus = error ? "error" : "ok";
      if (error) dbError = formatDbError(error.code, error.message);
    } catch (e) {
      dbStatus = "error";
      dbError = formatDbError("fetch_failed", e instanceof Error ? e.message : String(e));
    }
  }

  // #171: таймер подстраховки (Supabase pg_cron → /api/cron/kick) — есть ли задание, секреты в Vault, последний ответ
  // А1г: ответ кэшируется на 60 с (lib/db/cron-status.ts); ?deep=1 — «глубокая» проверка без кэша
  // С2: база без Supabase — pg_cron-подстраховки нет, фон ведёт внешний тик (docs/JOBS.md §4)
  let cronKick: unknown = null;
  if (db && dbStatus === "ok" && !plainRegion(db)) {
    cronKick = await cronKickStatus(db, { fresh: new URL(req.url).searchParams.get("deep") === "1" });
  }

  // #222: отпечаток настроек ИИ (маршруты + провайдеры без бюджетов); превью сравнивает его с продом
  let aiRoutesHash: string | null = null;
  if (db && dbStatus === "ok") {
    // А3-9: строки читает lib/db/ai (область ai: supabase-js или Kysely); сбой — null, отпечатка нет
    const rows = await aiConfigRowsFor(db);
    if (rows) aiRoutesHash = aiConfigFingerprint(rows.routes, rows.providers);
  }

  // А1б: ссылки семей — по хэшу (TOKEN_PEPPER) или по-старому; warning — что задать (без значений)
  let tokens: TokenHealth | { error: string } | null = null;
  try {
    tokens = await tokenHealth(dbStatus === "ok" ? db : null);
  } catch {
    tokens = { error: "fetch_failed" };
  }

  // #962: путь слоя данных у областей (supabase | sql), режим пулера, ping `select 1` при ?deep=1 — без адреса базы
  let sqlState: SqlHealth | { error: string };
  try {
    sqlState = await sqlHealth({ deep: new URL(req.url).searchParams.get("deep") === "1" });
  } catch {
    sqlState = { error: "fetch_failed" };
  }

  // Т12 (#1128): сколько записей глобального индекса не дослано (задание region_index.write) — только числа; тревога бота — lib/bot/alerts.ts
  const indexRetry = db && dbStatus === "ok" ? await indexRetryStats() : null;

  // С2 (#1093): возраст копии индекса в базе региона; у eu копии нет — поля нет
  const indexCopy = dbStatus === "ok" ? await indexCopyHealth().catch(() => null) : null;

  // #1719: база без Supabase (kz1) — часы с последней копии (по самому файлу) и минуты с последнего тика; тревога — lib/bot/alerts.ts
  const upkeep = plainRegion(db) ? await regionUpkeep(new URL(req.url).searchParams.get("deep") === "1") : null;

  const ok = dbStatus !== "error";
  // #211: окружение и куда смотрит база — чтобы с телефона отличить прод от превью (staging).
  const vercelEnv = env.vercelEnv();
  const sink = vercelEnv === "preview" ? isAiUsageSinkEnabled() : Boolean(env.aiUsageSecret());
  // #222: на превью — совпадают ли маршруты ИИ с продом (null — прод не ответил / нет PROD_URL / нет базы)
  const matchProd = vercelEnv === "preview" && !req.headers.get(PROBE_HEADER) ? routesMatch(aiRoutesHash, await prodRoutesHash()) : undefined;
  return jsonResponse(
    {
      status: ok ? "ok" : "degraded",
      db: dbStatus,
      // С2: чем открывается база — supabase | postgres (обычный Postgres и S3, без Supabase)
      ...(plainRegion(db) ? { db_kind: "postgres" } : {}),
      ...(dbError ? { db_error: dbError } : {}),
      // production | preview | development (локально и в CI)
      env: vercelEnv,
      // Первые 6 символов ref проекта Supabase (не ключ): прод и staging различаются с одного взгляда
      supabase_ref: env.supabaseRefShort() ?? null,
      // Общий расход ИИ: превью — шлёт строки в прод, прод — принимает (задан AI_USAGE_SECRET); off — выключено
      ai_usage_sink: sink ? "ok" : "off",
      ai_mode: getAiMode(),
      // #222: отпечаток ai_routes + ai_providers (без бюджетов) — 12 hex, не секрет
      ai_routes_hash: aiRoutesHash,
      // #222: только на превью — false = настройки ИИ разошлись с продом (Actions → seed-fixture target=staging)
      ...(matchProd !== undefined ? { ai_routes_match_prod: matchProd } : {}),
      // Для утреннего чек-листа 27.11 и smoke: только «задано / нет», без значений.
      stage_mode: isStageMode(),
      // #223: флаги, включённые окружением (FLAGS_ON / по умолчанию) — только имена; выкатка по семьям сюда не входит
      flags_on: flagsOn(),
      config: {
        admin_pin: Boolean(env.adminPin()),
        kiosk_pin: Boolean(env.kioskPin()),
        openai_key: Boolean(env.openaiApiKey()),
        vertex_key: vertexProvider.isConfigured(), // #632: ключ и проект Vertex заданы и ключ разобрался (озвучка)
        listen_secret: Boolean(env.listenSecret()),
        cron_secret: Boolean(env.cronSecret()),
        token_pepper: Boolean(env.tokenPepper()), // А1б: подробности — поле tokens
        team_invite_secret: Boolean(env.teamInviteSecret()), // приглашение команды /start?invite= (01.12)
        center_pin: Boolean(centerPin()), // #930, А1е: PIN кабинета центра — отдельно от ADMIN_PIN
        bot_pseudo_salt: Boolean(pseudoSalt()), // #930: соль псевдонимов семей в /admin и тревогах бота
      },
      cron_kick: cronKick,
      tokens,
      // S1б / Т3 (#976): режим писем — log | dev; в Production всегда log. S1в (#977): driver — console | smtp (smtp, только если
      // заданы SMTP_URL и MAIL_FROM). Ни адресов, ни кодов, ни ключей, ни значений переменных.
      mail: { mode: mailMode(), driver: mailDriver() },
      sql: sqlState,
      commit: hosting.commit(),
      region: hosting.region(),
      // А2г: регион данных этой выкладки и реестр (id, статус, окружение задано / нет) — без имён и значений переменных
      regions: { ...regionsHealth(), index_retry: indexRetry, ...(indexCopy ? { index_copy: indexCopy } : {}), ...(upkeep ? { upkeep } : {}) },
      // А4-1: шифрование файлов семьи — флаг, настроено ли, имена недостающих переменных (без значений)
      files_enc: await filesEncHealth(new URL(req.url).searchParams.get("deep") === "1"),
      // Л1 (docs/LAUNCH.md): готовность к запуску на домене — каждому флагу из FLAGS_ON (кроме языков v2+, они у всех)
      // какие переменные и флаги нужны и заданы ли; только имена и булевы. ready + summary «готов к запуску: да / нет, не хватает: …»
      launch: launchReadiness({
        env: process.env,
        flagsOn: flagsOn().filter((n) => !FLAGS[n].v2plus),
        mailDriver: mailDriver(),
      }),
      latency_ms: Date.now() - started,
    },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}

async function regionUpkeep(fresh: boolean) {
  const store = objectStoreOrNull();
  const b = store ? await backupAgeCached(store, { fresh }) : { state: "error" as const, hours: null };
  return { backup: b.state, backup_h: b.hours, tick_min: minutesSinceTick() };
}

// #222: отпечаток настроек ИИ прода — из его /api/health (публичный, без секрета). Кэш 60 с на инстанс.
const PROBE_HEADER = "x-health-probe";
let prodHashCache: { value: string | null; at: number } | null = null;
async function prodRoutesHash(): Promise<string | null> {
  const prodUrl = env.productionUrl();
  if (!prodUrl) return null;
  if (prodHashCache && Date.now() - prodHashCache.at < 60_000) return prodHashCache.value;
  let value: string | null = null;
  try {
    const res = await fetch(`${prodUrl}/api/health`, {
      headers: { [PROBE_HEADER]: "1" },
      cache: "no-store",
      signal: AbortSignal.timeout(2_500),
    });
    const body = (await res.json()) as { ai_routes_hash?: unknown; env?: unknown };
    // Защита от петли: PROD_URL указывает не на прод (например, на само превью) — не сравниваем.
    if (body.env === "production" && typeof body.ai_routes_hash === "string") value = body.ai_routes_hash;
  } catch {
    value = null;
  }
  prodHashCache = { value, at: Date.now() };
  return value;
}

// Только код и текст ошибки Postgres/PostgREST — без details/hint, URL и заголовков,
// чтобы в публичный ответ не попали секреты. Длину ограничиваем.
function formatDbError(code: string | undefined, message: string | undefined): string {
  const text = `${code || "unknown"}: ${message || "без текста"}`.replace(/\s+/g, " ").trim();
  return text.length > 300 ? `${text.slice(0, 300)}…` : text;
}
