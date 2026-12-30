// 2А (#1910): кому и куда отправить печатную книгу — спрашиваем до оплаты. Без адреса денег не берём, поле с ошибкой в фокусе;
// с адресом — оплачено, в базе только шифртекст. Телефон 390 px, оплата — демо, семья и адрес вымышленные.
import { expect, test } from "@playwright/test";
import { DELIVERY, fillDelivery } from "./delivery";
import { db, must } from "./centers-support";
import { plainDb } from "./plain-db";
import { buyDigital, openPrintPay, tellStories } from "./print-book";
import { familyIdByToken } from "./support";

test.use({ viewport: { width: 390, height: 844 } });

test("печать: адрес до оплаты, в базе — шифртекст; цифровая книга адреса не просит", async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${test.info().project.name === "pixel" ? 112 : 111}` });
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E 2А ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), await res.text()).toBe(201);
  const { token } = (await res.json()) as { token: string };

  await page.goto(`/checkout/${token}?plan=digital-2`);
  await expect(page.getByTestId("checkout-pay")).toBeEnabled();
  await expect(page.getByTestId("delivery")).toHaveCount(0);

  // П4 (флаг print_partners_v1): печать — на экране «Печатная книга», после электронной книги и макета
  await buyDigital(page, token, page.url());
  await tellStories(await familyIdByToken(token));
  await openPrintPay(page, token);
  await expect(page.getByRole("group", { name: "Куда отправить книгу" })).toBeVisible();
  for (const f of ["name", "phone", "address"]) expect((await page.getByTestId(`delivery-${f}`).boundingBox())!.height, f).toBeGreaterThanOrEqual(47.5);
  await expect(page.getByTestId("print-pay-button")).toBeEnabled();
  await expect(async () => {
    await page.getByTestId("print-pay-button").click();
    await expect(page.getByTestId("delivery-name")).toBeFocused({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 }); // до гидрации кнопка ещё не отвечает
  await expect(page.getByRole("alert").filter({ hasText: "куда отправить книгу" })).toBeVisible();
  await expect(page).toHaveURL(/\/print-book\//);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "прокрутка вбок").toBeLessThanOrEqual(0);
  await page.screenshot({ path: `e2e-screens/pechat-adres/${test.info().project.name}.jpg`, type: "jpeg", quality: 60, fullPage: true });

  await fillDelivery(page);
  const sent = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/checkout");
  await page.getByTestId("print-pay-button").click();
  const paid = (await (await sent).json()) as { status: string; orderId: string };
  expect(paid.status).toBe("paid");
  if (plainDb()) return; // kz1: Supabase нет, строку проверяет lib/db/payments/deliveries.test.ts
  const row = await must<{ delivery_enc: string }>("адрес", db().from("print_deliveries").select("delivery_enc").eq("order_id", paid.orderId).single());
  for (const v of Object.values(DELIVERY)) expect(row.delivery_enc).not.toContain(v);
});
