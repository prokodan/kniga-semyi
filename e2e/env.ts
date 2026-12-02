// Общие значения e2e (I13): их видят и playwright.config.ts (окружение сайта), и тесты.
export const E2E_ENV = {
  AI_MODE: "mock",
  ADMIN_PIN: process.env.ADMIN_PIN || "246810",
  KIOSK_PIN: process.env.KIOSK_PIN || "1357",
  STAGE_MODE: "",
  // #447: таймер сборщика глав (/api/cron/assemble) — тот же секрет, что у /api/cron/kick; здесь — только для e2e
  CRON_SECRET: process.env.CRON_SECRET || "e2e-cron-secret",
  // приглашение команды (/start?invite=) — только для e2e
  TEAM_INVITE_SECRET: "e2e-team-invite",
  // #593: «медленный живой синтез» (6 с) — только у семьи с этой меткой в названии и только в mock (lib/voice/testing.ts)
  VOICE_MOCK_SLOW_MARK: "[медленный голос]",
  VOICE_MOCK_LIVE_DELAY_MS: "6000",
} as const;
