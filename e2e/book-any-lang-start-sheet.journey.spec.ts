// Л2c (#1336): /start — лист «Книга для внуков»: 1 / 2 касания и превью разворота «Тамырлар | Корни».
// Нужен start_v3, а он включён только на втором сайте e2e (E2E_FLAGS_ON_SQL_OFF) — поэтому только проект saas-supabase-js.
// Р0 (#1760): раньше тест жил в book-any-lang.family.spec.ts и пропускал себя и на iphone, и на pixel — не шёл нигде.
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openStartCard } from "./support";

const WIDTHS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
] as const;
const DIR = "e2e-screens/book-any";

async function shot(page: Page, name: string) {
  mkdirSync(DIR, { recursive: true });
  const w = page.viewportSize()?.width ?? 0;
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${w}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

test("/start: лист «Книга для внуков» — 1 / 2 касания и превью разворота", async ({ page }) => {
  for (const size of WIDTHS) {
    await page.setViewportSize(size);
    await page.goto("/start?country=KZ");
    await openStartCard(page);
    const change = page.getByTestId("start-row-book-change");
    await expect(change, "карточка /start v3 на втором сайте включена").toBeVisible();
    await change.click();
    const sheet = page.getByTestId("sheet-book-any");
    await expect(sheet).toBeVisible();
    // снять всё выбранное по умолчанию, затем kk — основной, ru — второй
    for (const l of ["ru", "en", "kk", "ko", "uk"]) {
      const b = sheet.getByTestId(`book-lang-${l}`);
      if ((await b.getAttribute("aria-pressed")) === "true") await b.click();
    }
    await sheet.getByTestId("book-lang-kk").click();
    await expect(sheet.getByTestId("book-lang-kk")).toHaveAttribute("data-order", "1");
    await expect(sheet.getByTestId("book-preview")).toHaveAttribute("data-mode", "mono");
    await sheet.getByTestId("book-lang-ru").click();
    await expect(sheet.getByTestId("book-lang-ru")).toHaveAttribute("data-order", "2");
    await expect(sheet.getByTestId("book-preview")).toHaveAttribute("data-mode", "spread");
    await expect(sheet.getByTestId("book-preview-title")).toHaveText("Тамырлар | Корни");
    await shot(page, "start-sheet");
    // повторное касание — снять
    await sheet.getByTestId("book-lang-ru").click();
    await expect(sheet.getByTestId("book-lang-ru")).toHaveAttribute("aria-pressed", "false");
    await page.getByTestId("sheet-book-done").click();
    await expect(page.getByTestId("start-row-book-value")).toHaveText("Қазақша");
  }
});
