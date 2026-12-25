// I1 (#1166, флаг i18n_v1 — в e2e включены все флаги): язык интерфейса. Браузер по-английски (Accept-Language en-US) —
// /start по-английски проходит до страницы книги; переключатель в шапке сайта меняет язык и запоминает его (cookie ui_locale).
// Текст согласия — юридический и пока только по-русски (agreeConsent ищет его по-русски), рядом — пометка по-английски.
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, openSiteMenu, startFormReady } from "./support";

const SIZE = { width: 390, height: 844 } as const;

/** Л1d (флаг lang_live): в шапке — кнопка с листом «Язык сайта» вместо выпадающего списка; без флага — select, как раньше. */
async function pickSiteLocale(page: Page, locale: string) {
  const sw = page.getByTestId("locale-switcher").filter({ visible: true });
  if ((await sw.evaluate((e) => e.tagName)) === "SELECT") return sw.selectOption(locale);
  await sw.click();
  const sheet = page.locator('[data-testid="sheet-site-lang"][data-open="true"]'); // переключателей в DOM два — открыт один
  await sheet.getByTestId(`sheet-site-lang-list-${locale}`).click();
  await sheet.getByTestId("sheet-site-lang-done").click();
}

test.describe("браузер по-английски", () => {
  test.use({ locale: "en-US" });

  test("/start на en проходит до книги", async ({ page }) => {
    await page.setViewportSize(SIZE);
    await page.goto("/start?country=KZ");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "Let's create your book" })).toBeVisible();
    await expect(page.getByRole("group", { name: "1. Who will be telling the stories" })).toBeVisible();
    await expect(page.getByRole("group", { name: "2. Languages and traditions" })).toBeVisible();
    await expect(page.getByRole("group", { name: "3. The book" })).toBeVisible();
    await startFormReady(page);

    await page.getByLabel("Name, as the family calls them").fill("Maria Ivanova");
    // Л8b (A-06, #1399): подсказка названия — на основном языке книги, не интерфейса: книга по умолчанию русская
    await expect(page.getByLabel("What shall we call the book?")).toHaveValue("Maria Ivanova — книга семьи");
    await page.getByRole("checkbox", { name: "Kazakh" }).check();
    await expect(page.getByTestId("start-summary")).toHaveText("Stories: in Russian · Book: Russian and Kazakh");
    await expect(page.getByText("The consent text is legally binding in Russian")).toBeVisible();
    // на экране /start по-английски не осталось русских подписей, кроме текста согласия и ссылки на документ
    const visible = await page.locator("main").evaluate((m) => {
      const consent = m.querySelector("[data-testid=consent-check]");
      const walker = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
      const out: string[] = [];
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (consent?.contains(n) || n.parentElement?.closest("#consent-hint, [data-testid=locale-switcher], [data-locale-live]")) continue;
        if (/[А-Яа-яЁё]/.test(n.textContent ?? "")) out.push((n.textContent ?? "").trim());
      }
      return out;
    });
    expect(visible).toEqual([]);

    await agreeConsent(page);
    await page.getByRole("button", { name: "Create the book" }).click();
    await expect(page.getByRole("heading", { name: "Book created ✓" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Maria Ivanova — книга семьи" })).toBeVisible();
    await expect(page.getByTestId("continue-record")).toHaveText("Record the first story");
    // П1 (флаг narrator_link): две подписанные ссылки вместо одной
    await expect(page.getByRole("button", { name: "Send to the storyteller" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Send to relatives" })).toBeVisible();
  });
});

test("переключатель в шапке: русский по умолчанию → English, выбор запоминается", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.getByRole("link", { name: "Создать книгу семьи" }).first()).toBeVisible();
  await openSiteMenu(page); // design_v3 на телефоне: переключатель — в меню шапки
  const sw = page.getByTestId("locale-switcher").filter({ visible: true });
  expect((await sw.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
  await pickSiteLocale(page, "en");
  await expect(page.getByRole("link", { name: "Create a family book" }).first()).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect((await page.context().cookies()).find((c) => c.name === "ui_locale")?.value).toBe("en");

  await page.goto("/pricing");
  await expect(page.getByRole("heading", { name: "Pay once — the book stays with you forever", level: 1 })).toBeVisible();
  await openSiteMenu(page);
  await pickSiteLocale(page, "ru");
  await expect(page.getByRole("heading", { name: "Платите один раз — книга остаётся навсегда", level: 1 })).toBeVisible();
});
