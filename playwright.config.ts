// E2E (I13): главные пути семьи, киоска, кабинета АКНЦ и админки — в AI_MODE=mock на демо-семье I12.
//   npm run e2e                                  # все профили: iPhone (WebKit), Pixel (Chromium), iPad (WebKit)
//   npm run e2e -- --project=iphone              # только семья на iPhone
//   E2E_MODE=prod npm run e2e                    # #518: «как в проде» (FLAGS_ON=none; с 07.12 — v2+), только проект prod
// Нужен сайт с ЛОКАЛЬНОЙ базой Supabase (supabase start): тесты сбрасывают демо и создают семьи. На облачную базу
// не запускаемся — см. assertLocalDb. В CI всё это делает job e2e в .github/workflows/ci.yml.
import { defineConfig, devices, type Project } from "@playwright/test";
import { E2E_ENV, E2E_FLAGS_ON_SQL_OFF, E2E_GOOGLE_ENV, E2E_KEYS_ENV, E2E_PROD_MODE } from "./e2e/env";

const PORT = Number(process.env.E2E_PORT ?? 3000);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;
// S3b: второй сайт для прогона SaaS-сценария без repo_sql, как в Production (В2: у всех областей `prod: true` — тоже Kysely; supabase-js
// остаётся только без DATABASE_URL — путь отката, его держат тесты lib/db).
const SQL_OFF_PORT = PORT + 1;
const sqlOffURL = `http://localhost:${SQL_OFF_PORT}`;
// #1564: page.request (APIRequestContext) держит соединения keep-alive, а next start закрывает простаивающие через 5 с
// (умолчание Node). Запрос, ушедший в сокет в момент закрытия, ловит `read ECONNRESET` — так падала покупка сказки.
// Сайт тестов держит соединение дольше любой паузы между шагами одного теста.
const KEEP_ALIVE_MS = 75_000;

/** Проекты из командной строки (`--project=a`, `--project a`); пусто — все. */
function cliProjects(): string[] {
  const out: string[] = [];
  process.argv.forEach((a, i) => {
    if (a.startsWith("--project=")) out.push(a.slice("--project=".length));
    else if (a === "--project" && process.argv[i + 1]) out.push(process.argv[i + 1]!);
  });
  return out;
}
/** Второй сайт поднимаем, только если идёт его проект (или все) и сайт свой, а не E2E_BASE_URL. */
const wantSqlOff = !E2E_PROD_MODE && !process.env.E2E_BASE_URL && (cliProjects().length === 0 || cliProjects().includes("saas-supabase-js"));

/** Тесты пишут в базу (сброс демо, новые семьи) — только локальный Supabase или явное разрешение. */
function assertLocalDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  if (!url || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(url) || process.env.E2E_ALLOW_REMOTE === "1") return;
  throw new Error(`e2e: NEXT_PUBLIC_SUPABASE_URL=${url} — это не локальная база. Запустите supabase start или задайте E2E_ALLOW_REMOTE=1.`);
}
assertLocalDb();

for (const [k, v] of Object.entries(E2E_ENV)) process.env[k] = v; // seed:fixture и тесты видят те же значения

const ci = Boolean(process.env.CI);

/** Т8: голосовые спеки семьи (iPhone) — отдельный проект iphone-voice; pixel по-прежнему гоняет их среди всех *.family.spec.ts. */
const VOICE_SPECS = /(question-voice|voice-sync)\.family\.spec\.ts/;

/**
 * Р0 (#1888): вторая половина набора iPhone — центры, Род и дерево, аккаунт и кабинет, запись и языки. Тот же телефон, те же тесты, но свой шард в CI
 * (e2e-shard family-2): один шард упирался в 20 минут. Новый спек сам попадает в iphone; сюда — по имени, если шарды разошлись по времени.
 * Спеки, которые сверяются с `project.name === "iphone"`, и tales (на него смотрит /admin/tales) оставлять в iphone.
 */
const IPHONE_2_SPECS =
  /[\\/](center|[\w-]+\.center|(centers-[\w-]+|rod-[\w-]+|family-tree|tree-screens|tree|narrator-tree|accounts|account-[\w-]+|cabinet|books-nav|recorder|long-record|send-on-done|question-visible|langs-ui|languages-n2|lang-change|lang-live)\.family)\.spec\.ts$/;

// Обычный прогон: все флаги включены (FLAGS_ON не задан).
const flagsOnProjects: Project[] = [
  // 1. Фикстура (семья Ким и киоск Ли) через npm run seed:fixture (как утром перед питчем). Остальные проекты ждут её.
  { name: "setup", testMatch: /fixture\.setup\.ts/ },
  // 2. Семья и кабинет центра — телефон (iPhone Safari в первую очередь).
  // Т8 (#934): два самых долгих голосовых спека (question-voice, voice-sync ≈ 43 % времени проекта) вынесены в iphone-voice —
  // в CI на PR он идёт по путям голоса и рекордера или по метке e2e-full (action e2e-scope); без --project, на push в main и
  // ночью — как раньше, всё.
  { name: "iphone", use: { ...devices["iPhone 13"] }, testMatch: /(family|center)\.spec\.ts/, testIgnore: [VOICE_SPECS, IPHONE_2_SPECS], dependencies: ["setup"] },
  { name: "iphone-2", use: { ...devices["iPhone 13"] }, testMatch: IPHONE_2_SPECS, dependencies: ["setup"] },
  // Р0 (#1760): библиотека озвучки — один раз до голосовых спеков, вне их лимитов; приходит зависимостью, как setup.
  { name: "voice-library", use: { ...devices["iPhone 13"] }, testMatch: /voice-library\.setup\.ts/, dependencies: ["setup"] },
  { name: "iphone-voice", use: { ...devices["iPhone 13"] }, testMatch: VOICE_SPECS, dependencies: ["setup", "voice-library"] },
  {
    name: "pixel",
    // E2E_CHROME — свой Chrome вместо скачанного Chromium (если npx playwright install недоступен)
    use: { ...devices["Pixel 7"], launchOptions: process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {} },
    testMatch: /family\.spec\.ts/,
    dependencies: ["setup"],
  },
  // 3. Киоск АКНЦ — планшет в альбомной ориентации.
  { name: "ipad", use: { ...devices["iPad (gen 7) landscape"] }, testMatch: /kiosk\.spec\.ts/, dependencies: ["setup"] },
  // #200: киоск на телефоне и планшете — скриншоты шагов (e2e-screens/) и проверка «без горизонтальной прокрутки».
  { name: "screens", use: { browserName: "webkit" }, testMatch: /kiosk-screens\.spec\.ts/, dependencies: ["setup"] },
  // #876: киоск и кабинет центра на планшетах — iPad 820×1180 / 1180×820 (WebKit) и Android 800×1280 / 1280×800 (Chromium):
  // нет горизонтальной прокрутки, ничего не обрезано и не перекрывает друг друга, кнопки и вкладки ≥ 64 px, вопрос ≥ 28 px.
  // Снимки — docs/screens/kiosk-tablet/. Какие размеры в каком проекте — в самом спеке.
  { name: "tablet-ipad", use: { browserName: "webkit" }, testMatch: /kiosk-tablet\.spec\.ts/, dependencies: ["setup"] },
  {
    name: "tablet-android",
    use: { browserName: "chromium", launchOptions: process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {} },
    testMatch: /kiosk-tablet\.spec\.ts/,
    dependencies: ["setup"],
  },
  // S3b: сквозной путь платящей семьи SaaS v3 (e2e/saas.journey.spec.ts) — демо не нужно, идёт сразу. Два прогона одного
  // сценария: iPhone (WebKit) на основном сайте (FLAGS_ON=* → repo_sql: области за флагом — Kysely) с проверкой ключевых
  // экранов на телефоне и Desktop Chrome на втором сайте без repo_sql (как в проде; В2 — тоже Kysely). Свой адрес x-forwarded-for у каждого —
  // лимит «20 кодов на IP в час» входа по почте общий у всех спеков (сайт за localhost видит один IP «unknown»).
  {
    name: "saas",
    use: { ...devices["iPhone 13"], extraHTTPHeaders: { "x-forwarded-for": "198.51.100.31" } },
    testMatch: /(saas|google-login)\.journey\.spec\.ts/,
  },
  {
    name: "saas-supabase-js",
    use: {
      ...devices["Desktop Chrome"],
      baseURL: sqlOffURL,
      extraHTTPHeaders: { "x-forwarded-for": "198.51.100.32" },
      launchOptions: process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {},
    },
    // start-sheet — новый /start (start_v3): он включён только на этом сайте
    testMatch: /(saas|google-login|start-sheet)\.journey\.spec\.ts/,
  },
  // Д1б: опись кнопок и ссылок на 390 и 1280 (ширины задаёт сам спек) против e2e/ui-inventory.baseline.json. Идёт до
  // admin: сброс фикстуры и staff меняют экраны киоска и центра.
  {
    name: "ui-inventory",
    use: { ...devices["Desktop Chrome"], launchOptions: process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {} },
    testMatch: /ui-inventory\.spec\.ts/,
    dependencies: ["setup"],
  },
  // 4. «Сбросить фикстуру» и /admin/ai — последними: сброс пересоздаёт демо, на котором идут тесты выше (#327: и pixel).
  // Т8 (#934): ждёт только те проекты, что выбраны в --project (иначе Playwright тянул бы за admin все шесть и CI-набор
  // «ядро» не сокращался); без --project — как раньше, все шесть.
  {
    name: "admin",
    use: { ...devices["iPhone 13"] },
    testMatch: /(^|[\\/])admin\.spec\.ts/,
    // Д5a: setup — явно, чтобы --project=admin без соседних проектов тоже получал демо-фикстуру
    dependencies: ["setup", "iphone", "iphone-2", "iphone-voice", "pixel", "ipad", "screens", "tablet-ipad", "tablet-android", "ui-inventory"].filter(
      (p) => p === "setup" || cliProjects().length === 0 || cliProjects().includes(p),
    ),
  },
  // Т12 (#1064): замер /admin/families на 65+ семьях при CPU ×4 (CDP, только Chromium — Pixel 7) и порог нажатия флага 3 с.
  // Идёт после admin (сброс фикстуры) и до staff (после него PIN данные семей не открывает).
  {
    name: "admin-perf",
    use: { ...devices["Pixel 7"], launchOptions: process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {} },
    testMatch: /admin-families-perf\.spec\.ts/,
    dependencies: ["admin"].filter((p) => cliProjects().length === 0 || cliProjects().includes(p)),
  },
  // А5-2 (#1119, флаг staff_v1): суперадминка сквозным путём (e2e/staff.spec.ts) — сотрудники кодом на почту, break-glass, журнал
  // владельца, «Лаборатория» по праву lab, провайдеры. Идёт ПОСЛЕ admin: пока в staff есть активный суперадмин, запасной PIN данные
  // семей не открывает, а сценарии admin.spec.ts рассчитаны на PIN. Спек сам чистит staff и break_glass_grants до и после себя.
  // Свой x-forwarded-for (в самом спеке) — лимит «20 кодов на IP в час» входа по почте общий у всех спеков.
  {
    name: "staff",
    use: { ...devices["iPhone 13"] },
    testMatch: /staff\.spec\.ts/,
    dependencies: ["admin", "admin-perf"].filter((p) => cliProjects().length === 0 || cliProjects().includes(p)),
  },
];

// #518: E2E_MODE=prod — сайт как Production (FLAGS_ON=none; чат 2A: v2+ у всех) и только e2e/*.prod.spec.ts (iPhone WebKit).
// Обычные проекты в этом режиме не идут: они написаны под «все флаги включены».
const prodModeProjects: Project[] = [
  { name: "setup", testMatch: /fixture\.setup\.ts/ },
  { name: "prod", use: { ...devices["iPhone 13"] }, testMatch: /\.prod\.spec\.ts/, dependencies: ["setup"] },
];

export default defineConfig({
  testDir: "e2e",
  outputDir: "test-results",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  // Т8: в CI — 2 воркера (облачный раннер 2 vCPU); на своём раннере 4+ vCPU (docs/RUNNER.md) — E2E_WORKERS=4 (переменная job)
  workers: ci ? Number(process.env.E2E_WORKERS ?? 2) : undefined,
  retries: ci ? 1 : 0,
  forbidOnly: ci,
  // Р0 (#1760): skip-guard — пропуск, которого нет в списке разрешённых, роняет прогон (на чужом сайте, E2E_BASE_URL, флаги другие)
  reporter: ci ? [["list"], ["html", { open: "never" }], ["github"], ...(process.env.E2E_BASE_URL ? [] : [["./e2e/skip-guard.ts"] as const])] : [["list"]],
  use: {
    baseURL,
    locale: "ru-RU",
    timezoneId: "Asia/Almaty",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  projects: E2E_PROD_MODE ? prodModeProjects : flagsOnProjects,
  webServer: [
    {
      // В CI сайт уже собран шагом «Сборка»; локально — npm run build заранее (или E2E_SERVER="npm run dev").
      command: process.env.E2E_SERVER ?? `npm run start -- -p ${PORT} --keepAliveTimeout ${KEEP_ALIVE_MS}`,
      url: `${baseURL}/api/health`,
      reuseExistingServer: !ci,
      timeout: 120_000,
      // S1г: «Войти через Google» — только на основном сайте (на втором сайте GOOGLE_* нет: кнопки нет, e2e/google-login.journey.spec.ts)
      env: { ...E2E_ENV, ...E2E_GOOGLE_ENV, ...(E2E_PROD_MODE ? {} : E2E_KEYS_ENV), NEXT_TELEMETRY_DISABLED: "1" },
      stdout: "pipe",
    },
    // S3b: та же сборка, те же флаги без repo_sql — для проекта saas-supabase-js.
    ...(wantSqlOff
      ? [
          {
            command: `npm run start -- -p ${SQL_OFF_PORT} --keepAliveTimeout ${KEEP_ALIVE_MS}`,
            url: `${sqlOffURL}/api/health`,
            reuseExistingServer: !ci,
            timeout: 120_000,
            env: { ...E2E_ENV, FLAGS_ON: E2E_FLAGS_ON_SQL_OFF, NEXT_TELEMETRY_DISABLED: "1" },
            stdout: "pipe" as const,
          },
        ]
      : []),
  ],
});
