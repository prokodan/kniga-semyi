// Чат 2A (07.12): «v2+ как в проде» — запись до 20 минут (long_record) у всех. Вместо long-record-off.prod.spec.ts (#677 D,
// «без флага — предел 5:00»): v1-предела больше ни у кого нет. Часы записи ускорены в 50 раз (e2e/long-record.mic.ts).
// До 5:00 — предел «/ 5:00»; после — «/ 20:00» и «Можете продолжать рассказ»; первая часть уходит по ходу записи (202);
// «Готово» → запись из двух частей, обе — в POST /api/stories. Подробно (цвет, склейка, 20:00) — long-record.family.spec.ts.
// Имя *.prod.spec.ts — только проект prod (E2E_MODE=prod, job e2e-prod).
import { expect, test } from "@playwright/test";
import { alwaysOnFlags } from "./env";
import { agreeConsent, SAVED, SAVED_WAIT, startFormReady } from "./support";
import { fastMicrophone } from "./long-record.mic";

test.beforeAll(async ({ request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
});

test("v2+ как в проде: запись не обрывается на 5:00 — предел 20:00, первая часть уходит по ходу, отправка из двух частей", async ({ page }) => {
  await fastMicrophone(page, 50);
  const partCalls: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname === "/api/stories/parts") partCalls.push(r.url());
  });

  await page.goto("/start");
  await startFormReady(page);
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E prod 20:00 ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await page.getByTestId("continue-record").click();
  // welcome_intro — приветствие перед первым вопросом
  await expect(page.getByRole("heading", { level: 1, name: /^Здравствуйте/ })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "К первому вопросу" }).click();

  const timer = page.getByTestId("rec-timer");
  const limit = page.getByTestId("rec-limit").locator("span");
  const hint = page.getByTestId("rec-continue");
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Начать запись" }).click();
  await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
  await expect(timer).toHaveAttribute("data-extended", "false");
  await expect(limit.nth(0)).toHaveText("/ 5:00");

  const firstPart = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/stories/parts", { timeout: 30_000 });
  await expect(timer).toHaveAttribute("data-extended", "true", { timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Готово" })).toBeVisible(); // запись не остановилась на 5:00
  await expect(hint).toHaveText("Можете продолжать рассказ — до 20 минут");
  await expect(limit.nth(1)).toHaveText("/ 20:00");
  expect((await firstPart).status()).toBe(202);

  await expect(timer).toHaveText(/^5:[2-5]\d$|^[6-9]:/, { timeout: 15_000 });
  await page.getByRole("button", { name: "Готово" }).click();
  await expect(page.getByText("Часть 1 из 2")).toBeVisible();
  await expect(page.getByTestId("record-auto")).toHaveCount(0); // #816: без флага send_on_done «Готово» само ничего не отправляет
  const created = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/stories");
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  const res = await created;
  expect(res.status()).toBe(201);
  expect((res.request().postDataJSON() as { parts?: unknown[] }).parts).toHaveLength(2);
  expect(partCalls).toHaveLength(1);
  await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
});
