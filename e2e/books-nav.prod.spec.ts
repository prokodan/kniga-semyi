// Р2б: сайт «как в проде» (FLAGS_ON=none, флаг books_nav выключен) — книги открываются как раньше: ни полоски
// «Книга: …», ни вопроса «Сейчас записываем: …» даже после другой книги в той же вкладке.
import { expect, test } from "@playwright/test";
import { alwaysOnFlags } from "./env";
import { skipWelcome } from "./support";

test("books_nav выключен: экраны книги и запись — как сейчас", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());

  const tokens: string[] = [];
  for (const who of ["Анна", "Борис"]) {
    const res = await page.request.post("/api/families", { multipart: { name: `Книга E2E Р2б прод ${who} ${Date.now().toString(36)}`, storytellerName: who } });
    expect(res.status()).toBe(201);
    const { token } = (await res.json()) as { token: string };
    await skipWelcome(page, token);
    tokens.push(token);
  }
  for (const token of tokens) {
    await page.goto(`/f/${token}`);
    await expect(page.getByRole("heading").first()).toBeVisible();
    await expect(page.getByTestId("book-bar")).toHaveCount(0);
  }
  await page.goto(`/record/${tokens[1]}`);
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page.getByTestId("book-bar")).toHaveCount(0);
  await expect(page.getByTestId("record-ask")).toHaveCount(0);
});
