// Общие значения e2e (I13): их видят и playwright.config.ts (окружение сайта), и тесты.
import { FLAGS, FLAG_NAMES } from "../lib/flags/registry";

/**
 * #518: режим «как в проде» — `E2E_MODE=prod npm run e2e`. Обычный прогон e2e идёт со всеми флагами (список ниже),
 * этот — `FLAGS_ON=none`, как Production. Только проект `prod` (e2e/*.prod.spec.ts). Сборку делать с тем же FLAGS_ON=none
 * (job e2e-prod в ci.yml так и делает).
 */
/**
 * Флаги, включённые всем в Production: `v2plus` (чат 2C-7 — только языки) и `everyone` — столько в /api/health → flags_on
 * при FLAGS_ON=none. Порядок — как в реестре.
 */
export const alwaysOnFlags = (): string[] => FLAG_NAMES.filter((n) => FLAGS[n].v2plus || FLAGS[n].everyone);

export const E2E_PROD_MODE = process.env.E2E_MODE === "prod";

/**
 * Обычный прогон — все флаги реестра. Чат 2C-7 (#922): флагов v2+ (book_nav, welcome_intro …) и отката `v1` больше нет —
 * у каждой семьи хаб книги /f и приветствие рассказчика перед первым вопросом, как в проде.
 */
// Д1б: эталон описи кнопок (npm run ui:inventory:update) снимается без design_v3 — с ним набор сверяется, а не пишется.
// Л1c: start_v3 меняет блок «Языки и традиции» на /start (карточка вместо галочек и радио) — на основном сайте он выключен,
// чтобы прежние спеки /start (галочки «Казахская», радио языков) шли как в проде. Новый путь гоняет второй сайт
// (E2E_FLAGS_ON_SQL_OFF — с start_v3): e2e/start-v3-saas.journey.spec.ts и сквозной saas.journey в проекте saas-supabase-js.
// Р5г: files_enc — тоже: подсказкам Рода нужны ключи семей (E2E_KEYS_ENV), а файлы остальных тестов пусть лежат как лежали —
// открыто, как в Production.
const MAIN_SITE_OFF: readonly string[] = ["start_v3", "files_enc"];
export const E2E_FLAGS_ON = FLAG_NAMES.filter(
  (n) => !MAIN_SITE_OFF.includes(n) && !(process.env.UI_INVENTORY_UPDATE === "1" && (n as string) === "design_v3"),
).join(",");

/**
 * S3b: те же флаги без `repo_sql` — второй сайт e2e (проект saas-supabase-js): области `prod: false` идут прежним путём
 * supabase-js, как в Production сегодня; `prod: true` (auth, cabinet) — Kysely при любом флаге.
 */
export const E2E_FLAGS_ON_SQL_OFF = FLAG_NAMES.filter((n) => n !== "repo_sql").join(",");

export const E2E_ENV = {
  FLAGS_ON: E2E_PROD_MODE ? "none" : E2E_FLAGS_ON,
  AI_MODE: "mock",
  ADMIN_PIN: process.env.ADMIN_PIN || "246810",
  // А1е: кабинет центра — свой PIN, отдельно от ADMIN_PIN
  CENTER_PIN: process.env.CENTER_PIN || "97531",
  // А1е: псевдонимы семей в админке — те же «fam-…», что у бота
  BOT_PSEUDO_SALT: process.env.BOT_PSEUDO_SALT || "e2e-pseudo-salt",
  KIOSK_PIN: process.env.KIOSK_PIN || "1357",
  STAGE_MODE: "",
  // #447: таймер сборщика глав (/api/cron/assemble) — тот же секрет, что у /api/cron/kick; здесь — только для e2e
  CRON_SECRET: process.env.CRON_SECRET || "e2e-cron-secret",
  // А1б: ссылки семей по хэшу (как в проде после TOKEN_PEPPER); семьи, вставленные тестами напрямую с access_token,
  // находятся переходным путём и сразу получают строку-хэш. Значение — только для e2e (≥ 32 знаков).
  TOKEN_PEPPER: process.env.TOKEN_PEPPER || "e2e-token-pepper-not-a-secret-0123456789",
  // S1б (флаг accounts_v1): вход по коду на почту. Новая область lib/db/auth — только Kysely, поэтому сайту нужен
  // DATABASE_URL: локальный Postgres того же стека supabase start (порт 54322). Заодно и область бота (repo_sql) идёт
  // в e2e путём Kysely. Письма — адаптер dev: код приходит в ответе и виден на экране входа. Значения — только для e2e.
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
  AUTH_PEPPER: process.env.AUTH_PEPPER || "e2e-auth-pepper-not-a-secret-0123456789",
  ACCOUNT_KEY: process.env.ACCOUNT_KEY || "e2e0000000000000000000000000000000000000000000000000000000000e2e",
  MAIL_MODE: "dev",
  // приглашение команды (/start?invite=) — только для e2e
  TEAM_INVITE_SECRET: "e2e-team-invite",
  // #593: «медленный живой синтез» (6 с) — только у семьи с этой меткой в названии и только в mock (lib/voice/testing.ts)
  VOICE_MOCK_SLOW_MARK: "[медленный голос]",
  VOICE_MOCK_LIVE_DELAY_MS: "6000",
  // Р5г: что Род видит о живых и детях — как задумано для staging; без настройки показываются только ушедшие (docs/v3/ROD.md §5)
  ROD_SHOW_LIVING: "all",
  ROD_SHOW_CHILDREN: "name",
} as const;

/** Т15 (#1170): порт мок-провайдера OIDC — рядом с портами сайтов (E2E_PORT, +1 — второй сайт). */
export const E2E_OIDC_MOCK_PORT = Number(process.env.E2E_OIDC_PORT ?? Number(process.env.E2E_PORT ?? 3000) + 2);

/**
 * S1г: вход через Google — выдуманный OAuth-клиент, только основному сайту e2e (на втором сайте, saas-supabase-js, GOOGLE_*
 * нет — там кнопки быть не должно). До Google тесты не доходят: адрес accounts.google.com перехватывает Playwright.
 */
export const E2E_GOOGLE_ENV = {
  GOOGLE_CLIENT_ID: "e2e-client.apps.googleusercontent.com",
  GOOGLE_CLIENT_SECRET: "e2e-google-secret-not-a-secret",
  // Т15 (#1170): token endpoint и JWKS — на локальном мок-провайдере (e2e/oidc-mock.ts), который поднимает спек
  // google-login.journey.spec.ts. Только e2e: в Production переменная игнорируется (lib/auth/google.ts → googleEndpoints).
  GOOGLE_OIDC_MOCK_ORIGIN: `http://127.0.0.1:${E2E_OIDC_MOCK_PORT}`,
} as const;

/**
 * Р5г: ключи семей — только основному сайту e2e: текст подсказки родне («Что уточнить?») хранится лишь шифртекстом, без ключей
 * подсказок нет (lib/db/rod/hints-server.ts). Значения — только для e2e.
 */
export const E2E_KEYS_ENV = {
  FAMILY_KEK: "e2e1111111111111111111111111111111111111111111111111111111111e2e",
  MEDIA_URL_SECRET: "e2e-media-url-secret-not-a-secret-0123456789",
} as const;
