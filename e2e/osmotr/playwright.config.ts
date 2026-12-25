// Б1 (#1877): стенд для осмотра — свой набор настроек, обычный e2e его не видит (там только *.spec.ts).
// Как запускать и как добавить сценарий — docs/qa/LIVE_TESTS.md §9. Трассы, видео и HTML-отчёт выключены нарочно:
// в них адреса с токенами, а артефакты публичного репозитория может скачать любой.
import path from "node:path";
import { defineConfig } from "@playwright/test";
import { FLAG_NAMES } from "../../lib/flags/registry";
import { E2E_ENV, E2E_KEYS_ENV, E2E_PROD_MODE } from "../env";
import { DEVICE, deviceUse, PLACE } from "./run";

const ROOT = path.resolve(__dirname, "../..");
const mock = PLACE === "mock";
const PORT = Number(process.env.E2E_PORT ?? 3000);
const baseURL = mock ? `http://localhost:${PORT}` : process.env.OSM_URL;
if (!baseURL) throw new Error("осмотр: для staging нужен адрес сайта в OSM_URL");

if (mock) {
  const db = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  if (db && !/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(db)) throw new Error("осмотр: место mock — только локальная база");
  for (const [k, v] of Object.entries(E2E_ENV)) process.env[k] = v; // seed:fixture и помощники e2e видят те же значения, что сайт
}
// как staging — все флаги реестра (в обычном e2e два выключены ради старых спеков); «как в проде» — E2E_MODE=prod
const names = (process.env.OSM_SCENARIOS || "proba").split(",").map((s) => s.trim()).filter(Boolean);
// строки «!флаг» с общими флагами, которым нужны включённые аккаунты («как в проде» выключает и их): набор — по имени сценария
const BEZ: Record<string, string[]> = {
  "b32-bez-menu": ["books_nav", "account_nav", "jobs_heavy", "jobs_v2", "mail_lifecycle", "rod_discount", "family_names"],
  "b32-bez-roda": ["family_tree", "rod_v1", "rod_discount"],
  "n1-bez-start": ["start_v3", "files_enc"], // прежняя форма /start, как в проде: см. PREZHNIY_START в gotovye.ts
};
// 4-19: правила показа живых и детей не заданы, как в проде, — у стенда они самые открытые
const STROGO = names.includes("b32-strogo") ? { ROD_SHOW_LIVING: "", ROD_SHOW_CHILDREN: "" } : {};
// эти настройки — на весь сайт прогона: рядом с обычным сценарием они молча поменяли бы и его экраны
if (names.some((n) => BEZ[n] || n === "b32-strogo") && !names.every((n) => BEZ[n] || n === "b32-strogo"))
  throw new Error("осмотр: b32-bez-… и b32-strogo меняют настройки сайта — запускайте их отдельно от остальных");
const bez = names.flatMap((n) => BEZ[n] ?? []);
// сценарии Б3-2 рассчитаны на предел одного действия; у остальных свои пределы, а живой ИИ отвечает дольше 20 с
const PREDEL = names.every((n) => n.startsWith("b32-")) ? { actionTimeout: 20_000, navigationTimeout: 60_000 } : {};
// Ф10: точный набор партии (поле flags = «партия N») — как есть, без поправок по имени сценария
const PARTIYA = process.env.OSM_FLAGS || "";
const FLAGS_ON = E2E_PROD_MODE ? "none" : PARTIYA ? PARTIYA : FLAG_NAMES.filter((n) => !bez.includes(n)).join(",");
if (mock && PARTIYA) process.env.FLAGS_ON = FLAGS_ON; // помощники e2e видят тот же набор, что сайт
// закрытый показ, как в проде: центры и Род видит только список. Сценарий сам ведёт список — у остальных всё открыто
const POKAZ: Record<string, string> = names.includes("f10-partii") ? { SHOW_CLOSED: "1" } : {};

if (names.some((n) => !/^[a-z0-9-]+$/.test(n))) throw new Error("осмотр: имя сценария — латинские буквы, цифры и дефис");

export default defineConfig({
  testDir: "scenarios",
  testMatch: names.map((n) => new RegExp(`[\\\\/]${n}\\.osmotr\\.ts$`)),
  outputDir: path.join(ROOT, "test-results/osmotr"),
  timeout: 8 * 60_000,
  expect: { timeout: 20_000 },
  fullyParallel: true, // у каждого сценария свои браузер, книга и почта
  workers: PLACE === "staging-live" ? 1 : 2,
  retries: Number(process.env.OSM_RETRIES ?? (PLACE === "staging-live" ? 0 : 1)),
  forbidOnly: Boolean(process.env.CI),
  reporter: [["./reporter.ts"]],
  globalSetup: mock ? "./seed.ts" : undefined,
  use: { baseURL, locale: "ru-RU", timezoneId: "Asia/Almaty", trace: "off", screenshot: "off", video: "off", ...PREDEL },
  projects: [{ name: DEVICE, use: deviceUse(DEVICE) }],
  webServer: mock
    ? {
        cwd: ROOT,
        // лог сайта — в файл: лог задания публичный, а в логе сайта бывают адреса с токенами. Хвост без секретов кладёт finish.ts
        command: `mkdir -p test-results && exec npm run start -- -p ${PORT} --keepAliveTimeout 75000 > test-results/osmotr-site.log 2>&1`,
        url: `${baseURL}/api/health`,
        reuseExistingServer: false,
        timeout: 120_000,
        env: { ...E2E_ENV, ...E2E_KEYS_ENV, ...STROGO, ...POKAZ, FLAGS_ON, NEXT_TELEMETRY_DISABLED: "1" },
        stdout: "ignore",
        stderr: "ignore",
      }
    : undefined,
});
