// Д2d (флаг design_v3 — в обычном e2e включены все флаги): вход в продукт v3 — /start, /login, /account (+ кабинет книги и
// «Безопасность»). Облегчённая шапка (эмблема + «Книга семьи», без разделов сайта), тёмный первый блок + светлые формы, основная
// кнопка — медь, кнопки ≥ 48 px, текст на телефоне ≥ 17 px, без прокрутки вбок — на 390 / 768 / 1440 (проект iphone — WebKit,
// iPhone Safari). Действия и тексты экранов проверяют прежние спеки (accounts, start-v2, consent-v2, cabinet, account-security) и
// опись e2e/ui-inventory. Снимки — e2e-screens/entry-v3/ (артефакт CI kiosk-screens). Почта — выдуманная, своя на прогон.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { agreeConsent, startFormReady } from "./support";

const WIDTHS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
] as const;
const COPPER = "rgb(156, 85, 48)";
const DIR = "e2e-screens/entry-v3";
const stamp = () => `${test.info().project.name}-${Date.now().toString(36)}`;
// свой адрес x-forwarded-for: лимит «кодов на IP в час» общий у всех спеков (сайт за localhost видит один IP)
const IP = () => `198.51.100.${test.info().project.name === "pixel" ? 52 : 51}`;

async function shot(page: Page, name: string) {
  const w = page.viewportSize()?.width ?? 0;
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${w}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

/** Вид v3 экрана входа: каркас, шапка без разделов, медная кнопка, ≥ 48 px, ≥ 17 px на телефоне, без прокрутки вбок. */
async function looksV3(page: Page, primary: Locator | null) {
  await expect(page.locator("html")).toHaveAttribute("data-design", "v3");
  await expect(page.getByTestId("entry-v3")).toBeVisible();
  const header = page.getByTestId("site-header-v3");
  await expect(header).toHaveAttribute("data-variant", "family");
  await expect(header.getByRole("navigation")).toHaveCount(0);
  await expect(header.getByTestId("v3-start")).toHaveCount(0);
  await expect(page.getByTestId("entry-v3-hero")).toHaveCSS("background-color", "rgb(33, 27, 24)");
  expect(await page.locator("h1").evaluate((h) => getComputedStyle(h).fontFamily)).toContain("Cormorant v3");
  if (primary) await expect(primary).toHaveCSS("background-color", COPPER);

  const m = await page.evaluate(() => {
    const main = document.querySelector("main")!;
    const tall = [...main.querySelectorAll<HTMLElement>("button, input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]), select")]
      .filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest(".sr-only"))
      .map((e) => ({ what: e.dataset.testid || e.getAttribute("name") || (e.textContent ?? "").trim().slice(0, 30), h: e.getBoundingClientRect().height }));
    return {
      low: tall.filter((x) => x.h < 47.5),
      font: parseFloat(getComputedStyle(main).fontSize),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  expect(m.low, "кнопки и поля ниже 48 px").toEqual([]);
  expect(m.overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
  if ((page.viewportSize()?.width ?? 0) <= 430) expect(m.font, "текст на телефоне").toBeGreaterThanOrEqual(17);
}

test("вход v3: /start и /login на 390 / 768 / 1440 — шапка семьи, тёмный первый блок, медь, ≥ 48 px", async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": IP() });
  await page.goto("/start?country=KZ");
  test.skip((await page.locator("html").getAttribute("data-design")) !== "v3", "design_v3 выключен — экраны прежние");
  for (const size of WIDTHS) {
    await page.setViewportSize(size);
    await page.goto("/start?country=KZ");
    await startFormReady(page);
    // порядок шагов тот же: 1 → 2 → 3, согласие, «Создать книгу»
    for (const [i, g] of ["1. Кто будет рассказывать", "2. Языки и традиции", "3. Книга"].entries()) {
      await expect(page.getByRole("group", { name: g }), `шаг ${i + 1}`).toBeVisible();
    }
    await expect(page.getByTestId("consent-check")).toBeVisible();
    // #1218: общие компоненты — тоже v3 (радиус карточки 20 px, медь, ink-soft у ссылки на политику)
    await expect(page.getByTestId("consent-check").locator("label")).toHaveCSS("border-top-left-radius", "20px");
    await expect(page.getByTestId("consent-check").locator("input")).toHaveCSS("accent-color", COPPER);
    await expect(page.getByTestId("consent-check").getByRole("link").first()).toHaveCSS("color", COPPER);
    await expect(page.locator("footer a[href^='/legal/privacy']")).toHaveCSS("color", "rgb(74, 64, 58)");
    await page.getByLabel("Имя, как зовут в семье").fill("Анна Ким");
    await agreeConsent(page);
    await looksV3(page, page.getByRole("button", { name: "Создать книгу" }));
    await shot(page, "start");

    await page.goto("/login");
    await looksV3(page, page.getByTestId("auth-send"));
    await shot(page, "login");
  }

  // плашка приглашения центра (/start?center=akcc) — на льне
  await page.goto("/start?country=KZ&center=akcc");
  await expect(page.getByTestId("org-invite")).toHaveCSS("background-color", "rgb(242, 234, 220)");
  await expect(page.getByTestId("org-invite")).toHaveCSS("border-top-left-radius", "20px");

  // шаг кода на телефоне
  await page.setViewportSize(WIDTHS[0]);
  await page.goto("/login");
  await page.getByTestId("auth-email").fill(`v3-${stamp()}@e2e.test`);
  await page.getByTestId("auth-send").click();
  await expect(page.getByTestId("dev-code")).toBeVisible();
  await looksV3(page, page.getByTestId("auth-verify"));
  await shot(page, "login-code");
});

test("вход v3: /account, кабинет книги и «Безопасность» — книги, роли, опасное отдельно", async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": IP() });
  await page.goto("/login");
  test.skip((await page.locator("html").getAttribute("data-design")) !== "v3", "design_v3 выключен — экраны прежние");
  await page.getByTestId("auth-email").fill(`v3acc-${stamp()}@e2e.test`);
  await page.getByTestId("auth-send").click();
  const code = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await page.getByTestId("auth-code").fill(code);
  await page.getByTestId("auth-verify").click();
  await expect(page).toHaveURL(/\/account$/);
  await looksV3(page, page.locator('main a[href="/start"]').first());
  await shot(page, "account-empty");

  // вошли — /start без шага почты, книга сразу в аккаунте
  const title = `Книга v3 ${stamp()}`;
  await page.goto("/start?country=KZ");
  await startFormReady(page);
  await expect(page.getByTestId("start-signed-in")).toBeVisible();
  await page.getByLabel("Имя, как зовут в семье").fill("Анна");
  await page.getByLabel("Как назовём книгу?").fill(title);
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page).toHaveURL(/\/f\//);

  // #1218: «Сообщить о проблеме» — вид v3 и на странице книги (она ещё в прежнем каркасе), действия те же
  const report = page.getByTestId("feedback-open");
  await expect(report).toHaveCSS("border-top-color", "rgb(43, 36, 32)");
  await report.click();
  await expect(page.getByTestId("feedback-send")).toHaveCSS("background-color", COPPER);

  for (const size of WIDTHS) {
    await page.setViewportSize(size);
    await page.goto("/account");
    const book = page.getByTestId("account-books").locator("li", { hasText: title });
    await expect(book.getByTestId("account-book-role")).toHaveAttribute("data-role", "owner");
    await looksV3(page, book.getByTestId("account-book-open"));
    for (const id of ["account-invite-code", "account-book-settings", "account-new-book", "account-security", "account-logout"]) {
      await expect(page.getByTestId(id).first(), id).toBeVisible();
    }
    await shot(page, "account");

    await book.getByTestId("account-book-settings").click();
    await expect(page.getByTestId("book-cabinet")).toBeVisible();
    // удаление — отдельной рамкой danger и красным заголовком
    await expect(page.getByRole("heading", { name: "Удаление книги" })).toHaveCSS("color", "rgb(180, 35, 24)");
    await looksV3(page, page.getByTestId("invite-send"));
    await shot(page, "account-book");

    await page.goto("/account/security");
    await expect(page.getByTestId("logout-all")).toHaveCSS("color", "rgb(180, 35, 24)");
    await looksV3(page, null);
    await shot(page, "account-security");
  }
});
