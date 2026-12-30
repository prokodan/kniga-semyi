// П1 (#2064): сайт «как в проде» (FLAGS_ON=none, флаг steps_forward выключен) — глава и рассказ без кнопок «вперёд», как раньше.
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";
import { alwaysOnFlags } from "./env";

test("steps_forward выключен: внизу главы и рассказа — как раньше", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
  await page.goto(`/f/${FIXTURE_FAMILY.access_token}/chapter/roots`);
  await expect(page.getByTestId("back-to-toc")).toBeVisible();
  await expect(page.getByTestId("forward")).toHaveCount(0);
  await page.locator('[data-testid="section-page"] a[href*="/chapter/"][href*="token="]').first().click();
  await expect(page.getByTestId("back-to-section")).toBeVisible();
  await expect(page.getByTestId("forward")).toHaveCount(0);
});
