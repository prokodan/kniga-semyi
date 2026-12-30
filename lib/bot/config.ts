// Настройки бота-пульта (I16 → P1a «пульт сервиса»). Читаются из окружения только на сервере.
// lib/env.ts — общий файл Z6; переменные бота держим здесь, чтобы не трогать контракт.
import { appEnvRaw } from "@/lib/hosting";

export type BotConfig = {
  telegramToken?: string;
  /** Группа команды «Книга семьи dev». Строкой: id групп отрицательные и длинные. */
  chatId?: string;
  webhookSecret?: string;
  notifySecret?: string;
  /** Без токена бот работает «только чтение» (публичный репозиторий). */
  githubToken?: string;
  repo: string;
  prodUrl?: string;
  supabaseUrl?: string;
  /** Проект Vercel (https://vercel.com/<команда>/<проект>) — из него же ссылка на Environment Variables. */
  vercelUrl: string;
  /** Supabase staging (#211), если задан — ссылка в «Сервисах». */
  stagingSupabaseUrl?: string;
  /** Адрес staging / превью вручную (#211); иначе — последнее превью из GitHub Deployments. */
  stagingUrl?: string;
  /** P1a: соль псевдонимов семей (BOT_PSEUDO_SALT). Нет соли — бот не показывает никаких id семей. */
  pseudoSalt?: string;
  /** P1a: лимиты тарифа Supabase для тревоги «база / хранилище», байты (BOT_DB_LIMIT_MB, BOT_STORAGE_LIMIT_MB). */
  limits: { dbBytes: number; storageBytes: number };
  /** Окружение Vercel: вне production тревоги помечаются «🧪 staging». */
  vercelEnv?: string;
  /** P1b: порог тревоги /unit — доля цены книги, выше которой p90 расхода ИИ на книгу (BOT_UNIT_ALERT_PCT, проценты). */
  unitAlertShare?: number;
  /** P1e: раннер офлайн дольше N минут (RUNNER_OFFLINE_MIN, по умолчанию 20) → переключить проверки в облако. */
  runnerOfflineMin: number;
  /** P1e: ссылка на ВМ в консоли Oracle (ORACLE_INSTANCE_URL); нет — общая страница Compute. */
  oracleUrl: string;
};

// ---------- P1a: константы сервиса ----------

/** Порог k-анонимности: группа меньше K_MIN показывается как «<3», без списка. */
export const K_MIN = 3;

/** Курс для /costs и сводки: $1 = 480 ₸ (решение 07.12; поменять — здесь). */
export const KZT_PER_USD = 480;

/** P1b: цена книги «Стандарт» (цифровая, уровень 2), ₸ — для доли себестоимости в /unit. Сторож — тест против lib/payments. */
export const BOOK_PRICE_KZT = 14_900;

/** P1b: тревога /unit по умолчанию — p90 расхода ИИ на записанную книгу выше 5 % цены. */
export const UNIT_ALERT_SHARE_DEFAULT = 0.05;

/** Тариф Supabase Free по умолчанию: база 500 МБ, хранилище 1 ГБ. Pro — задать BOT_DB_LIMIT_MB / BOT_STORAGE_LIMIT_MB. */
export const DEFAULT_DB_LIMIT_MB = 500;
export const DEFAULT_STORAGE_LIMIT_MB = 1024;

/** Пороги тревог (bot_v2). Все — «разумные по умолчанию», меняются здесь одним PR. */
export const ALERTS = {
  /** Истории в обработке (uploaded…translating) дольше N минут — «зависли». */
  storyStuckMin: 15,
  /** Платёж (orders created/pending) без ответа провайдера дольше N минут — после того, как его уже пробовала добить сверка (#984). */
  paymentStuckMin: 60,
  /** Истории, ушедшие в failed за последние N минут. Любая такая — тревога. */
  storyFailedWindowMin: 60,
  /** Главы в очереди пересборки (chapter_refresh) дольше N минут с первой отметки. */
  refreshStuckMin: 20,
  /** Т7б (#1033): предохранитель пересборки глав закрыл столько отметок за последние сутки (рост счётчика) — тревога. */
  refreshClosedGrowthDay: 1,
  /** Т7б (#1048): виды заданий jobs, у которых dead за сутки — тревога (каждое — отдельный ключ). Остальные виды видны в /status. */
  deadKinds: {
    "book.pdf": { label: "PDF книги", meaning: "человеку показано «не получилось»" },
    "family.export": { label: "архив семьи", meaning: "человеку показано «не получилось»" },
    "payments.reconcile": { label: "сверка оплат", meaning: "оплаченное могло не выдаться, смотреть логи «[payments] сверка»" }, // #1896
  } as Record<string, { label: string; meaning: string }>,
  /** Т12 (#1128): запись глобального индекса из региона не дослана дольше N минут (задание region_index.write в очереди) — тревога. */
  indexRetryMin: 60,
  /** #1719: копия базы региона kz1 старше N часов (снимается раз в сутки) — тревога. */
  regionBackupHours: 26,
  /** #1719: в контейнере региона нет тика фона дольше N минут (ждём раз в минуту). */
  regionTickMin: 15,
  /** Доля неудачных вызовов ИИ (error / timeout / rate_limited) за час. */
  aiErrorShare: 0.3,
  /** …при не меньше стольких вызовах за час (иначе одна ошибка = 100 %). */
  aiErrorMinCalls: 10,
  /** Расход ИИ за последний час, $. */
  aiSpendHourUsd: 1,
  /** Т11 (#1087): доля озвучек голосом браузера (voice_events, outcome = browser) за сутки; строго выше — тревога. Цель замера #572 — ≥ 95 % синтезом. */
  voiceBrowserShare: 0.05,
  /** …при не меньше стольких озвучках за сутки (иначе «1 из 4» = 25 %). */
  voiceBrowserMinEvents: 10,
  /** Лимиты базы и хранилища: тревога и повтор. */
  limitWarn: 0.8,
  limitCrit: 0.9,
  /** Сводка 09:00 должна уйти к 09:15 Алматы. */
  digestDeadlineMin: 9 * 60 + 15,
  /** Повтор активной тревоги не чаще, чем раз в N часов. */
  repeatHours: 6,
} as const;

/** P1e: сторож своего раннера. Переменная репозитория → метка раннера, на которую её ставит Данил (docs/RUNNER.md). */
export const RUNNER = {
  watched: [
    { variable: "HEAVY_RUNNER", label: "kniga-heavy" },
    { variable: "LIGHT_RUNNER", label: "kniga-light" },
  ],
  /** Куда переключаем — облако. */
  cloud: "ubuntu-latest",
  /** Job в очереди «Waiting for a runner» дольше N минут — отменить и перезапустить в облаке. */
  queueMin: 20,
  /** Повтор тревоги, пока раннер офлайн, — не чаще раза в N часов. */
  repeatHours: 2,
  /** Отменённый прогон, который так и не остановился за N минут, больше не ждём. */
  rerunGiveUpMin: 60,
  /** За один заход отменяем не больше N прогонов. */
  maxCancelPerTick: 10,
  oracleDefaultUrl: "https://cloud.oracle.com/compute/instances",
} as const;

function read(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
}

function mb(name: string, fallback: number): number {
  const n = Number(read(name));
  return (Number.isFinite(n) && n > 0 ? n : fallback) * 1024 * 1024;
}

function pct(name: string, fallback: number): number {
  const n = Number(read(name)?.replace(",", "."));
  return Number.isFinite(n) && n > 0 && n < 100 ? n / 100 : fallback;
}

export function getBotConfig(): BotConfig {
  return {
    telegramToken: read("TELEGRAM_BOT_TOKEN"),
    chatId: read("TELEGRAM_CHAT_ID"),
    webhookSecret: read("TELEGRAM_WEBHOOK_SECRET"),
    notifySecret: read("BOT_NOTIFY_SECRET"),
    githubToken: read("GITHUB_TOKEN"),
    repo: read("GITHUB_REPO") ?? "prokodan/kniga-semyi",
    prodUrl: read("PROD_URL")?.replace(/\/+$/, ""),
    supabaseUrl: read("NEXT_PUBLIC_SUPABASE_URL"),
    vercelUrl: (read("BOT_VERCEL_URL") ?? "https://vercel.com/dashboard").replace(/\/+$/, ""),
    stagingSupabaseUrl: read("BOT_STAGING_SUPABASE_URL") ?? read("STAGING_SUPABASE_URL"),
    stagingUrl: read("BOT_STAGING_URL")?.replace(/\/+$/, ""),
    pseudoSalt: read("BOT_PSEUDO_SALT"),
    limits: { dbBytes: mb("BOT_DB_LIMIT_MB", DEFAULT_DB_LIMIT_MB), storageBytes: mb("BOT_STORAGE_LIMIT_MB", DEFAULT_STORAGE_LIMIT_MB) },
    vercelEnv: appEnvRaw(), // А2а: APP_ENV, иначе VERCEL_ENV
    unitAlertShare: pct("BOT_UNIT_ALERT_PCT", UNIT_ALERT_SHARE_DEFAULT),
    runnerOfflineMin: (() => {
      const n = Number(read("RUNNER_OFFLINE_MIN"));
      return Number.isFinite(n) && n > 0 ? n : 20;
    })(),
    oracleUrl: read("ORACLE_INSTANCE_URL") ?? RUNNER.oracleDefaultUrl,
  };
}

/** Сравнение секретов без утечки по времени. */
export function safeEqual(a: string | null | undefined, b: string | undefined): boolean {
  if (!a || !b) return false;
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i]! ^ y[i]!;
  return diff === 0;
}
