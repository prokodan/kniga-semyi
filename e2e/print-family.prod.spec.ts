// П4 (#2164): сайт «как в проде» (FLAGS_ON=none, print_partners_v1 выключен) — печать продаётся по-прежнему, новых экранов не видно.
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";
import { alwaysOnFlags } from "./env";

test("print_partners_v1 выключен: прежняя оплата и цены, нового экрана и фотоальбома нет", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
  const token = FIXTURE_FAMILY.access_token;

  await page.goto(`/checkout/${token}`);
  await expect(page.locator('input[name="plan"][value="print-1"]')).toBeVisible();
  for (const path of [`/checkout/${token}`, `/f/${token}`, `/extras/${token}`, "/pricing"]) {
    await page.goto(path);
    await expect(page.locator("main").first()).toBeVisible();
    await expect(page.getByTestId("print-entry"), path).toHaveCount(0);
    await expect(page.getByTestId("photobook-later"), path).toHaveCount(0);
    await expect(page.getByTestId("print-steps"), path).toHaveCount(0);
  }

  // адрес нового экрана — спокойное «сейчас не принимаем», цену и макет он не отдаёт
  await page.goto(`/print-book/${token}`);
  await expect(page.getByTestId("print-closed")).toBeVisible();
  await expect(page.getByTestId("print-price")).toHaveCount(0);
  const origin = new URL(page.url()).origin;
  for (const [path, data] of [
    ["view", { country: "KZ", kind: "standard", copies: 1 }],
    ["file", { kind: "standard" }],
    ["interest", { country: "KG" }],
  ] as const) {
    const res = await request.post(`/api/print-family/${path}`, { headers: { "x-family-token": token, origin }, data });
    const body = await res.text();
    expect(res.status(), `${path}: ${body.slice(0, 120)}`).toBeLessThan(500);
    expect(body, path).not.toMatch(/totalKzt|"id"/);
  }
});
