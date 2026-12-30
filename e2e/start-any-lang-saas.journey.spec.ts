// Л3a (#1321, флаг book_any_lang + start_v3): книга на любых 1–2 языках реестра создаётся с /start. Раньше лист «Книга для
// внуков» давал выбрать, например, «Қазақша | Русский», а POST /api/families отвечал «Выберите, на каких языках будет книга».
// Идёт на втором сайте e2e (проект saas-supabase-js: start_v3 включён; на основном сайте спек себя пропускает).
// Каждая пара: лист → касания по порядку (первый — основной) → скрытое поле book → «Создать книгу» → хаб книги открывается.
// Семьи вымышленные, только в локальной базе e2e.
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, openStartCard } from "./support";

const PAIRS = ["kk,ru", "kk", "en", "ko", "uk,ru", "en,kk", "ru,ko"] as const;

async function anyStartOn(page: Page): Promise<boolean> {
  const h = (await (await page.request.get("/api/health")).json()) as { flags_on?: string[] };
  const on = h.flags_on ?? [];
  return ["start_v3", "design_v3", "book_any_lang"].every((f) => on.includes(f));
}

test.describe("Л3a: /start — книга на любом языке создаётся", () => {
  test.describe.configure({ mode: "serial" });

  for (const pair of PAIRS) {
    test(`книга ${pair}: лист → «Создать книгу» → хаб`, async ({ page }) => {
      test.skip(!(await anyStartOn(page)), "start_v3 / book_any_lang выключены на этом сайте — путь гоняет второй сайт");
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/start?country=KZ");
      await openStartCard(page);
      await page.getByTestId("start-row-book-change").click();
      const sheet = page.getByTestId("sheet-book-any");
      await expect(sheet).toBeVisible();
      // снять выбор по умолчанию, затем касания в порядке пары: первый — основной
      for (const l of ["ru", "kk", "ko", "en", "uk"]) {
        const b = sheet.getByTestId(`book-lang-${l}`);
        if ((await b.getAttribute("aria-pressed")) === "true") await b.click();
      }
      const langs = pair.split(",");
      for (const [i, l] of langs.entries()) {
        await sheet.getByTestId(`book-lang-${l}`).click();
        await expect(sheet.getByTestId(`book-lang-${l}`)).toHaveAttribute("data-order", String(i + 1));
      }
      await page.getByTestId("sheet-book-done").click();
      await expect(page.locator('form input[type=hidden][name="book"]')).toHaveValue(pair);

      await page.getByLabel("Имя, как зовут в семье").fill(`Рассказчик ${pair}`);
      await agreeConsent(page);
      const created = page.waitForResponse((r) => r.url().endsWith("/api/families") && r.request().method() === "POST");
      await page.getByRole("button", { name: "Создать книгу" }).click();
      const res = await created;
      expect(res.status(), `POST /api/families для ${pair}`).toBe(201);
      await expect(page.getByText("Выберите, на каких языках будет книга")).toHaveCount(0);
      // хаб книги открылся — без экрана ошибки и без «лока»
      await expect(page).toHaveURL(/\/f\/[^/?]+/);
      await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
      await expect(page.getByText(/Что-то пошло не так|Ссылка не найдена/)).toHaveCount(0);
    });
  }
});
