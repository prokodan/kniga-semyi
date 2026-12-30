// Единая точка чтения окружения. Владелец — Z6.
// Серверные ключи читаются только здесь и только на сервере.

import { appEnv, siteUrl as hostingSiteUrl, type AppEnv } from "@/lib/hosting";

export type AiMode = "mock" | "auto" | "gemini" | "openai";

const AI_MODES: readonly AiMode[] = ["mock", "auto", "gemini", "openai"];

function read(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

/**
 * Режим ИИ:
 * - явно заданный AI_MODE (mock | auto | gemini | openai);
 * - иначе mock, если нет ни одного ключа ИИ, и auto, если ключи есть.
 */
export function getAiMode(): AiMode {
  const raw = read("AI_MODE")?.toLowerCase();
  if (raw && (AI_MODES as readonly string[]).includes(raw)) return raw as AiMode;
  return read("GEMINI_API_KEY") || read("OPENAI_API_KEY") ? "auto" : "mock";
}

export const env = {
  supabaseUrl: () => read("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: () => read("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  supabaseServiceRoleKey: () => read("SUPABASE_SERVICE_ROLE_KEY"),
  geminiApiKey: () => read("GEMINI_API_KEY"),
  openaiApiKey: () => read("OPENAI_API_KEY"),
  /**
   * #632: озвучка через Vertex AI (провайдер `vertex`, только шаг tts). Ключ — JSON сервисного аккаунта (или он же в
   * base64) с ролью Vertex AI User; проект Google Cloud; регион — по умолчанию global.
   */
  vertexCredentials: () => read("GOOGLE_VERTEX_CREDENTIALS"),
  vertexProject: () => read("GOOGLE_VERTEX_PROJECT"),
  vertexLocation: () => read("GOOGLE_VERTEX_LOCATION") ?? "global",
  /**
   * #94: качество картинок сказки (low | medium | high). По умолчанию low: ~10–20 с вместо ~40 с при лимите
   * шага 45 с — на сцене не уходим в таймаут и готовые акварели. После питча можно вернуть medium в Vercel Env.
   */
  openaiImageQuality: (): "low" | "medium" | "high" => {
    const v = read("OPENAI_IMAGE_QUALITY")?.toLowerCase();
    return v === "medium" || v === "high" ? v : "low";
  },
  adminPin: () => read("ADMIN_PIN"),
  kioskPin: () => read("KIOSK_PIN"),
  telegramBotToken: () => read("TELEGRAM_BOT_TOKEN"),
  telegramChatId: () => read("TELEGRAM_CHAT_ID"),
  /**
   * Публичный адрес ЭТОГО сайта для абсолютных ссылок (QR в книге, /listen, ссылки в /admin и киоске).
   * #211: на превью (preview) — адрес превью (VERCEL_BRANCH_URL, иначе VERCEL_URL), а не боевой
   * PROD_URL: иначе QR книги, собранной на превью, вёл бы на прод, где такой главы нет. На проде и локально — PROD_URL.
   */
  prodUrl: (): string | undefined => hostingSiteUrl(), // А2а: правило — в lib/hosting (APP_ORIGIN → превью Vercel → PROD_URL)
  /**
   * Р5а (docs/v3/ROD.md §10.8). rodLegalOk — письменный ответ юриста получен: без него в Production флаги rod_v1 и rod_discount
   * не работают (lib/flags/core). rodShow* — правила показа живых и детей родне, разбирает только lib/rod/rules.ts.
   */
  rodLegalOk: () => read("ROD_LEGAL_OK"),
  /** Ф3: вне Production — закрытый показ центров и Рода, «как в проде» (lib/show). В Production показ закрыт и без неё. */
  showClosed: () => read("SHOW_CLOSED") === "1",
  rodShowLiving: () => read("ROD_SHOW_LIVING"),
  rodShowChildren: () => read("ROD_SHOW_CHILDREN"),
  /** Пределы Рода (§8.4): целое больше нуля, иначе значение по умолчанию (lib/rod/limits.ts). */
  rodLimit: (name: "ROD_MAX_FAMILIES" | "ROD_MAX_BOOKS" | "ROD_VIEW_MAX_PEOPLE" | "ROD_TOTAL_MAX_PEOPLE") => read(name),
  /** Боевой адрес (PROD_URL) как есть — куда превью шлёт расход ИИ (#211). */
  productionUrl: () => read("PROD_URL")?.replace(/\/+$/, ""),
  /** #211: production | preview | development (APP_ENV, иначе VERCEL_ENV — lib/hosting; локально и в CI — development). */
  vercelEnv: getVercelEnv,
  /**
   * #211: общий секрет «превью → прод» для расхода ИИ (POST /api/ai/usage — отчёт; #218: бюджет у превью свой).
   * Нет секрета → отправка расхода выключена, прод работает как до #211.
   */
  aiUsageSecret: () => read("AI_USAGE_SECRET"),
  /** Короткий ref проекта Supabase (первые 6 символов поддомена) — для /api/health, не ключ. */
  supabaseRefShort: () => supabaseRef()?.slice(0, 6),
  /**
   * Секрет подписи QR-ссылок /listen (I3). Необязателен: по умолчанию выводится из service-ключа.
   * #67: задан → новые QR подписываются им, проверка принимает и его, и прежний (из service-ключа) — старые QR живы.
   */
  listenSecret: () => read("LISTEN_SECRET"),
  /** Ц7: реквизиты юрлица для счёта центру одной строкой. Пусто — счёт с крупной надписью «Демо-счёт, не для оплаты». */
  centerInvoiceLegal: () => read("CENTER_INVOICE_LEGAL"),
  /**
   * Т11: DSN Sentry (https://<ключ>@<хост>/<проект>) — включает адаптер lib/observability. Пусто = заглушка, ничего не уходит.
   * DSN не секрет в смысле доступа, но живёт только на сервере: браузер шлёт ошибки на свой сайт (/api/observability/client).
   */
  sentryDsn: () => read("SENTRY_DSN"),
  /** #171: секрет таймера Supabase pg_cron → /api/cron/kick (заголовок Authorization: Bearer …). Пусто = ручка закрыта. */
  cronSecret: () => read("CRON_SECRET"),
  /**
   * А1б: «перец» хэша ссылок семей (HMAC-SHA256, lib/db/token-core.ts), ≥ 32 знаков. Нет — вход по ссылкам по-старому
   * (families.access_token), /api/health предупреждает. Потеря значения после переноса = все ссылки семей перестают работать.
   */
  tokenPepper: () => read("TOKEN_PEPPER"),
  /** Приглашение команды для финала: `/start?invite=<секрет>` → форма v2 и флаги v2 новой семье. Пусто = приглашений нет. */
  teamInviteSecret: () => read("TEAM_INVITE_SECRET"),
  aiMode: getAiMode,
};

export type VercelEnv = AppEnv;

/** Имя историческое; читает порт Hosting (А2а): APP_ENV, иначе VERCEL_ENV. */
export function getVercelEnv(): VercelEnv {
  return appEnv();
}

/** Ref проекта Supabase — поддомен https://<ref>.supabase.co (для локального Supabase — «local»). */
export function supabaseRef(): string | undefined {
  const url = read("NEXT_PUBLIC_SUPABASE_URL");
  if (!url) return undefined;
  try {
    const host = new URL(url).hostname;
    const m = /^([a-z0-9]+)\.supabase\.(co|in)$/i.exec(host);
    return m?.[1] ? m[1].toLowerCase() : "local";
  } catch {
    return undefined;
  }
}

/** Окружение для ai_usage.env: превью пишет «staging», всё остальное — «prod». */
export function usageEnv(): "prod" | "staging" {
  return getVercelEnv() === "preview" ? "staging" : "prod";
}

/**
 * #211: превью отправляет расход ИИ в прод, только если это превью и заданы AI_USAGE_SECRET и PROD_URL.
 * На проде и локально — всегда false (прод сам себе источник правды).
 */
export function isAiUsageSinkEnabled(): boolean {
  return getVercelEnv() === "preview" && Boolean(read("AI_USAGE_SECRET") && read("PROD_URL"));
}

export function isSupabaseConfigured(): boolean {
  return Boolean(env.supabaseUrl() && env.supabaseServiceRoleKey());
}

/**
 * С2 (kz1): стек без Supabase — обычный Postgres (`DATABASE_URL`) и файлы в S3 (`STORAGE_DRIVER=s3`). Нужны оба: один
 * DATABASE_URL бывает и локально без базы файлов — там всё как раньше (память процесса).
 */
export function isPlainPostgres(): boolean {
  return !isSupabaseConfigured() && Boolean(read("DATABASE_URL")) && read("STORAGE_DRIVER")?.toLowerCase() === "s3";
}

/** База есть: Supabase (eu) или обычный Postgres (С2). */
export function isDatabaseConfigured(): boolean {
  return isSupabaseConfigured() || isPlainPostgres();
}
