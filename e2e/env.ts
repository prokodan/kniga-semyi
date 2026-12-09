// Общие значения e2e (I13): их видят и playwright.config.ts (окружение сайта), и тесты.
import { FLAGS, FLAG_NAMES } from "../lib/flags/registry";

/**
 * #518: режим «как в проде» — `E2E_MODE=prod npm run e2e`. Обычный прогон e2e идёт со всеми флагами (список ниже),
 * этот — `FLAGS_ON=none`, как Production. Чат 2A (07.12): в Production флаги v2+ включены всем — /api/health → flags_on =
 * флаги v2+; прогон проверяет путь семьи v2+, приглашение, киоск и исключение «!имя» одной семье. Только проект `prod`
 * (e2e/*.prod.spec.ts). Сборку делать с тем же FLAGS_ON=none (job e2e-prod в ci.yml так и делает).
 */
/**
 * Флаги, включённые всем в Production: v2+ (чат 2A) и `everyone` (чат 2C-1: start_v2) — столько в /api/health → flags_on
 * при FLAGS_ON=none. Порядок — как в реестре.
 */
export const alwaysOnFlags = (): string[] => FLAG_NAMES.filter((n) => FLAGS[n].v2plus || FLAGS[n].everyone);

export const E2E_PROD_MODE = process.env.E2E_MODE === "prod";

/**
 * U1 (#770): обычный прогон — все флаги, КРОМЕ book_nav. Книжный модуль меняет страницу семьи /f целиком (хаб вместо
 * глав), а остальные спеки проверяют главы, «Решения» и куски на прежней странице. Хаб проверяет e2e/book-nav.family.spec.ts
 * на семьях с `families.labs = ["book_nav"]` — тем же путём, каким флаг выкатывается семьям.
 *
 * Чат G3 (#840): и КРОМЕ welcome_intro — приветствие встаёт перед первым вопросом у каждой новой семьи, а спеки идут от
 * «Записать первый рассказ» прямо к вопросу и считают звук. Приветствие проверяет e2e/welcome.family.spec.ts на семьях с
 * `families.labs = ["welcome_intro"]`; семьи в режимах «v2» / «новая v2» (family-mode) получают его из режима.
 */
export const E2E_OFF_FLAGS: readonly string[] = ["book_nav", "welcome_intro"];
/**
 * Чат 2A (07.12): флаги v2+ (в том числе book_nav и welcome_intro) теперь включены всем по умолчанию — окружение их не
 * выключает. Чтобы матрица обычного прогона осталась прежней (book_nav и welcome_intro — только семьям из labs), список
 * начинается с отката `v1` (lib/flags/core.ts, FLAGS_V1): флаги v2+ решает этот список, как до 07.12. «Как в проде»
 * (v2+ у всех) — job e2e-prod. Перевод спеков на хаб книги и приветствие — PR 2C+.
 */
export const E2E_FLAGS_ON = ["v1", ...FLAG_NAMES.filter((n) => !E2E_OFF_FLAGS.includes(n))].join(",");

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
  // приглашение команды (/start?invite=) — только для e2e
  TEAM_INVITE_SECRET: "e2e-team-invite",
  // #593: «медленный живой синтез» (6 с) — только у семьи с этой меткой в названии и только в mock (lib/voice/testing.ts)
  VOICE_MOCK_SLOW_MARK: "[медленный голос]",
  VOICE_MOCK_LIVE_DELAY_MS: "6000",
} as const;
