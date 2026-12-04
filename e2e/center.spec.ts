// Кабинет АКНЦ (I13): вход по ADMIN_PIN → счётчики → семьи → архив (только с archive_consent).
// #201: в кабинете только семьи киоска — семья /start (демо «Семья Ким») здесь не видна.
import { expect, test } from "@playwright/test";
import { DEMO_FAMILY, DEMO_KIOSK_FAMILY, DEMO_KIOSK_STORYTELLER } from "@/fixtures/demo/family";
import { E2E_ENV, adminLogin } from "./support";

test("кабинет АКНЦ: счётчики, семьи, архив", async ({ page }) => {
  await adminLogin(page, "/center");
  for (const tile of ["Минут голоса сохранено", "Старейшин записано", "Глав готово", "Семей через киоск"]) {
    await expect(page.getByText(tile, { exact: true })).toBeVisible();
  }
  await page.goto("/center/families?view=archive");
  await expect(page.getByText("Здесь только семьи, которые дали согласие на хранение записей в архиве АКНЦ.")).toBeVisible();
  await expect(page.getByText(DEMO_KIOSK_STORYTELLER.name).first()).toBeVisible();
  await expect(page.getByText(/Семей: [1-9]/)).toBeVisible();
  // У семьи с согласием на архив — кнопка «Открыть книгу»
  await expect(page.getByRole("link", { name: "Открыть книгу" }).first()).toHaveAttribute("href", /^\/book\//);

  await page.goto("/center/families");
  await expect(page.getByText(DEMO_KIOSK_FAMILY.name)).toBeVisible();
  await expect(page.getByText(DEMO_FAMILY.name)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Семьи сами" })).toHaveCount(0);
});

test("витрина «Архив АКНЦ»: книга, главы, голос; режима показа нет (он в киоске)", async ({ page }) => {
  await adminLogin(page, "/center");
  await page.getByRole("link", { name: "Архив АКНЦ" }).click();
  await page.waitForURL(/\/center\/archive/);
  await expect(page.getByRole("heading", { level: 2, name: DEMO_KIOSK_STORYTELLER.name })).toBeVisible();
  await expect(page.getByRole("link", { name: "Открыть книгу" }).first()).toBeVisible();
  // U5: в этом прогоне включены все флаги — семья киоска на книжном модуле (book_assembler + book_nav): главы из модели
  // книги (components/book), раскрываются на месте, рассказы раздела — ссылками кабинета (с токеном, вход по PIN).
  // Прежняя витрина (глава = рассказ, «Глава RU · KR») — e2e/kiosk-v2.prod.spec.ts.
  const article = page.locator("article").filter({ hasText: DEMO_KIOSK_STORYTELLER.name });
  await expect(article.getByTestId("book-shelf")).toBeVisible();
  await expect(article).toContainText("книга 2.0");
  const first = article.locator("[data-v2-chapter]").first();
  await expect(first).toBeVisible();
  await first.locator("summary").click();
  await expect(first.locator('a[href^="/chapter/"]').first()).toHaveAttribute("href", /^\/chapter\/.+\?token=/);
  // центр только читает: «поправить» и «Решения» — у семьи
  await expect(first).not.toContainText("поправить имена и даты");
  await expect(page.getByRole("link", { name: "Рассказ RU · KR" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "▶ Режим показа" })).toHaveCount(0);
  // старая ссылка ?show=1 открывает обычную витрину кабинета
  await page.goto("/center/archive?show=1");
  await expect(page.getByRole("link", { name: "Сводка" })).toBeVisible();
});

test("U5: карточки семей и сводка — книга 2.0 из модели; древо в кабинете только для чтения", async ({ page }) => {
  await adminLogin(page, "/center");
  await expect(page.locator("[data-v2-totals]")).toBeVisible();
  await page.goto("/center/families");
  const card = page.getByRole("listitem").filter({ hasText: DEMO_KIOSK_FAMILY.name });
  await expect(card.locator("[data-book-module]")).toContainText("книга 2.0");

  await page.goto(`/center/tree/${DEMO_KIOSK_FAMILY.id}`);
  await expect(page.getByRole("heading", { name: "Древо семьи" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Добавить человека" })).toHaveCount(0);
  await expect(page.getByTestId("photo-input")).toHaveCount(0);
  await expect(page.getByTestId("record-story")).toHaveCount(0);
});

test("U5: архив киоска на модуле — главы v2 из модели, без токенов, ссылок на семью и голоса", async ({ page }) => {
  await page.goto("/kiosk");
  const pin = page.getByLabel("PIN волонтёра");
  if (await pin.isVisible().catch(() => false)) {
    await pin.fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
  }
  await page.goto("/kiosk/archive");
  await expect(page.getByRole("heading", { name: "Архив" })).toBeVisible();
  const family = page.getByRole("listitem").filter({ hasText: DEMO_KIOSK_STORYTELLER.name }).first();
  await expect(family).toBeVisible();
  expect(await page.content()).not.toContain(DEMO_KIOSK_FAMILY.access_token);
  const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
  for (const h of hrefs) expect(h, h).not.toMatch(/token=|\/listen\/|^\/f\/|^\/book\/|^\/chapter\//);
  await expect(page.locator("audio")).toHaveCount(0);
  await page.getByRole("link", { name: "▶ Показ" }).click();
  await page.waitForURL(/\/kiosk\/archive\/show/);
  await expect(page.getByText(/\d+ из \d+/)).toBeVisible();
  expect(await page.content()).not.toContain(DEMO_KIOSK_FAMILY.access_token);
  await expect(page.locator("audio")).toHaveCount(0);
});

