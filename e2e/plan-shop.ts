// 2А (#1918): «Тариф и покупки» — версия книги показана один раз: карточкой, если у книги есть версии (флаг book_editions),
// иначе строкой тарифа. Помощник отдаёт карточку или строку и её кнопку, чтобы сценарии не знали, что из двух на экране.
import { expect, type Locator, type Page } from "@playwright/test";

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

/** П1 (флаг pay_one_screen): на оплате печать, коды и «скоро» свёрнуты, пока книга не куплена. Без флага или после покупки блоков нет. */
export async function openFold(page: Page, id: "print" | "codes" | "more"): Promise<void> {
  await expect(page.getByTestId("checkout-pay").or(page.getByTestId("checkout-owned")).first()).toBeVisible();
  const fold = page.getByTestId(`checkout-fold-${id}`);
  if (!(await fold.count()) || (await fold.getAttribute("open")) !== null) return;
  // force: пока скрипты придержаны (typedEarly), кадров может не быть, и обычный клик ждёт «неподвижности» до таймаута теста.
  // Что клик дошёл и блок открылся — проверяем сами.
  await fold.locator("summary").click({ force: true });
  await expect(fold).toHaveAttribute("open", "");
}

/** Поле промокода на оплате: свёрнутый блок кодов или строка «Есть промокод?» — что есть на экране. */
export async function openPromo(page: Page): Promise<void> {
  await openFold(page, "codes");
  const row = page.getByTestId("promo-open");
  if (await row.count()) await row.click();
  await expect(page.locator("#promo-code")).toBeVisible();
}
