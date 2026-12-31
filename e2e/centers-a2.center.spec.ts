// А2 (флаг centers_v1, docs/v3/CENTERS.md §6, §8.2, §8.6): решения Данила 24.12 на экранах, на телефоне и планшете.
//   1) печать к записанной книге: центр доплачивает разницу, счёт один на книгу;
//   2) семья любого центра видит печать −15 % без кода;
//   3) общий код АКНЦ — только на /center/aknc; «Перевести на баланс» с запасным PIN не срабатывает.
// Центр, имена и рассказы выдуманы. Код суперадмина и начисление — app/center/balance/flow.test.ts: сотрудников команды здесь нет.
import { expect, test } from "@playwright/test";
import { LIFE_BLOCKS } from "../lib/types";
import { bookFromTablet, pairTablet } from "./centers-books-support";
import { addMember, CENTERS_ON, db, enterByEmail, must, newCenter, tidy } from "./centers-support";
import { buyDigital, openPrintPay, PRINT_STANDARD, tellStories } from "./print-book";
import { adminLogin } from "./support";

test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.101" } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);

test("печать: центр доплачивает разницу, счёт один", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  page.setDefaultTimeout(20_000);
  const run = Date.now().toString(36);
  const org = await newCenter(`Дом печати ${run}`);
  const boss = `a2-${run}@e2e.test`;
  const kiosk = await browser.newContext({ baseURL: baseURL!, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.102" } });
  await pairTablet(kiosk, baseURL!, org);
  const family = await bookFromTablet(kiosk.request, `Пример Доплатин ${run}`, { plan: "center", staff: true, screen: false });
  await kiosk.close();
  const teller = await must<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", family).single());
  await must("рассказы", db().from("stories").insert(LIFE_BLOCKS.map((block) => ({ family_id: family, storyteller_id: teller.id, block, title: "Пример главы", text_ru: "Пример.", status: "ready" }))));

  // купленная и потраченная на эту книгу единица — прямо в базе: покупку и списание проверяют Ц7
  const book = await must<{ id: string }>("книга", db().from("org_books").update({ paid: "spent" }).eq("family_id", family).select("id").single());
  await must("баланс", db().from("orgs").update({ billing: "balance" }).eq("id", org));
  const bill = await must<{ id: string }>(
    "счёт",
    db().from("org_invoices").insert({ org_id: org, lines: [{ sku: "center.book", title: "Книга", qty: 1, unitKzt: 11_920, totalKzt: 11_920 }], total_kzt: 11_920, status: "paid", paid_at: new Date().toISOString(), idem: `e2e:bill:${org}` }).select("id").single(),
  );
  const move = { org_id: org, unit: "book", actor: "e2e", after_available: 0, after_held: 0 };
  await must("покупка", db().from("org_balance_log").insert({ ...move, kind: "purchase", d_available: 1, d_held: 0, after_available: 1, invoice_id: bill.id, idem: `e2e:buy:${org}` }));
  await must("отложили", db().from("org_balance_log").insert({ ...move, kind: "hold", d_available: -1, d_held: 1, after_held: 1, org_book_id: book.id, idem: `e2e:hold:${org}` }));
  await must("списали", db().from("org_balance_log").insert({ ...move, kind: "spend", d_available: 0, d_held: -1, org_book_id: book.id, idem: `e2e:spend:${org}` }));

  await page.goto("/center");
  await enterByEmail(page, boss);
  await expect(page.getByTestId("center-none")).toBeVisible();
  await addMember(org, boss, "manager");
  await page.goto(`/center/books/${family}`);
  await page.getByTestId("print-go").click();
  const add = page.getByTestId("print-add");
  await expect(add).toContainText(kzt(15_980));
  await expect(add).toContainText(kzt(27_900));
  await expect(add).toContainText(kzt(11_920));
  await tidy(page, "a2-print-add");
  const form = page.url();
  await add.locator("button[type=submit]").click();
  await page.waitForURL((u) => u.href !== form);
  await page.goto(form);
  await expect(page.getByTestId("print-add-wait")).toContainText(kzt(15_980));
  await expect(page.getByTestId("print-add")).toHaveCount(0);
  await tidy(page, "a2-print-wait");
  const bills = await must<{ total_kzt: number }[]>("счета", db().from("org_invoices").select("total_kzt").eq("org_id", org).eq("status", "issued"));
  expect(bills).toEqual([{ total_kzt: 15_980 }]);
});

test("семья центра: печать −15 % без кода", async ({ page }) => {
  const run = Date.now().toString(36);
  const org = await newCenter(`Дом чтения ${run}`);
  const res = await page.request.post("/api/families", { multipart: { region: "KZ", name: `Книга семьи E2E А2 ${run}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" } });
  expect(res.status(), await res.text()).toBe(201);
  const { token } = (await res.json()) as { token: string };
  const total = page.getByTestId("checkout-total");
  const printTotal = page.getByTestId("print-total");
  const family = await must<{ id: string }>("книга", db().from("families").select("id").eq("name", `Книга семьи E2E А2 ${run}`).single());
  await page.goto(`/checkout/${token}?plan=digital-2`);
  await expect(total).toHaveText(kzt(14_900));
  // П4 (флаг print_partners_v1): печать — на экране «Печатная книга», после электронной книги и макета
  await buyDigital(page, token, page.url());
  await tellStories(family.id);
  await openPrintPay(page, token);
  await expect(printTotal).toHaveText(kzt(PRINT_STANDARD.first - 14_900));

  await must("пришла от центра", db().from("org_families").insert({ family_id: family.id, org_ref: org }));
  await openPrintPay(page, token);
  // −15 % — от того, что осталось заплатить после зачёта электронной книги
  await expect(printTotal).toHaveText(kzt((PRINT_STANDARD.first - 14_900) * 0.85));
  await expect(page.locator("#print-code")).toHaveValue("");
  await tidy(page, "a2-checkout-print");
  await page.goto(`/checkout/${token}/plan`);
  await expect(page.getByTestId("print-entry")).toContainText(kzt(PRINT_STANDARD.first)); // «от»: скидку назовём на самом экране печати
  await tidy(page, "a2-plan");
});

test("общий код АКНЦ — свой адрес, баланс — кнопка команды", async ({ page }) => {
  await page.goto("/center/aknc");
  await expect(page.getByLabel("PIN центра")).toBeVisible();
  await tidy(page, "a2-aknc-login");

  await adminLogin(page, "/admin");
  await page.goto("/admin/centers/aknc");
  const box = page.getByTestId("admin-center-balance");
  await box.locator("summary").click();
  await tidy(page, "a2-admin-balance");
  await box.getByRole("button").click();
  await page.waitForLoadState("networkidle");
  const aknc = await must<{ billing: string }>("АКНЦ", db().from("orgs").select("billing").eq("id", "aknc").single());
  expect(aknc.billing).toBe("free"); // запасной PIN — не свежий код суперадмина
});
