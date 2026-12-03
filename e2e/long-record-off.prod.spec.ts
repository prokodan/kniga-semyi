// #677 D: без флага long_record (сайт «как в проде», FLAGS_ON=none) запись — как сейчас: предел 5:00, один файл,
// на 5:00 остановка с текстом, никаких частей и подсказки «можете продолжать». Часы записи ускорены в 50 раз.
// Имя *.prod.spec.ts — только проект prod (E2E_MODE=prod, job e2e-prod).
import { expect, test } from "@playwright/test";
import { audioFile } from "./support";
import { fastMicrophone } from "./long-record.mic";

test.beforeAll(async ({ request }) => {
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual([]);
});

test("без флага long_record: запись останавливается на 5:00 и уходит одним файлом", async ({ page }) => {
  await fastMicrophone(page, 50);
  let partCalls = 0;
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === "/api/stories/parts") partCalls++;
  });

  await page.goto("/start");
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E prod 5:00 ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await page.getByRole("link", { name: "Начать: согласие на запись" }).click();
  await page.locator('input[type="file"]').setInputFiles(audioFile("soglasie.wav", 4));
  await page.getByRole("button", { name: "Сохранить согласие" }).click();
  await expect(page.getByText("Согласие записано ✓ Спасибо!")).toBeVisible();
  await page.getByRole("link", { name: "Записать первый рассказ" }).click();

  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Начать запись" }).click();
  await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
  await expect(page.getByText("/ 5:00")).toBeVisible();
  await expect(page.getByTestId("rec-limit")).toHaveCount(0);
  await expect(page.getByTestId("rec-continue")).toHaveCount(0);

  await expect(page.getByText("Прошло 5 минут — запись остановлена. Продолжение можно записать следующим рассказом.")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/Запись готова · 5:[0-2]\d/)).toBeVisible();
  await expect(page.getByText(/Часть \d из/)).toHaveCount(0);
  await expect(page.locator("audio")).toHaveCount(1);

  const created = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/stories");
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  const res = await created;
  expect(res.status()).toBe(201);
  expect(res.request().postDataJSON()).not.toHaveProperty("parts");
  expect(partCalls).toBe(0);
  await expect(page.getByText("Спасибо! Рассказ сохранён.")).toBeVisible();
});
