// П6 (#2167): флаг print_partners_v1 выключен (как в Production) — прежняя очередь печати без следов новой.
import { expect, test } from "@playwright/test";
import { adminLogin } from "./support";

test("print_partners_v1 выключен: в прежней очереди нет ссылок на новую", async ({ page }) => {
  await adminLogin(page, "/admin");
  await page.goto("/admin/centers/print");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator('main a[href^="/admin/print"]')).toHaveCount(0);
});
