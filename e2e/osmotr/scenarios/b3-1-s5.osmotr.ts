// Б3-1, область 5 «Оплата»: суммы, скидки, подарки, возвраты, чужие роли. Оплата только демо, семьи вымышленные.
// Порядок строк — как в docs/qa/COVERAGE.md, номера в названиях.
import { createHmac, randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { E2E_ENV } from "../../env";
import { campaign, db, kzt, labs, member, must, newBook, orders, pay, readyStories, refund, seen, signedIn, type Family } from "../b31";
import { expect, osmotr } from "../stand";

const total = (p: Page) => p.getByTestId("checkout-total");
const buy = async (p: Page, f: Family, plan: string, sum: number) => {
  await p.goto(`/checkout/${f.token}?plan=${plan}`);
  await expect(total(p)).toHaveText(kzt(sum));
  const n = (await orders(f)).length;
  await p.getByTestId("checkout-pay").click();
  await expect.poll(async () => (await orders(f)).filter((o) => o.status === "paid").length, { timeout: 30_000 }).toBe(n + 1);
  expect((await orders(f)).at(-1)!.amount_kzt, "сумма заказа").toBe(sum);
  await p.waitForLoadState();
  await p.waitForTimeout(1_500);
};
const plan = (p: Page, f: Family) => p.goto(`/checkout/${f.token}/plan`);

osmotr("5-04 5-05 Полная со страницы книги, второй раз не продаётся", { role: "владелец", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "полная" });
  await readyStories(f, 3);
  await osm.step("Тариф и покупки до оплаты", () => plan(page, f));
  await osm.step("Оплатил Полную 16 900 ₸", () => buy(page, f, "digital-3", 16_900));
  await osm.step("Страница книги после оплаты", async () => { await page.goto(`/f/${f.token}`); });
  await osm.check("Экран оплаты ещё раз: уже оплачено", async () => {
    await page.goto(`/checkout/${f.token}?plan=digital-3`);
    osm.note((await seen(page)).slice(0, 700));
  });
  await osm.check("Та же книга вторым запросом: нового заказа нет", async () => {
    const res = await page.request.post("/api/checkout", { headers: { "x-family-token": f.token }, data: { plan: "digital-3", extras: [], idempotencyKey: randomUUID() } });
    osm.note(`ответ ${res.status()}: ${(await res.text()).slice(0, 200)}`);
    expect(await orders(f)).toHaveLength(1);
  });
  await osm.check("5-09 Версии ниже купить нельзя", async () => {
    await plan(page, f);
    await expect(page.getByTestId("edition-card-short")).toBeVisible();
    await expect(page.getByTestId("edition-choose-short")).toHaveCount(0);
    await expect(page.getByTestId("edition-choose-standard")).toHaveCount(0);
  });
});

osmotr("5-06 5-08 Доплата до Полной: 2 000 и 4 000 ₸", { role: "владелец", timeoutMin: 5 }, async ({ page, osm }) => {
  const a = await newBook(osm, page, { what: "стандарт в полную" });
  await pay(page, a, "digital-2");
  await osm.step("После Стандарта: тариф", () => plan(page, a));
  await osm.step("Доплатил 2 000 ₸", () => buy(page, a, "digital-3", 2_000));
  await osm.check("Книга показана как Полная", async () => {
    await plan(page, a);
    await expect(page.getByTestId("edition-choose-full")).toHaveCount(0);
    osm.note((await seen(page)).slice(0, 500));
  });
  const b = await newBook(osm, page, { what: "короткая в полную" });
  await pay(page, b, "digital-1");
  await osm.step("Короткая: тариф с доплатами", () => plan(page, b));
  await osm.step("Доплатил 4 000 ₸ одним заказом", () => buy(page, b, "digital-3", 4_000));
  await osm.check("Заказов два, книга одна", async () => expect((await orders(b)).map((o) => o.amount_kzt)).toEqual([12_900, 4_000]));
});

osmotr("5-10 5-12 5-45 Печать после цифры: 25 000 и 45 000 ₸, чек", { role: "владелец", timeoutMin: 6 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "печать после цифры" });
  await pay(own, f, "digital-2");
  await osm.step("Тариф: печать с зачётом", async () => { await plan(own, f); await expect(own.locator("#print")).toContainText(/25\s000/); await expect(own.locator("#print")).toContainText(/45\s000/); }, { page: own });
  await osm.step("Подарочная: к оплате 45 000 ₸", async () => { await own.goto(`/checkout/${f.token}?plan=print-2`); await expect(total(own)).toHaveText(kzt(45_000)); }, { page: own });
  await osm.step("Печать Стандарт: заплатил 25 000 ₸", () => buy(own, f, "print-1", 25_000), { page: own });
  await osm.check("Чек в кабинете: номер, позиции, зачёт, итог", async () => {
    await own.goto(`/account/books/${f.familyId}`);
    const o = (await orders(f)).at(-1)!;
    const row = own.locator(`[data-testid="order"][data-order="${o.number}"]`);
    await row.getByTestId("receipt").locator("summary").click();
    await expect(row.getByTestId("receipt")).toContainText(/14\s900/);
    await expect(row.getByTestId("receipt")).toContainText(/25\s000/);
    await row.scrollIntoViewIfNeeded();
  }, { page: own });
});

osmotr("5-16 5-20 Вторая книга 11 920 ₸, код общины не складывается, третья полная", { role: "владелец", timeoutMin: 6 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const a = await newBook(osm, own, { what: "первая" });
  await pay(own, a, "digital-2");
  const b = await newBook(osm, own, { what: "вторая" });
  await osm.step("Вторая книга: 11 920 ₸", async () => { await own.goto(`/checkout/${b.token}?plan=digital-2`); await expect(total(own)).toHaveText(kzt(11_920)); }, { page: own });
  await osm.check("Код общины поверх: всё равно 11 920 ₸", async () => {
    await community(own, "АКНЦ");
    await expect(total(own)).toHaveText(kzt(11_920));
  }, { page: own });
  await osm.step("Заплатил 11 920 ₸", async () => { await own.getByTestId("checkout-pay").click(); await expect.poll(async () => (await orders(b))[0]?.status, { timeout: 30_000 }).toBe("paid"); expect((await orders(b))[0]!.amount_kzt).toBe(11_920); }, { page: own });
  const c = await newBook(osm, own, { what: "третья" });
  await osm.check("Третья книга: 14 900 ₸, скидку не обещают", async () => {
    await own.goto(`/checkout/${c.token}?plan=digital-2`);
    await expect(total(own)).toHaveText(kzt(14_900));
    expect(await seen(own)).not.toMatch(/втор(ая|ую|ой) книг/i);
  }, { page: own });
  await osm.check("5-42 «Покупки» с двумя книгами", async () => {
    await own.goto("/account/orders");
    await expect(own.getByTestId("orders-row").first()).toBeVisible();
    osm.note((await seen(own)).slice(0, 700));
  }, { page: own });
});

const community = async (p: Page, code: string) => {
  const box = p.getByLabel(/Код общины/i).first();
  if (!(await box.isVisible().catch(() => false))) await p.getByText(/Код общины/i).first().click();
  await box.fill(code);
  await box.locator("xpath=ancestor::*[.//button][1]").getByRole("button").first().click();
  await p.waitForTimeout(2_000);
};

osmotr("5-17 5-18 Код общины: неверный и 12 665 ₸", { role: "семья", timeoutMin: 4 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "община" });
  await osm.check("Неверный код: ошибка, 14 900 ₸", async () => {
    await page.goto(`/checkout/${f.token}?plan=digital-2`);
    await community(page, "НЕТТАКОГО");
    await expect(total(page)).toHaveText(kzt(14_900));
    osm.note(/[^.!]*(код|Код)[^.!]*(не подош|неверн|нет)[^.!]*/i.exec(await seen(page))?.[0] ?? "текста об ошибке не нашёл");
  });
  await osm.step("Код АКНЦ: 12 665 ₸", async () => { await community(page, "АКНЦ"); await expect(total(page)).toHaveText(kzt(12_665)); });
  await osm.step("Заплатил 12 665 ₸", async () => { await page.getByTestId("checkout-pay").click(); await expect.poll(async () => (await orders(f))[0]?.status, { timeout: 30_000 }).toBe("paid"); expect((await orders(f))[0]!.amount_kzt).toBe(12_665); await page.waitForTimeout(1_500); });
});

osmotr("5-19 Книга центра: печать 33 915 и 50 915 ₸ без кода", { role: "владелец", timeoutMin: 4 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "центр" });
  await must("связь с центром", db().from("org_families").insert({ family_id: f.familyId, org_ref: "akcc" }));
  await osm.step("Тариф: печать со скидкой центра", async () => { await plan(page, f); await expect(page.locator("#print")).toContainText(/33\s915/); await expect(page.locator("#print")).toContainText(/50\s915/); });
  await osm.check("Цифра", async () => { await page.goto(`/checkout/${f.token}?plan=digital-2`); osm.note(`Стандарт цифра: ${await total(page).innerText()}`); osm.note((await seen(page)).slice(-600)); });
  await osm.step("Подарочная: заплатил 50 915 ₸", () => buy(page, f, "print-2", 50_915));
});

osmotr("5-21 5-22 5-26 Промокод по ссылке: 11 920 ₸, второй раз не действует", { role: "владелец", timeoutMin: 7 }, async ({ osm }) => {
  const code = await campaign(osm, { pct: 20 });
  const own = await signedIn(osm);
  await osm.step("Ссылка с кодом ведёт на главную", async () => { await own.goto(`/checkout/promo/${code}`); expect(new URL(own.url()).pathname).toMatch(/^\/(ru\/?)?$/); }, { page: own });
  const f = await newBook(osm, own, { what: "промокод" });
  await osm.step("Код подставлен: −2 980, к оплате 11 920 ₸", async () => { await own.goto(`/checkout/${f.token}?plan=digital-2`); await expect(own.getByTestId("promo-line")).toContainText(/2\s980/, { timeout: 20_000 }); await expect(total(own)).toHaveText(kzt(11_920)); }, { page: own });
  await osm.step("Заплатил 11 920 ₸", async () => { await own.getByTestId("checkout-pay").click(); await expect.poll(async () => (await orders(f))[0]?.status, { timeout: 30_000 }).toBe("paid"); expect((await orders(f))[0]!.amount_kzt).toBe(11_920); await own.waitForTimeout(1_500); }, { page: own });
  const g = await newBook(osm, own, { what: "промокод ещё раз" });
  await osm.check("Тот же код на второй книге", async () => { await own.goto(`/checkout/${g.token}?plan=print-1`); await promo(own, code); osm.note(`строка: ${await status(own)}; итог ${await total(own).innerText()}`); expect(await own.getByTestId("promo-line").count(), "строка скидки по коду").toBe(0); }, { page: own });
});

const promo = async (p: Page, code: string) => {
  const open = p.getByTestId("promo-open");
  if (await open.isVisible().catch(() => false)) await open.click();
  await p.locator("#promo-code").fill(code);
  await p.getByTestId("promo-apply").click();
  await expect(p.getByTestId("promo-status").first()).toBeVisible({ timeout: 20_000 });
};
const status = async (p: Page) => (await p.getByTestId("promo-status").first().innerText()).trim();

osmotr("5-23 5-24 П-27 Кривая ссылка промокода и шесть неверных кодов", { role: "гость", timeoutMin: 5 }, async ({ page, osm }) => {
  for (const bad of ["NOPE0000", "%25", "%E0%A4%A", "%D0%B7%D0%B8%D0%BC%D0%B0"])
    await osm.check(`Ссылка с кодом ${bad}`, async () => { const r = await page.goto(`/checkout/promo/${bad}`); osm.note(`${bad}: ${r?.status()} → ${new URL(page.url()).pathname}`); expect(r!.status()).toBeLessThan(500); });
  const f = await newBook(osm, page, { what: "неверный код" });
  await osm.step("Оплата: цена полная", async () => { await page.goto(`/checkout/${f.token}?plan=digital-2`); await expect(total(page)).toHaveText(kzt(14_900)); });
  const got: string[] = [];
  await osm.check("Шесть неверных кодов: просят подождать", async () => {
    for (let i = 0; i < 7; i++) { await promo(page, `WRONG${i}${i}${i}`); await page.waitForTimeout(1_200); got.push(await status(page)); }
    osm.note(got.join(" | "));
    await expect(total(page)).toHaveText(kzt(14_900));
    expect(got.at(-1)).toMatch(/Слишком много попыток/);
  });
});

osmotr("5-25 5-32 Промокод у второй книги и подарочный код в обычном поле", { role: "владелец", timeoutMin: 7 }, async ({ osm }) => {
  const code = await campaign(osm, { pct: 20 });
  const gift = await campaign(osm, { gift: "book.digital.standard" });
  const own = await signedIn(osm);
  const a = await newBook(osm, own, { what: "первая" });
  await pay(own, a, "digital-2");
  const b = await newBook(osm, own, { what: "вторая" });
  await osm.check("Скидка второй книги больше: код не нужен", async () => { await own.goto(`/checkout/${b.token}?plan=digital-2`); await promo(own, code); osm.note(await status(own)); await expect(total(own)).toHaveText(kzt(11_920)); expect(await status(own)).toMatch(/скидка больше/i); }, { page: own });
  await osm.check("Подарочный код в поле промокода", async () => { await own.goto(`/checkout/${b.token}?plan=digital-2`); await promo(own, gift); osm.note(await status(own)); expect(await status(own)).toMatch(/подарочный код/i); await own.getByTestId("promo-status").getByRole("link").click(); await expect(own).toHaveURL(/\/gift/); await expect(own.locator("#gift-code")).toHaveValue(gift); }, { page: own });
});

osmotr("5-28 5-30 5-31 Подарок 100 % для одной из двух книг", { role: "владелец", timeoutMin: 7 }, async ({ osm }) => {
  const gift = await campaign(osm, { gift: "book.digital.standard" });
  const more = await campaign(osm, { gift: "book.digital.standard" });
  const own = await signedIn(osm);
  const a = await newBook(osm, own, { what: "первая" });
  const b = await newBook(osm, own, { what: "вторая" });
  const check = async (code: string) => { await own.locator("#gift-code").fill(code); await own.getByTestId("gift-check").click(); };
  await osm.step("Экран подарка: выбор книги", async () => { await own.goto(`/checkout/${a.token}/gift`); await expect(own.getByTestId("gift-books")).toBeVisible(); await own.getByTestId("gift-books").locator("label", { hasText: b.name }).click(); }, { page: own });
  await osm.step("Проверил код", async () => { await check(gift); await expect(own.getByTestId("gift-preview")).toBeVisible({ timeout: 20_000 }); }, { page: own });
  await osm.step("Активировал", async () => { await own.getByTestId("gift-activate").click(); await expect(own.getByTestId("gift-done")).toBeVisible({ timeout: 30_000 }); }, { page: own });
  await osm.check("Заказ 0 ₸ только у выбранной книги", async () => { expect((await orders(b)).map((o) => [o.status, o.amount_kzt])).toEqual([["paid", 0]]); expect(await orders(a)).toHaveLength(0); });
  await osm.check("«Покупки»: заказ на 0 ₸", async () => { await own.goto("/account/orders"); osm.note((await seen(own)).slice(0, 500)); await expect(own.getByTestId("orders-row").first()).toBeVisible(); }, { page: own });
  await osm.check("Книга уже есть: подарок не тратится", async () => {
    await own.goto(`/checkout/${b.token}/gift`);
    const pick = own.getByTestId("gift-books").locator("label", { hasText: b.name });
    if (await pick.isVisible().catch(() => false)) await pick.click();
    await check(more);
    await expect(own.getByRole("alert").filter({ hasText: /\S/ }).first()).toContainText(/уже есть/, { timeout: 20_000 });
  }, { page: own });
  await osm.check("Использованный код не подходит", async () => {
    await own.goto(`/checkout/${a.token}/gift`);
    await own.getByTestId("gift-books").locator("label", { hasText: a.name }).click();
    await check(gift);
    const al = own.getByRole("alert").filter({ hasText: /\S/ }).first();
    await expect(al).toBeVisible({ timeout: 20_000 });
    osm.note(await al.innerText());
    expect(await orders(a)).toHaveLength(0);
  }, { page: own });
});

osmotr("5-29 5-27 5-02 Подарок без входа; выключенные флаги промокода и версий", { role: "семья", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "без входа" });
  await osm.check("Подарок без входа: зовут войти", async () => { await page.goto(`/checkout/${f.token}/gift`); await expect(page.locator("main")).toContainText(/после входа по почте/); await expect(page.getByTestId("gift-activate")).toHaveCount(0); });
  await labs(f, ["!promo_v1"]);
  await osm.check("Промокоды выключены: строки нет, оплата идёт", async () => { await page.goto("/checkout/promo/NOPE0000"); await page.goto(`/checkout/${f.token}?plan=digital-2`); await expect(total(page)).toHaveText(kzt(14_900)); await expect(page.getByTestId("promo-open")).toHaveCount(0); await expect(page.getByTestId("promo-row")).toHaveCount(0); });
  await osm.step("Оплатил без промокода", () => buy(page, f, "digital-2", 14_900));
  const g = await newBook(osm, page, { what: "без версий" });
  await labs(g, ["!book_editions"]);
  await osm.check("Версии выключены: карточек нет", async () => { await page.goto(`/checkout/${g.token}`); await expect(total(page)).toBeVisible(); await expect(page.getByTestId("edition-compare")).toHaveCount(0); });
  await osm.check("Тариф без карточек версий", async () => { await plan(page, g); await expect(page.getByTestId("shop-editions")).toHaveCount(0); });
});

osmotr("5-35 5-37 5-38 Страница банка, уведомления и сверка", { role: "система", timeoutMin: 6 }, async ({ page, osm }) => {
  /** Незаконченный заказ: копия оплаченного, как будто человек ушёл со страницы банка. */
  const open = async (what: string, o: { ref?: string | null; ageMin?: number } = {}) => {
    const src = await newBook(osm, page, { what: `${what} образец` });
    await pay(page, src, "digital-2");
    const f = await newBook(osm, page, { what });
    const [row] = await must<Record<string, unknown>[]>("образец", db().from("orders").select("*").eq("family_id", src.familyId));
    const rest = { ...row! };
    for (const k of ["id", "number", "paid_at"]) delete rest[k];
    const [o2] = await must<{ id: string; provider_ref: string | null }[]>("заказ", db().from("orders").insert({ ...rest, family_id: f.familyId, status: "pending", idempotency_key: `osm-${randomUUID()}`, provider_ref: o.ref === undefined ? `demo_${randomUUID()}` : o.ref, created_at: new Date(Date.now() - (o.ageMin ?? 0) * 60_000).toISOString() }).select("id, provider_ref"));
    return { f, id: o2!.id, ref: o2!.provider_ref };
  };
  const rights = async (f: Family) => (await must<unknown[]>("права", db().from("entitlements").select("*").eq("family_id", f.familyId))).length;
  const a = await open("банк вернуться");
  await osm.step("Страница банка: 14 900 ₸", async () => { await page.goto(`/checkout/${a.f.token}/pay?order=${a.id}`); await expect(page.getByTestId("pay-demo-confirm")).toBeVisible(); await expect(page.locator("main")).toContainText(/14\s900/); });
  await osm.step("Вернулся без оплаты", async () => { await page.getByTestId("pay-demo-cancel").click(); await expect(page).toHaveURL(new RegExp(`/checkout/${a.f.token}(\\?|$)`)); expect(await rights(a.f)).toBe(0); await expect(total(page)).toHaveText(kzt(14_900)); });
  const b = await open("банк оплатил");
  await osm.step("Оплатил на странице банка", async () => { await page.goto(`/checkout/${b.f.token}/pay?order=${b.id}`); await page.getByTestId("pay-demo-confirm").click(); await expect(page).toHaveURL(/\/extras\//, { timeout: 30_000 }); expect((await orders(b.f))[0]!.status).toBe("paid"); });

  const c = await open("уведомления");
  const send = (body: Record<string, unknown>, sig?: string) => {
    const raw = JSON.stringify(body);
    return page.request.post("/api/payments/webhook/demo", { headers: { "content-type": "application/json", "x-demo-signature": sig ?? createHmac("sha256", E2E_ENV.CRON_SECRET).update(raw).digest("hex") }, data: raw });
  };
  const good = { event_id: `osm_${randomUUID()}`, kind: "paid", provider_ref: c.ref, order_id: c.id, amount_kzt: 14_900, currency: "KZT" };
  await osm.check("Неверная подпись: 400, прав нет", async () => { expect((await send(good, "00")).status()).toBe(400); expect(await rights(c.f)).toBe(0); }, { shot: false });
  await osm.check("Чужая сумма: 400, прав нет", async () => { const r = await send({ ...good, event_id: `osm_${randomUUID()}`, amount_kzt: 100 }); osm.note(`${r.status()} ${await r.text()}`); expect(r.status()).toBe(400); expect(await rights(c.f)).toBe(0); }, { shot: false });
  await osm.check("Верное дважды: права одни", async () => {
    const r1 = await send(good);
    const n = await rights(c.f);
    const r2 = await send(good);
    osm.note(`${r1.status()} ${await r1.text()} | ${r2.status()} ${await r2.text()} | прав ${n}`);
    expect([r1.status(), r2.status()]).toEqual([200, 200]);
    expect(n).toBeGreaterThan(0);
    expect(await rights(c.f)).toBe(n);
  }, { shot: false });

  const late = await open("сверка оплачен", { ageMin: 20 });
  const dead = await open("сверка истёк", { ref: null, ageMin: 25 * 60 });
  await osm.check("Сверка раз в 5 минут: оплаченный открыт, суточный истёк", async () => {
    const run = await page.request.get("/api/cron/tick", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, timeout: 120_000 });
    osm.note(`tick ${run.status()}`);
    await expect.poll(async () => [(await orders(late.f))[0]!.status, (await orders(dead.f))[0]!.status], { timeout: 60_000 }).toEqual(["paid", "expired"]);
    expect(await rights(late.f)).toBeGreaterThan(0);
    expect(await rights(dead.f)).toBe(0);
  }, { shot: false });
});

osmotr("5-41 5-43 5-47 Чужие роли: не платят, не видят покупок, не возвращают", { role: "читатель", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "роли" });
  await pay(page, f, "digital-1");
  for (const role of ["editor", "viewer"] as const) {
    const m = await member(osm, f, role);
    await osm.check(`${role}: экран оплаты без кнопки`, async () => { await m.page.goto(`/checkout/${m.token}?plan=digital-3`); await expect(m.page.locator("main")).toBeVisible(); await expect(m.page.getByTestId("checkout-pay")).toHaveCount(0); osm.note((await seen(m.page)).slice(0, 400)); }, { page: m.page });
    await osm.check(`${role}: сервер отказал, заказа нет`, async () => { const r = await m.page.request.post("/api/checkout", { headers: { "x-family-token": m.token }, data: { plan: "digital-3", extras: [], idempotencyKey: randomUUID() } }); expect(r.status()).toBe(403); expect(await orders(f)).toHaveLength(1); }, { page: m.page, shot: false });
    await osm.check(`${role}: «Покупки» без чужих заказов`, async () => { await m.page.goto("/account/orders"); await expect(m.page.getByTestId("orders-row")).toHaveCount(0); osm.note((await seen(m.page)).slice(0, 400)); expect(await seen(m.page)).toMatch(/владел/i); }, { page: m.page });
    await osm.check(`${role}: в кабинете книги нет возврата`, async () => { await m.page.goto(`/account/books/${f.familyId}`); await expect(m.page.getByTestId("refund-open")).toHaveCount(0); }, { page: m.page });
  }
});

osmotr("5-46 5-48 5-49 Заявка без причины, часть 5 000 ₸, возврат сказки", { role: "владелец", timeoutMin: 8 }, async ({ osm }) => {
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
  const [book] = await orders(f);
  await osm.step("Возврат Стандарта: отказ с номером печати", async () => { const r = await refund(team, book!); osm.note(r); expect(r).toMatch(/зачтена в заказе/); expect((await orders(f))[0]!.status).toBe("paid"); }, { page: team });
});

osmotr("5-51 5-52 5-34 Возврат первой книги с вычетом, потом второй", { role: "владелец", timeoutMin: 8 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const a = await newBook(osm, own, { what: "первая" });
  await pay(own, a, "digital-2");
  const b = await newBook(osm, own, { what: "вторая" });
  await pay(own, b, "digital-2");
  const [oa] = await orders(a);
  const [ob] = await orders(b);
  expect(ob!.amount_kzt).toBe(11_920);
  await osm.step("Семья видит вычет до заявки", async () => { await own.goto(`/account/books/${a.familyId}`); await own.getByTestId("refund-open").first().click(); await expect(own.getByTestId("refund-second-book")).toContainText(/11\s920/); await expect(own.getByTestId("refund-second-book")).toContainText(/2\s980/); }, { page: own });
  const team = await osm.person();
  await osm.step("Команда без отметки: сначала сумма", async () => { const r = await refund(team, oa!); osm.note(r); expect(r).toMatch(/Вернём 11920 ₸, удержим 2980 ₸/); expect((await orders(a))[0]!.status).toBe("paid"); }, { page: team });
  await osm.step("С отметкой: вернули 11 920 ₸", async () => { const r = await refund(team, oa!, { net: true }); osm.note(r); expect((await orders(a))[0]!.refunded_kzt).toBe(11_920); }, { page: team });
  await osm.step("Вернули вторую: дослали удержанное", async () => { const r = await refund(team, ob!, { net: true }).catch(() => refund(team, ob!)); osm.note(r); await expect.poll(async () => ((await orders(a))[0]!.refunded_kzt ?? 0) + ((await orders(b))[0]!.refunded_kzt ?? 0), { timeout: 20_000 }).toBe(26_820); }, { page: team });
  await osm.check("У семьи в «Покупках»", async () => { await own.goto("/account/orders"); osm.note((await seen(own)).slice(0, 600)); }, { page: own });
});

osmotr("5-55 Докупить язык: 4 900 ₸ и заказ в «Покупках»", { role: "владелец", timeoutMin: 5 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "язык" });
  await pay(own, f, "digital-1");
  await osm.step("Экран языка", async () => { await plan(own, f); await own.locator("#langs").getByTestId("shop-cta").first().click(); await expect(own.getByTestId("lang-pay")).toContainText(/4\s900/); }, { page: own });
  await osm.step("Заплатил 4 900 ₸", async () => { await own.getByRole("checkbox").first().check(); await own.getByTestId("lang-pay").click(); await expect.poll(async () => (await orders(f)).map((o) => o.amount_kzt), { timeout: 40_000 }).toEqual([12_900, 4_900]); await own.waitForTimeout(1_500); }, { page: own });
  await osm.check("Заказ виден в «Покупках»", async () => { await own.goto("/account/orders"); await expect(own.locator("main")).toContainText(/4\s900/); }, { page: own });
});
