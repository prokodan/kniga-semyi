// 2А (#1918): «Тариф и покупки» — версия книги показана один раз: карточкой, если у книги есть версии (флаг book_editions),
// иначе строкой тарифа. Помощник отдаёт карточку или строку и её кнопку, чтобы сценарии не знали, что из двух на экране.
import type { Locator, Page } from "@playwright/test";

const EDITION: Readonly<Record<string, string>> = { "digital-1": "short", "digital-2": "standard", "digital-3": "full" };

export function planOffer(page: Page, plan: string): { row: Locator; cta: Locator } {
  const row = page.locator(`[data-testid="shop-row"][data-row="${plan}"]`);
  const edition = EDITION[plan];
  if (!edition) return { row, cta: row.getByTestId("shop-cta") };
  return {
    row: page.getByTestId(`edition-card-${edition}`).or(row),
    cta: page.getByTestId(`edition-choose-${edition}`).or(row.getByTestId("shop-cta")),
  };
}
