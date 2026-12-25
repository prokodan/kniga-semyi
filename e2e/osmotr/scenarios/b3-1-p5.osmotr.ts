// Б3-1, область 5: сценарии, исправленные после первого прогона.
import type { Page } from "@playwright/test";
import { kzt, labs, newBook, orders, pay, readyStories, refund, seen, signedIn, type Family } from "../b31";
import { expect, osmotr } from "../stand";
import { fillDelivery } from "../../delivery";

const total = (p: Page) => p.getByTestId("checkout-total");
const buy = async (p: Page, f: Family, plan: string, sum: number) => {
  await p.goto(`/checkout/${f.token}?plan=${plan}`);
  await expect(total(p)).toHaveText(kzt(sum));
  const n = (await orders(f)).length;
  await fillDelivery(p);
  await p.getByTestId("checkout-pay").click();
  await expect.poll(async () => (await orders(f)).filter((o) => o.status === "paid").length, { timeout: 30_000 }).toBe(n + 1);
  expect((await orders(f)).at(-1)!.amount_kzt, "сумма заказа").toBe(sum);
  await p.waitForLoadState();
  await p.waitForTimeout(1_500);
};
const plan = (p: Page, f: Family) => p.goto(`/checkout/${f.token}/plan`);

osmotr("5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий", { role: "семья", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "без входа" });
  await osm.check("Подарок без входа: зовут войти", async () => { await page.goto(`/checkout/${f.token}/gift`); await expect(page.locator("main")).toContainText(/после входа по почте/); const act = page.getByTestId("gift-activate"); if (await act.count()) await expect(act).toBeDisabled(); });
  await osm.check("Код без входа: подарок не активируется", async () => {
    await page.locator("main input").first().fill("AAAA-BBBB-CCCC");
    await page.getByRole("button", { name: "Проверить" }).first().click();
    await page.waitForTimeout(2_000);
    osm.note((await seen(page)).slice(0, 500));
    await expect(page.getByTestId("gift-activate")).toBeDisabled();
    expect(await orders(f)).toHaveLength(0);
  });
  await labs(f, ["!promo_v1"]);
  await osm.check("Промокоды выключены: строки нет, оплата идёт", async () => { await page.goto("/checkout/promo/NOPE0000"); await page.goto(`/checkout/${f.token}?plan=digital-2`); await expect(total(page)).toHaveText(kzt(14_900)); await expect(page.getByTestId("promo-open")).toHaveCount(0); await expect(page.getByTestId("promo-row")).toHaveCount(0); });
  await osm.step("Оплатил без промокода", () => buy(page, f, "digital-2", 14_900));
  const g = await newBook(osm, page, { what: "без версий" });
  await labs(g, ["!book_editions"]);
  await osm.check("Версии выключены: карточек нет", async () => { await page.goto(`/checkout/${g.token}`); await expect(total(page)).toBeVisible(); await expect(page.getByTestId("edition-compare")).toHaveCount(0); });
  await osm.check("Тариф без карточек версий", async () => { await plan(page, g); await expect(page.getByTestId("shop-editions")).toHaveCount(0); });
});

osmotr("5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки · ещё раз", { role: "владелец", timeoutMin: 8 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "возвраты" });
  await osm.step("«Покупки» до первой оплаты", async () => { await own.goto("/account/orders"); await expect(own.getByTestId("orders-empty")).toBeVisible(); }, { page: own });
  await pay(own, f, "digital-2");
  const cabinet = () => own.goto(`/account/books/${f.familyId}`);
  await osm.check("Без причины заявка не уходит", async () => { await cabinet(); await own.getByTestId("refund-open").first().click(); await own.getByTestId("refund-send").first().click(); await own.waitForTimeout(1_500); await expect(own.getByTestId("refund-requested")).toHaveCount(0); await expect(own.getByTestId("refund-reason").first()).toBeVisible(); }, { page: own });
  await osm.step("С причиной заявка ушла", async () => { await own.getByTestId("refund-reason").first().selectOption({ index: 1 }); await own.getByTestId("refund-send").first().click(); await expect(own.getByTestId("refund-requested").first()).toBeVisible({ timeout: 20_000 }); }, { page: own });
  const team = await osm.person();
  const [book] = await orders(f);
  await osm.step("Команда вернула 5 000 ₸", async () => { const r = await refund(team, book!, { amount: 5_000 }); osm.note(r); expect(r).toContain("5000 ₸ из 14900 ₸"); }, { page: team });
  await osm.check("Больше остатка вернуть нельзя", async () => { const r = await refund(team, book!, { amount: 9_900 }).catch((e: Error) => `форма не пустила: ${e.message.slice(0, 80)}`); osm.note(r); const [now] = await orders(f); expect(now!.status).toBe("partially_refunded"); expect(now!.refunded_kzt).toBe(5_000); }, { page: team });
  await osm.check("У семьи «возвращена часть», книга открыта", async () => { await cabinet(); await expect(own.getByTestId("order").first()).toContainText(/част/i); await plan(own, f); osm.note((await seen(own)).slice(0, 400)); await expect(own.getByTestId("edition-choose-standard")).toHaveCount(0); }, { page: own });
  await readyStories(f, 14); // сказка открывается с 12 историй
  const buyTale = await own.request.post("/api/extras/tale", { headers: { "x-family-token": f.token }, data: { action: "buy", kind: "tale2" } });
  osm.note(`покупка сказки: ${buyTale.status()} ${(await buyTale.text()).slice(0, 160)}`);
  const tale = (await orders(f)).at(-1)!;
  await osm.check("Возврат сказки 6 900 ₸, книга осталась", async () => { expect(tale.amount_kzt).toBe(6_900); const r = await refund(team, tale); osm.note(r); await cabinet(); await expect(own.locator(`[data-testid="order"][data-order="${tale.number}"]`)).toContainText(/возвращен/i); await plan(own, f); await expect(own.getByTestId("edition-choose-standard")).toHaveCount(0); await expect(own.locator("#tale")).toContainText(/6\s900/); }, { page: own });
});

osmotr("5-50 Зачтённую книгу вернуть нельзя", { role: "команда", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "зачёт" });
  await pay(page, f, "digital-2");
  await pay(page, f, "print-1");
  const team = await osm.person();
  const [book, print] = await orders(f);
  await osm.check("Какие формы возврата видит команда", async () => { await refund(team, book!).then((r) => osm.note(`форма Стандарта есть: ${r}`)).catch(() => osm.note("формы возврата Стандарта на карточке нет, пока оплачена печать")); await expect(team.locator("summary", { hasText: `Вернуть заказ № ${print!.number}` })).toHaveCount(1); expect((await orders(f))[0]!.status).toBe("paid"); }, { page: team });
  await osm.step("Возврат Стандарта: отказ с номером печати", async () => { const r = await refund(team, book!, { via: print! }); osm.note(r); expect(r).toMatch(/зачтена в заказе/); expect((await orders(f))[0]!.status).toBe("paid"); }, { page: team });
});

osmotr("5-55 Докупить язык: 4 900 ₸ и заказ в «Покупках»", { role: "владелец", timeoutMin: 5 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "язык" });
  await readyStories(f, 3); // до первой главы язык меняют бесплатно, платная кнопка появляется после неё
  await pay(own, f, "digital-1");
  await osm.step("Экран языка", async () => { await plan(own, f); await own.locator("#langs").getByTestId("shop-cta").first().click(); await own.waitForURL(/\/lang\?add=/); await expect(own.getByTestId("lang-pay")).toContainText(/4\s900/); }, { page: own });
  await osm.step("Заплатил 4 900 ₸", async () => { await own.getByRole("checkbox").first().check(); await own.getByTestId("lang-pay").click(); await expect.poll(async () => (await orders(f)).map((o) => o.amount_kzt), { timeout: 40_000 }).toEqual([12_900, 4_900]); await own.waitForTimeout(1_500); }, { page: own });
  await osm.check("Заказ виден в «Покупках»", async () => { await own.goto("/account/orders"); await expect(own.locator("main")).toContainText(/4\s900/); }, { page: own });
});
