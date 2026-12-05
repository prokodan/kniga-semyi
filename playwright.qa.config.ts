// ВРЕМЕННО (чат Q, финальная проверка 05.12) — ветка qa/final-shots, в main не сливается.
// Тот же сайт и база, что у e2e (playwright.config.ts), но только прогоны e2e/qa/*.qa.ts:
//   обычный режим (все флаги, как staging): iphone — WebKit 390×844 (+ Slow 3G в тесте), pixel — Chromium Pixel 7;
//   E2E_MODE=prod: prod-iphone, prod-pixel — сайт без флагов.
import { defineConfig, devices } from "@playwright/test";
import base from "./playwright.config";
import { E2E_PROD_MODE } from "./e2e/env";

const iphone = { ...devices["iPhone 13"], viewport: { width: 390, height: 844 } };
const pixel = { ...devices["Pixel 7"] };
const setup = { name: "setup", testMatch: /demo\.setup\.ts/ };

export default defineConfig({
  ...base,
  timeout: 45 * 60_000,
  retries: 0,
  workers: 3,
  fullyParallel: true,
  use: { ...base.use, trace: "retain-on-failure", screenshot: "off", actionTimeout: 60_000 },
  projects: E2E_PROD_MODE
    ? [setup, { name: "prod-iphone", use: iphone, testMatch: /qa\/invite\.prod\.qa\.ts/, dependencies: ["setup"] }, { name: "prod-pixel", use: pixel, testMatch: /qa\/invite\.prod\.qa\.ts/, dependencies: ["setup"] }]
    : [setup, { name: "iphone", use: iphone, testMatch: /qa\/(path|admin)\.qa\.ts/, dependencies: ["setup"] }, { name: "pixel", use: pixel, testMatch: /qa\/(path|admin)\.qa\.ts/, dependencies: ["setup"] }],
});
