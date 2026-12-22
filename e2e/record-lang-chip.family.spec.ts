// Л2f (#1297, флаги lang_live + design_v3 + spoken_kk — в обычном e2e включены все): чип «Вопросы: <язык> ▾» на экране записи.
// Семья с согласием и «по-русски, с казахскими словами» (RU + KZ) → экран записи → чип → лист «На каком языке спрашивать?» →
// «По-казахски» → чип показывает казахский → «Пропустить» → следующий вопрос — на казахском. В листе у языка без готового клипа —
// пометка «вопросы будут текстом». Юнит-тесты чипа и e2e шапки — Л1d; здесь — экран записи целиком.
// З1 (решение Данила 20.12, флаг interview_lang_full): экран рассказчика — на языке рассказа: после «По-казахски» подписи
// экрана (чип, «Пропустить») — по-казахски.
import { expect, test } from "@playwright/test";
import { startFirstStory } from "./support";

test("экран записи: чип «Вопросы» → «По-казахски» → выбор сохранён", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  // семья с согласием — тем же запросом, что отправляет /start (multipart: spoken, book, packs, consent)
  const res = await page.request.post("/api/families", {
    multipart: {
      region: "KZ",
      name: `Книга семьи E2E lang-chip ${Date.now().toString(36)}`,
      storytellerName: "Бабушка Мария",
      packs: "kz",
      spoken: "ru,kk",
      book: "ru,kk",
      consent: "1",
    },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const { url } = (await res.json()) as { url: string };

  await page.goto(url);
  await startFirstStory(page);
  await page.waitForURL(/\/record\//);

  const chip = page.getByTestId("record-lang-chip");
  await expect(chip).toBeVisible({ timeout: 30_000 });
  await expect(chip).toHaveAttribute("data-lang", "ru");
  await expect(page.getByTestId("record-lang-chip-value")).toHaveText("Вопросы: русский");
  expect((await chip.boundingBox())!.height, "чип ≥ 48 px").toBeGreaterThanOrEqual(47.5);

  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible();
  const first = (await heading.textContent())?.trim() ?? "";
  expect(first).not.toBe("");

  // лист: у казахского нет готового клипа голоса (или есть ▶) — в обоих случаях строка видна; без клипа — «вопросы будут текстом»
  await page.waitForLoadState("networkidle").catch(() => undefined);
  const sheet = page.locator('[data-testid="sheet-question-lang"][data-open="true"]');
  await expect(async () => {
    await chip.click();
    await expect(sheet).toHaveCount(1, { timeout: 2000 });
  }).toPass({ timeout: 20_000 });
  await expect(sheet.getByRole("heading", { name: "На каком языке спрашивать?" })).toBeVisible();
  const kkRow = sheet.getByTestId("sheet-question-lang-list-kk");
  await expect(kkRow).toBeVisible();
  const textOnly = sheet.getByTestId("sheet-question-lang-list-text-kk");
  if (await textOnly.count()) await expect(textOnly).toHaveText("вопросы будут текстом");
  else await expect(sheet.getByTestId("sheet-question-lang-list-play-kk")).toBeVisible();

  // «По-казахски» → сохранено, чип показывает казахский, страница не перезагружена
  await page.evaluate(() => ((window as unknown as { __noReload: number }).__noReload = 1));
  await kkRow.click();
  await expect(page.getByTestId("sheet-question-lang-status")).toHaveText("", { timeout: 20_000 }); // «Сохраняем…» ушло, ошибки нет
  await expect(page.getByTestId("record-lang-chip-value")).toHaveText("Сұрақтар: қазақ тілі", { timeout: 20_000 }); // З1: экран — по-казахски
  await expect(chip).toHaveAttribute("data-lang", "kk");
  expect(await page.evaluate(() => (window as unknown as { __noReload?: number }).__noReload)).toBe(1);
  await sheet.getByTestId("sheet-question-lang-done").click();
  await expect(sheet).toHaveCount(0);

  // записанное и вопрос на экране не сбрасываются
  await expect(heading).toHaveText(first);
  await page.getByTestId("record-skip").click(); // З1: подпись — на языке рассказа
  await expect(heading).not.toHaveText(first, { timeout: 30_000 });

  // выбор сохранён на сервере: после перезагрузки чип по-прежнему «казахский», у вопроса есть казахская строка
  // (текст перевода в mock-режиме не проверяем — это отдельный конвейер; здесь — сам экран записи)
  await page.reload();
  await expect(page.getByTestId("record-lang-chip")).toHaveAttribute("data-lang", "kk", { timeout: 30_000 });
  await expect(page.getByTestId("record-lang-chip-value")).toHaveText("Сұрақтар: қазақ тілі");
});
