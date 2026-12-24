// Р3в: сайт «как в проде» (FLAGS_ON=none, флаг family_tree выключен) — древо одной книги, как раньше: ни переключателя
// «Книга · Семья», ни страницы «Как связаны книги», даже по прямому адресу.
import { expect, test } from "@playwright/test";
import { alwaysOnFlags } from "./env";
import { skipWelcome } from "./support";

test("family_tree выключен: древо книги — как сейчас, «Как связаны» — 404", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());

  const res = await page.request.post("/api/families", { multipart: { name: `Книга E2E Р3в прод ${Date.now().toString(36)}`, storytellerName: "Анна" } });
  expect(res.status()).toBe(201);
  const { token } = (await res.json()) as { token: string };
  await skipWelcome(page, token);
  for (const query of ["", "?layer=family&open=all"]) {
    await page.goto(`/f/${token}/tree${query}`);
    await expect(page.getByRole("heading", { name: /Древо семьи/ })).toBeVisible();
    for (const id of ["tree-layers", "family-branches", "family-links", "family-layer-err"]) await expect(page.getByTestId(id)).toHaveCount(0);
  }
  expect((await page.goto("/account/links"))!.status()).toBe(404);
});
