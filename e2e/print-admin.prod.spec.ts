// П3 (#2163): флаг print_partners_v1 выключен (как в Production) — админки печати у партнёров нет ни для кого.
import { expect, test } from "@playwright/test";
import { adminLogin } from "./support";

const ID = "00000000-0000-4000-8000-000000000001";

test("print_partners_v1 выключен: /admin/print и файлы заказов — 404", async ({ page }) => {
  await adminLogin(page, "/admin");
  for (const path of ["/admin/print", "/admin/print/partners", `/admin/print/partners/${ID}`, "/admin/print/prices", "/admin/print/prices/rule?scope=family&country=KZ&kind=standard", `/admin/print/orders/${ID}`]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
  }
  expect((await page.request.get(`/api/admin/print/${ID}/file/block`)).status()).toBe(404);
});
