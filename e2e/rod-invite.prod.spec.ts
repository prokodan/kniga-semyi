// Р5в: сайт «как в проде» (FLAGS_ON=none, флаг rod_v1 выключен) — Рода нет: ни «Вашего Рода», ни страницы ссылки даже по прямому
// адресу, старт книги с чужим ?rod= — обычный.
import { expect, test } from "@playwright/test";
import { alwaysOnFlags } from "./env";

test("rod_v1 выключен: «Ваш Род» и ссылка-приглашение — 404, старт — как сейчас", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
  for (const path of ["/account/rod", "/account/rod/invite?book=00000000-0000-4000-8000-000000000001", `/rod/${"a".repeat(64)}`]) {
    expect((await page.goto(path))!.status(), path).toBe(404);
  }
  expect((await page.goto(`/start?rod=${"a".repeat(64)}`))!.status()).toBe(200);
  expect(await page.content()).not.toContain(`/rod/${"a".repeat(64)}`);
});
