// К1 «Показ 2.0» (#1145) «как в проде» (FLAGS_ON=none, job e2e-prod): флаг kiosk_show_v2 выключен — в архиве киоска
// кнопки «Показ 2.0» нет, /kiosk/archive/show2 — 404, прежний «▶ Показ» на месте. Имя *.prod.spec.ts — только проект prod.
import { expect, test } from "@playwright/test";
import { alwaysOnFlags } from "./env";
import { E2E_ENV } from "./support";

test("флаг kiosk_show_v2 выключен: архив киоска как был, «Показа 2.0» нет", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());

  await page.goto("/kiosk");
  const pin = page.getByLabel("PIN волонтёра");
  if (await pin.isVisible().catch(() => false)) {
    await pin.fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
  }
  await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
  await page.goto("/kiosk/archive");
  await expect(page.getByRole("heading", { name: "Архив", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Показ 2\.0/ })).toHaveCount(0);

  const res = await page.goto("/kiosk/archive/show2");
  expect(res?.status()).toBe(404);
  await expect(page.locator("[data-show2]")).toHaveCount(0);
});
