// Р4б: сайт «как в проде» (FLAGS_ON=none, флаг family_names выключен) — экран PDF без галочки «Добавить древо семьи», файла с
// древом нет и по прямому адресу.
import { expect, test } from "@playwright/test";
import { alwaysOnFlags } from "./env";
import { skipWelcome } from "./support";

test("family_names выключен: экран PDF — как сейчас, PDF с древом не собрать и не открыть", async ({ page, request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());

  const res = await page.request.post("/api/families", { multipart: { name: `Книга E2E Р4б прод ${Date.now().toString(36)}`, storytellerName: "Анна" } });
  expect(res.status()).toBe(201);
  const { token, familyId } = (await res.json()) as { token: string; familyId: string };
  await skipWelcome(page, token);
  await page.goto(`/book/${token}`);
  await expect(page.getByRole("button", { name: /Собрать/ })).toBeVisible();
  for (const id of ["family-tree-pdf", "family-tree-file"]) await expect(page.getByTestId(id)).toHaveCount(0);
  const url = `/api/books/${familyId}/family-pdf?token=${token}`;
  expect([403, 404]).toContain((await page.request.get(url)).status());
  expect([403, 404]).toContain((await page.request.post(url, { data: { token } })).status());
});
