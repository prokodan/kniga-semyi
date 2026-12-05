// ВРЕМЕННО (чат Q, финальная проверка 05.12) — ветка qa/final-shots, в main не сливается.
// Сайт «как в проде» (FLAGS_ON=none): приглашение без секрета / с неверным / пустым секретом → обычная форма v1, без
// ошибки и без «По приглашению команды»; с верным — форма v2. Своя 404 и в проде.
import { expect, test } from "@playwright/test";
import { E2E_ENV } from "../env";
import { dump, newFacts, shot, smallTargets, step, type Facts } from "./qa-lib";

test("приглашение без секрета → обычная форма v1 (сайт без флагов)", async ({ page, request }) => {
  const facts: Facts = newFacts(test.info(), { mode: "prod" });
  try {
    const health = await (await request.get("/api/health")).json();
    facts.flagsOn = health.flags_on;
    expect(health.flags_on).toEqual([]);
    for (const [tag, url] of [
      ["no-param", "/start"],
      ["empty", "/start?invite="],
      ["wrong", "/start?invite=wrong-secret"],
    ] as const) {
      await step(page, facts, `/start ${tag} → v1`, async () => {
        await page.goto(url);
        await expect(page.getByRole("button", { name: "Создать книгу" })).toBeVisible();
        await expect(page.getByText("По приглашению команды")).toHaveCount(0);
        await expect(page.locator('input[name="invite"]')).toHaveCount(0);
        await expect(page.getByRole("group", { name: "1. Кто будет рассказывать" })).toHaveCount(0); // это форма v2
        await expect(page.locator("main").getByRole("alert")).toHaveCount(0); // вне main — объявитель маршрутов Next.js
        await shot(page, facts, `start-${tag}`, true);
        facts[`small_${tag}`] = await smallTargets(page, 48);
      });
    }
    await step(page, facts, "/start с верным секретом → форма v2", async () => {
      await page.goto(`/start?invite=${E2E_ENV.TEAM_INVITE_SECRET}`);
      await expect(page.getByText("По приглашению команды")).toBeVisible();
      await expect(page.getByRole("group", { name: "1. Кто будет рассказывать" })).toBeVisible();
      await shot(page, facts, "start-invite-ok", true);
    });
    await step(page, facts, "404 в проде", async () => {
      const r = await page.goto("/net-takoy-stranicy");
      facts.notFoundStatus = r?.status();
      await expect(page.getByRole("heading", { name: "Такой страницы нет" })).toBeVisible();
      await shot(page, facts, "404-prod");
    });
  } finally {
    dump(facts);
  }
});
