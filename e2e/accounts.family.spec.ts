// S1б (флаг accounts_v1): вход по коду на почту, кабинет, почта на /start, «Сделать меня владельцем», гостевая ссылка.
// Письма — адаптер dev (E2E_ENV.MAIL_MODE): код виден на экране входа (data-testid="dev-code"), как на staging.
// Почты — выдуманные, своя на каждый прогон и проект: лимиты (5 кодов на почту в час) не мешают повторам.
import { expect, test, type Page } from "@playwright/test";
import { hashToken } from "../lib/db/token-core";
import { db, must } from "./centers-support";
import { agreeConsent, E2E_ENV, skipOwnerEmail } from "./support";
import { enterCode } from "./auth-code";

const email = (tag: string) => `${tag}-${test.info().project.name}-${Date.now().toString(36)}@e2e.test`;

/** Экран кода: взять код из подсказки тестового сайта и войти. */
async function enterDevCode(page: Page) {
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  const code = ((await hint.locator("strong").textContent()) ?? "").trim();
  expect(code).toMatch(/^\d{6}$/);
  await enterCode(page, code);
}

async function createBook(page: Page, title: string, ownerEmail: string | null) {
  await page.goto("/start?country=KZ");
  await page.getByLabel("Имя, как зовут в семье").fill("Анна");
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  if (ownerEmail) await page.getByTestId("start-email").fill(ownerEmail);
  else await skipOwnerEmail(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
}

test("вход по коду: /login → код → кабинет → выход", async ({ page }) => {
  const me = email("login");
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login\?next=%2Faccount/);
  await expect(page.getByRole("heading", { name: "Вход" })).toBeVisible();

  await page.getByTestId("auth-email").fill(me);
  await page.getByTestId("auth-send").click();
  // неверный код — «осталось попыток», верный — вход
  const hint = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  if (hint !== "000000") {
    await enterCode(page, "000000");
    await expect(page.getByText("Код не подошёл. Осталось попыток: 4.")).toBeVisible();
  }
  await enterDevCode(page);

  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { name: "Мои книги" })).toBeVisible();
  await expect(page.getByTestId("account-email")).toContainText("l•••@e•••.test");
  await expect(page.getByText("Здесь будут ваши книги.")).toBeVisible();
  // почта целиком на странице не показывается
  expect(await page.content()).not.toContain(me);

  // cookie сессии — HttpOnly, SameSite=Lax, без Domain
  const c = (await page.context().cookies()).find((x) => x.name === "ks_session");
  expect(c?.httpOnly).toBe(true);
  expect(c?.sameSite).toBe("Lax");

  // #1928: без связи «Выйти» не уводит со страницы и говорит, что выход не удался; связь вернулась — выходит
  await page.route("**/api/auth/logout", (r) => r.abort("internetdisconnected"));
  await page.getByTestId("account-logout").click();
  await expect(page.getByTestId("logout-fail")).toHaveText("Выйти не получилось. Проверьте интернет и попробуйте ещё раз.");
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByTestId("account-logout")).toBeEnabled();
  await page.unroute("**/api/auth/logout");

  await page.getByTestId("account-logout").click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
});

test("/start с почтой: код сразу после создания → владелец; гостевая ссылка работает и видит «появился владелец»", async ({ page, browser }) => {
  const me = email("owner");
  const title = `Книга владельца ${Date.now().toString(36)}`;
  await createBook(page, title, me);
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
  await enterDevCode(page);
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+\?new=1/);
  const token = new URL(page.url()).pathname.split("/").pop()!;
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  // владельцу полоски нет
  await expect(page.getByTestId("owner-banner-claim")).toHaveCount(0);
  await expect(page.getByTestId("owner-banner-notice")).toHaveCount(0);

  await page.goto("/account");
  const books = page.getByTestId("account-books");
  await expect(books.getByText(title)).toBeVisible();
  await expect(books.getByText("Вы — владелец")).toBeVisible();
  await books.getByRole("link", { name: "Открыть книгу" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();

  // родственник по ссылке (другой браузер, без входа): книга открывается как раньше, видно «появился владелец»
  const guest = await browser.newContext();
  const g = await guest.newPage();
  await g.goto(`/f/${token}`);
  await expect(g.getByRole("heading", { name: title })).toBeVisible();
  await expect(g.getByTestId("owner-banner-notice")).toContainText("o•••@e•••.test");
  await g.goto(`/account/claim/${token}`);
  await expect(g.getByTestId("claim-has-owner")).toBeVisible();

  // #1975: ссылку заменили — старая «Сделать меня владельцем» говорит то же, что и остальные страницы книги
  await must("отозвать ссылку", db().from("family_tokens").update({ revoked_at: new Date().toISOString() }).eq("token_hash", hashToken(token, E2E_ENV.TOKEN_PEPPER)));
  await g.goto(`/account/claim/${token}`);
  await expect(g.locator("[data-link=revoked]")).toBeVisible();
  await guest.close();
});

test("«Позже» на /start → на странице книги «Сделать меня владельцем» → кабинет", async ({ page }) => {
  const title = `Книга без почты ${Date.now().toString(36)}`;
  await createBook(page, title, null);
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;

  const banner = page.getByTestId("owner-banner-claim");
  await expect(banner).toBeVisible();
  await banner.getByRole("link", { name: "Сделать меня владельцем" }).click();
  await expect(page).toHaveURL(new RegExp(`/account/claim/${token}$`));
  await page.getByTestId("auth-email").fill(email("claim"));
  await page.getByTestId("auth-send").click();
  await enterDevCode(page);

  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByTestId("account-books").getByText(title)).toBeVisible();
  await page.goto(`/f/${token}`);
  await expect(page.getByTestId("owner-banner-claim")).toHaveCount(0);
});

test("согласие на /start по-прежнему обязательно, почта не уходит в запрос создания книги", async ({ page }) => {
  await page.goto("/start?country=KZ");
  await page.getByLabel("Имя, как зовут в семье").fill("Анна");
  const me = email("nopd");
  await page.getByTestId("start-email").fill(me);
  await expect(page.getByRole("button", { name: "Создать книгу" })).toBeDisabled();
  await agreeConsent(page); // жмёт «Позже» — поле прячется
  await expect(page.getByTestId("start-email-skipped")).toBeVisible();
  await page.getByRole("button", { name: "Указать сейчас" }).click();
  await page.getByTestId("start-email").fill(me);
  const [req] = await Promise.all([
    page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/families"),
    page.getByRole("button", { name: "Создать книгу" }).click(),
  ]);
  expect(req.postDataBuffer()?.toString("utf8") ?? "").not.toContain(me);
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
});
