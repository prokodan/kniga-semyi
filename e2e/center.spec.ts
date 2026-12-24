// Кабинет АКНЦ (I13): вход по PIN центра (А1е: CENTER_PIN, не ADMIN_PIN) → счётчики → семьи → архив (только с archive_consent).
// #201: в кабинете только семьи киоска — семья /start (демо «Семья Ким») здесь не видна.
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY, FIXTURE_KIOSK_FAMILY, FIXTURE_KIOSK_STORYTELLER } from "@/fixtures/sample/family";
import { centerLogin, E2E_ENV } from "./support";

test("кабинет АКНЦ: счётчики, семьи, архив", async ({ page }) => {
  await centerLogin(page);
  for (const tile of ["Минут голоса сохранено", "Старейшин записано", "Глав готово", "Семей через киоск"]) {
    await expect(page.getByText(tile, { exact: true })).toBeVisible();
  }
  await page.goto("/center/families?view=archive");
  await expect(page.getByText("Здесь только семьи, которые дали согласие на хранение записей в архиве АКНЦ.")).toBeVisible();
  await expect(page.getByText(FIXTURE_KIOSK_STORYTELLER.name).first()).toBeVisible();
  await expect(page.getByText(/Семей: [1-9]/)).toBeVisible();
  // У семьи с согласием на архив — кнопка «Открыть книгу»
  await expect(page.getByRole("link", { name: "Открыть книгу" }).first()).toHaveAttribute("href", /^\/book\//);

  await page.goto("/center/families");
  await expect(page.getByText(FIXTURE_KIOSK_FAMILY.name)).toBeVisible();
  await expect(page.getByText(FIXTURE_FAMILY.name)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Семьи сами" })).toHaveCount(0);
});

test("витрина «Архив АКНЦ»: книга, главы, голос; режима показа нет (он в киоске)", async ({ page }) => {
  await centerLogin(page);
  await page.getByRole("link", { name: "Архив АКНЦ" }).click();
  await page.waitForURL(/\/center\/archive/);
  await expect(page.getByRole("heading", { level: 2, name: FIXTURE_KIOSK_STORYTELLER.name })).toBeVisible();
  await expect(page.getByRole("link", { name: "Открыть книгу" }).first()).toBeVisible();
  // U5 → чат 2C-7: семья киоска из seed:fixture — на книжном модуле (book_nav у всех): полка книги, разделы из модели,
  // рассказы — ссылками кабинета. Подробно — e2e/book-module.center.spec.ts.
  const article = page.locator("article").filter({ hasText: FIXTURE_KIOSK_STORYTELLER.name });
  await expect(article.getByTestId("book-shelf")).toBeVisible();
  await expect(article.locator("[data-v2-chapter]").first()).toBeVisible();
  await expect(article.getByRole("link", { name: "Глава RU · KR" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "▶ Режим показа" })).toHaveCount(0);
  // старая ссылка ?show=1 открывает обычную витрину кабинета
  await page.goto("/center/archive?show=1");
  await expect(page.getByRole("link", { name: "Сводка" })).toBeVisible();
});

test("А1е: роли разведены — ADMIN_PIN не открывает кабинет центра, cookie центра не открывает /admin", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/center/aknc"); // А2: форма общего кода АКНЦ; флаг centers_v1 выключен — адрес ведёт на /center
  await page.getByLabel("PIN центра").fill(E2E_ENV.ADMIN_PIN);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page.getByText("PIN не подошёл", { exact: true })).toBeVisible();
  await expect(page.getByText("Минут голоса сохранено", { exact: true })).toHaveCount(0);

  await centerLogin(page);
  await expect(page.getByText("Минут голоса сохранено", { exact: true })).toBeVisible();
  const cookies = (await page.context().cookies()).map((c) => c.name);
  expect(cookies).toContain("ks_center");
  expect(cookies).not.toContain("ks_admin");

  // с cookie центра админка просит свой PIN: ни пульта, ни «Семей»
  await page.goto("/admin/families");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByLabel("PIN администратора")).toBeVisible();
  await expect(page.getByRole("button", { name: "Сбросить фикстуру" })).toHaveCount(0); // шапка «Пульт питча» есть и у экрана PIN
  expect((await page.request.get("/api/admin/ai/summary")).status()).toBe(401);
});
