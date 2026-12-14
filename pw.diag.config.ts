import { defineConfig, devices } from "@playwright/test";
import { E2E_ENV } from "./e2e/env";
export default defineConfig({
  testDir: "e2e",
  reporter: "list",
  timeout: 60_000,
  use: { baseURL: "http://localhost:3000", locale: "ru-RU" },
  projects: [{ name: "iphone", use: { ...devices["iPhone 13"] }, testMatch: /tmp-diag\.spec\.ts/ }],
  webServer: { command: "npm run start -- -p 3000", url: "http://localhost:3000/start", timeout: 120_000, env: { ...E2E_ENV, NEXT_TELEMETRY_DISABLED: "1" } },
});
