// П6 (флаг print_partners_v1): заказ печати на карточке общей очереди (/admin/print/orders/<id>) — общее для сценариев центров и семьи.
import { expect, type Locator, type Page } from "@playwright/test";

const unfold = async (d: Locator) => {
  if (!(await d.evaluate((el) => (el as HTMLDetailsElement).open))) await d.locator("> summary").click();
};

/** Шаг заказа, который печатаем сами (без партнёра): нажать и дождаться нового состояния. */
export async function stepOrder(page: Page, move: string, status: string, fill: Record<string, string> = {}) {
  const step = page.getByTestId(`move-${move}`);
  await expect(step).toHaveCount(1);
  const partners = page.getByTestId("partner-steps").filter({ has: step }); // у заказа есть партнёр: шаг — «Отметить за партнёра»
  if (await partners.count()) await unfold(partners);
  await expect(step).toBeVisible();
  if (await step.evaluate((el) => el.tagName === "DETAILS")) await unfold(step);
  for (const [name, value] of Object.entries(fill)) await step.locator(`[name="${name}"]`).fill(value);
  await step.locator('button[type="submit"]').click();
  await expect(page.getByTestId("order-state")).toHaveAttribute("data-status", status);
}

/** Весь путь от «Оплачен» до «Доставлен» руками команды. */
export async function printOurselves(page: Page) {
  await stepOrder(page, "take", "accepted");
  await stepOrder(page, "file_ok", "file_ok");
  await stepOrder(page, "start_print", "printing");
  await stepOrder(page, "ready", "ready");
  await stepOrder(page, "send", "sent", { tracking: "KZ000000001", carrier: "Почта" });
  await stepOrder(page, "deliver", "delivered");
}
