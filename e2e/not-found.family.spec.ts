// #824: своя 404 по-русски вместо чёрной английской — с «К книге», если в пути токен семьи.
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";

test("несуществующая глава семьи → «Такой страницы нет» и «К книге»", async ({ page }) => {
  const token = FIXTURE_FAMILY.access_token;
  await page.goto(`/f/${token}/chapter/nonexistent`);
  await expect(page.getByRole("heading", { name: "Такой страницы нет" })).toBeVisible();
  await expect(page.getByText("This page could not be found")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "К книге" })).toHaveAttribute("href", `/f/${token}`);
  await expect(page.getByRole("link", { name: "На главную" })).toHaveAttribute("href", "/");
});

test("чужой адрес без токена → только «На главную»", async ({ page }) => {
  await page.goto("/net-takoy-stranicy");
  await expect(page.getByRole("heading", { name: "Такой страницы нет" })).toBeVisible();
  await expect(page.getByRole("link", { name: "К книге" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "На главную" })).toBeVisible();
  // Ф1: системные страницы — только по-русски (конкурс окончен): ни подписи, ни заголовка вкладки по-корейски
  await expect(page.getByTestId("lost-page")).not.toContainText(/[\uAC00-\uD7AF]/);
  await expect(page).toHaveTitle(/^[^\uAC00-\uD7AF]*$/);
});
