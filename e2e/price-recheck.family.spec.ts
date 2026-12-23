// П2 (#1762, флаг price_recheck; в e2e включены все): цена изменилась, пока открыт экран оплаты. Телефон 390 px, оплата — демо, семьи
// вымышленные. Две книги начаты по ссылке первой и обе видят скидку на вторую; одну оплатили — у другой на открытом экране «Цена
// изменилась: было 11 920 ₸, стало 14 900 ₸», денег нет; нажали «Оплатить 14 900 ₸» — оплата прошла ровно на эту сумму.
import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });
/** «11 920 ₸» — пробел между тысячами в разметке неразрывный */
const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);

async function newBook(page: Page, who: string, payer?: string): Promise<string> {
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E цена ${who} ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1", ...(payer ? { payer } : {}) },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  return ((await res.json()) as { token: string }).token;
}
async function buy(page: Page, token: string, amount: number) {
  const res = await page.request.post("/api/checkout", { headers: { "x-family-token": token }, data: { plan: "digital-2", idempotencyKey: crypto.randomUUID(), expectKzt: amount } });
  expect(await res.json()).toMatchObject({ status: "paid", amountKzt: amount });
}

test("цена изменилась на открытом экране: показали новую, без согласия не списали, с согласием — ровно её", async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${test.info().project.name === "pixel" ? 92 : 91}` });
  const first = await newBook(page, "А");
  await buy(page, first, 14_900);
  const [other, mine] = [await newBook(page, "Б", first), await newBook(page, "В", first)];

  await page.goto(`/checkout/${mine}?plan=digital-2`);
  await expect(page.getByTestId("checkout-total")).toHaveText(kzt(11_920), { timeout: 20_000 });
  await expect(page.getByTestId("price-changed")).toHaveCount(0);
  await buy(page, other, 11_920); // скидка ушла другой книге

  const pay = page.getByTestId("checkout-pay");
  await pay.click();
  const note = page.getByTestId("price-changed");
  await expect(note).toBeVisible({ timeout: 20_000 });
  await expect(note).toHaveAttribute("data-why", "second_used");
  await expect(note).toContainText(kzt(11_920));
  await expect(note).toContainText(kzt(14_900));
  await expect(page.getByTestId("checkout-total")).toHaveText(kzt(14_900));
  await expect(pay).toHaveText(kzt(14_900));
  expect((await pay.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
  await page.screenshot({ path: `e2e-screens/price-recheck/${test.info().project.name}-changed.jpg`, type: "jpeg", quality: 60, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "прокрутка вбок").toBeLessThanOrEqual(0);

  const sent = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/checkout");
  await pay.click();
  expect(await (await sent).json()).toMatchObject({ status: "paid", amountKzt: 14_900 });
});
