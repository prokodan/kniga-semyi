// П1 (#2064): сайт «как в проде» (FLAGS_ON=none, флаг pay_one_screen выключен) — экран оплаты прежний, ничего не свёрнуто.
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";
import { alwaysOnFlags } from "./env";

test("pay_one_screen выключен: оплата — как раньше", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
  await page.goto(`/checkout/${FIXTURE_FAMILY.access_token}`);
  await expect(page.getByTestId("checkout-pay")).toBeVisible();
  await expect(page.locator('[data-testid^="checkout-fold-"]')).toHaveCount(0);
  await expect(page.locator('input[name="plan"][value="print-1"]')).toBeVisible();
  await expect(page.getByTestId("checkout-extras")).toHaveCount(0);
});
