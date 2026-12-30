// Б3-3, область 10: промокоды — 10-47…10-50, А-6. Всё на выдуманных семьях; оплата демо.
import { type Locator, type Page } from "@playwright/test";
import { ago, DAY, db, expect, letterKinds, must, press, seen, team, settle } from "../b33";
import { osmotr, type Osm } from "../stand";
import { fillDelivery } from "../../delivery";
import { openPromo } from "../../plan-shop";

type Fill = { kind?: "campaign" | "personal" | "gift"; title: string; dk?: "pct" | "kzt" | "free"; value?: string; gift?: string; days?: string; uses?: string; budget?: string; code?: string; count?: string; email?: string; first?: boolean; print?: boolean };
const code = (what: string) => `${what}${Math.random().toString(36).slice(2, 7)}`.toUpperCase();

/** Заполнить «Новую кампанию» и нажать «Создать»; отдаёт ответ страницы и личные коды. */
async function create(p: Page, f: Fill): Promise<{ box: Locator; codes: string[] }> {
  await p.goto("/admin/promo");
  const form = p.getByTestId("promo-create");
  await settle(p);
  await form.locator(`input[name=kind][value=${f.kind ?? "campaign"}]`).check();
  await form.locator("[name=title]").fill(f.title);
  if (f.kind === "gift") await form.locator("[name=giftSku]").selectOption(f.gift ?? { index: 0 });
  else {
    if (f.dk) await form.locator("[name=discountKind]").selectOption(f.dk);
    if (f.dk !== "free") await form.locator("[name=value]").fill(f.value ?? "20");
  }
  if (f.print) await form.locator("[name=allowFreePrint]").check();
  if (f.days !== undefined) await form.locator("[name=days]").fill(f.days);
  if (f.uses !== undefined) await form.locator("[name=maxUses]").fill(f.uses);
  if (f.budget !== undefined) await form.locator("[name=budget]").fill(f.budget);
  if (f.first) await form.locator("[name=firstPurchase]").check();
  if (f.code) await form.locator("[name=code]").fill(f.code);
  if (f.count) await form.locator("[name=count]").fill(f.count);
  if (f.email) await form.locator("[name=email]").fill(f.email);
  // 3А: код на 100 % создаётся только с отметкой «Да, отдаём бесплатно»
  const sure = form.locator("[name=confirm]");
  if (f.kind === "gift" || f.dk === "free") await sure.check();
  else await expect(sure).toHaveCount(0);
  await form.getByRole("button", { name: "Создать" }).click();
  const box = p.getByTestId("promo-created");
  await expect(box).toBeVisible();
  return { box, codes: await box.getByTestId("promo-codes").locator("li").allInnerTexts() };
}

/** Ввести код на оплате: что ответила страница, итог и подпись кнопки. */
async function apply(page: Page, token: string, c: string, plan = "digital-1"): Promise<string> {
  page.setDefaultTimeout(30_000); // иначе одно ненайденное поле съедает весь прогон
  await page.goto(`/checkout/${token}?plan=${plan}`);
  if (!(await page.locator("#promo-code").isVisible().catch(() => false))) await openPromo(page);
  await page.locator("#promo-code").fill(c);
  await page.getByTestId("promo-apply").click();
  await expect(page.getByTestId("promo-status").first()).toBeVisible();
  await page.waitForTimeout(800);
  return `«${(await page.getByTestId("promo-status").allInnerTexts()).join(" | ")}»; итог ${await page.getByTestId("checkout-total").innerText()}; кнопка «${(await page.getByTestId("checkout-pay").innerText()).trim()}»`;
}
async function pay(page: Page, token: string) {
  await fillDelivery(page);
  await page.getByTestId("checkout-pay").click();
  await page.waitForURL((u) => !u.pathname.startsWith(`/checkout/${token}`), { timeout: 60_000 });
}
const row = (p: Page, title: string) => p.getByTestId("promo-campaign").filter({ hasText: title });
const book = async (osm: Osm, what: string) => {
  const page = await osm.person();
  return { page, mail: osm.email(what), ...(await osm.start({ what, email: osm.email(what), page })) };
};

osmotr("10-47 Кампания: скидка, ссылка, лимит, срок, бюджет, первая покупка", { role: "оператор", timeoutMin: 14 }, async ({ page, osm }) => {
  const { page: p } = await team(osm, "support", "/admin/promo");
  const main = code("B33A");
  const a = await osm.start({ what: "Скидка", email: osm.email("a"), page });
  await osm.step("Пустой раздел или список", () => p.goto("/admin/promo"), { page: p });
  await osm.check("Создать кампанию −20 %, лимит 1", async () => {
    const { box } = await create(p, { title: "Б3-3 лимит", uses: "1", days: "10", code: main });
    await expect(box).toContainText(main);
    await box.getByRole("button", { name: "Скопировать ссылку" }).click();
    osm.note(`после «Скопировать ссылку»: ${await seen(p, '[data-testid="promo-created"]')}`);
  }, { page: p });
  await osm.check("Ссылка кампании ставит код на оплате", async () => {
    await page.goto(`/checkout/promo/${main}`);
    osm.note(`адрес после ссылки: ${new URL(page.url()).pathname}; ${await seen(page, "body", 200)}`);
    await osm.step("Экран по ссылке кампании", async () => undefined, { page });
    await page.goto(`/checkout/${a.token}?plan=digital-1`);
    await expect(page.getByTestId("promo-line")).toBeVisible();
    osm.note(`${await page.getByTestId("promo-line").innerText()} → ${await page.getByTestId("checkout-total").innerText()}`);
  }, { page });
  await osm.check("Оплата с кодом, счётчик вырос", async () => {
    await pay(page, a.token);
    await p.goto("/admin/promo");
    osm.note(await seen(p, '[data-testid="promo-campaign"]'));
    await expect(row(p, "Б3-3 лимит")).toContainText("Использовано: 1");
  }, { page: p });
  const b = await book(osm, "Вторая");
  await osm.check("Лимит 1: вторая семья", async () => {
    const said = await apply(b.page, b.token, main);
    osm.note(said);
    expect(said).toContain("не подошёл");
  }, { page: b.page });
  await osm.check("Срок вышел", async () => {
    const c = code("B33D");
    await create(p, { title: "Б3-3 срок", code: c });
    osm.note(`пока действует: ${await apply(b.page, b.token, c)}`);
    await must("срок", db().from("promo_campaigns").update({ starts_at: ago(3 * DAY), ends_at: ago(DAY) }).eq("title", "Б3-3 срок"));
    const said = await apply(b.page, b.token, c);
    osm.note(`срок вышел: ${said}`);
    await p.goto("/admin/promo");
    osm.note(await seen(p, `[data-testid="promo-campaign"]:has-text("Б3-3 срок")`));
    expect(said).toContain("не подошёл");
  }, { page: p });
  await osm.check("Бюджет исчерпан", async () => {
    const c = code("B33B");
    await create(p, { title: "Б3-3 бюджет", budget: "100", code: c });
    const said = await apply(b.page, b.token, c);
    osm.note(`бюджет 100 ₸, скидка больше: ${said}`);
    const pay = b.page.getByRole("button", { name: /^Оплатить/ }).first();
    if (await pay.isVisible()) {
      await pay.click();
      await b.page.waitForTimeout(4000);
      await osm.step("Бюджета не хватает: после «Оплатить»", async () => undefined, { page: b.page });
      osm.note(`после «Оплатить»: ${await seen(b.page, "main", 900)}`);
    }
    expect(said).toMatch(/не подошёл|Бюджет акции закончился/);
  }, { page: b.page });
  await osm.check("Только первая покупка семьи", async () => {
    const c = code("B33F");
    await create(p, { title: "Б3-3 первая", first: true, code: c });
    const fresh = await book(osm, "Первая"); // у «b» покупка уже могла пройти: после #1990 остаток бюджета не мешает оплате
    osm.note(`семья без покупок: ${await apply(fresh.page, fresh.token, c)}`);
    await page.goto(`/checkout/${a.token}/plan`);
    osm.note(`семья с покупкой, что продаётся: ${(await page.getByTestId("shop-row").evaluateAll((x) => x.map((e) => e.getAttribute("data-row")))).join(", ")}`);
    osm.note(`семья с покупкой: ${await apply(page, a.token, c, "print-1")}`);
  }, { page });
  await osm.check("Неверные поля формы", async () => {
    for (const [what, f] of [["скидка 150 %", { title: "Б3-3 плохая", value: "150" }], ["скидка словами", { title: "Б3-3 плохая", value: "много" }], ["занятый код", { title: "Б3-3 дубль", code: main }]] as const) {
      const { box } = await create(p, f);
      osm.note(`${what}: ${(await box.innerText()).replace(/\s+/g, " ")}`);
    }
    await p.goto("/admin/promo");
    osm.note(`остались кампании: ${(await p.getByTestId("promo-campaign").getByRole("link").allInnerTexts()).join(", ")}`);
  }, { page: p });
});

osmotr("10-48 Личные коды и подарок 100 %", { role: "суперадмин", timeoutMin: 14 }, async ({ page, osm }) => {
  const { page: p } = await team(osm, "superadmin", "/admin/promo");
  const a = await osm.start({ what: "Личный", email: osm.email("a"), page });
  const b = await book(osm, "Другая");
  let codes: string[] = [];
  await osm.check("Личные одноразовые: 2 кода", async () => {
    const r = await create(p, { kind: "personal", title: "Б3-3 личные", value: "3000", dk: "kzt", count: "2" });
    codes = r.codes;
    codes.forEach((c) => osm.secret(c));
    expect(codes).toHaveLength(2);
    await r.box.getByRole("button", { name: "Скопировать коды" }).click();
    osm.note((await r.box.innerText()).replace(/\s+/g, " ").replace(/[A-Z0-9]{4}-[A-Z0-9-]+/g, "код"));
  }, { page: p });
  await osm.check("Личный код действует один раз", async () => {
    osm.note(`первая семья: ${await apply(page, a.token, codes[0]!)}`);
    await pay(page, a.token);
    const again = await apply(b.page, b.token, codes[0]!);
    osm.note(`вторая семья, тот же код: ${again}`);
    expect(again).toContain("не подошёл");
    osm.note(`вторая семья, второй код: ${await apply(b.page, b.token, codes[1]!)}`);
  }, { page: b.page });
  await osm.check("Код письмом на почту", async () => {
    const mail = osm.email("podarok");
    const r = await create(p, { kind: "personal", title: "Б3-3 письмо", value: "10", email: mail });
    r.codes.forEach((c) => osm.secret(c));
    osm.note(`ответ: ${(await r.box.innerText()).replace(/\s+/g, " ").replace(/[A-Z0-9]{4}-[A-Z0-9-]+/g, "код")}; письма: ${letterKinds(mail).join("; ") || "нет"}`);
    osm.note(`чужая семья с кодом «на почту»: ${await apply(b.page, b.token, r.codes[0]!)}`);
  }, { page: p });
  const c = await book(osm, "Подарок");
  await osm.check("Подарок 100 %: цифровая книга", async () => {
    const r = await create(p, { kind: "gift", title: "Б3-3 подарок" });
    r.codes.forEach((x) => osm.secret(x));
    osm.note(`на оплате: ${await apply(c.page, c.token, r.codes[0]!)}`);
    const go = c.page.getByRole("link", { name: /Активировать подарок/ });
    if (await go.count()) {
      await go.first().click();
      await settle(c.page);
      osm.note(`экран подарка: ${new URL(c.page.url()).pathname}; ${await seen(c.page)}`);
      const field = c.page.locator("main input:visible").first();
      if (await field.count()) if (!(await field.inputValue())) await field.fill(r.codes[0]!);
      await osm.step("Экран «Активировать подарок»", async () => undefined, { page: c.page });
      await c.page.locator("main button[type=submit], main button").filter({ hasText: /[Аа]ктив|Получить|Далее|Проверить/ }).first().click();
      await c.page.waitForTimeout(3000);
      osm.note(`после активации: ${new URL(c.page.url()).pathname}; ${await seen(c.page)}`);
    }
    const o = await must<{ status: string; amount_kzt: number; mode: string }[]>("заказы", db().from("orders").select("status, amount_kzt, mode").eq("family_id", c.id));
    osm.note(`заказы: ${JSON.stringify(o)}`);
  }, { page: c.page });
  await osm.check("Печать в подарок без галочки и с ней", async () => {
    await p.goto("/admin/promo");
    await p.getByTestId("promo-create").locator("input[value=gift]").check();
    const opts = await p.locator("[name=giftSku] option").evaluateAll((x) => x.map((e) => [(e as HTMLOptionElement).value, e.textContent ?? ""]));
    osm.note(`что можно подарить: ${opts.map((o) => o[1]).join("; ")}`);
    const print = opts.find((o) => /Печать/.test(o[1]!))?.[0];
    if (!print) return;
    for (const allow of [false, true]) {
      const r = await create(p, { kind: "gift", title: `Б3-3 печать ${allow ? "можно" : "нельзя"}`, gift: print, print: allow });
      r.codes.forEach((x) => osm.secret(x));
      osm.note(`галочка ${allow ? "есть" : "нет"}: ${(await r.box.innerText()).replace(/\s+/g, " ").replace(/[A-Z0-9]{4}-[A-Z0-9-]+/g, "код")}`);
    }
    for (const allow of [false, true]) {
      const r = await create(p, { kind: "personal", dk: "free", title: `Б3-3 сто процентов ${allow ? "можно" : "нельзя"}`, print: allow });
      r.codes.forEach((x) => osm.secret(x));
      if (r.codes[0]) osm.note(`100 % на печать, галочка ${allow ? "есть" : "нет"}: ${await apply(b.page, b.token, r.codes[0], "print-1")}`);
    }
  }, { page: b.page });
});

osmotr("10-49 Выключить и включить кампанию и код (А-6)", { role: "оператор", timeoutMin: 10 }, async ({ page, osm }) => {
  const { page: p } = await team(osm, "support", "/admin/promo");
  const a = await osm.start({ what: "Выключение", page });
  const c = code("B33V");
  await create(p, { title: "Б3-3 тумблер", code: c });
  const on = await apply(page, a.token, c);
  osm.note(`включён: ${on}`);
  await osm.check("«Выключить» кампанию из списка", async () => {
    await p.goto("/admin/promo");
    osm.note(await press(p, row(p, "Б3-3 тумблер").getByRole("button", { name: "Выключить" })));
    await expect(row(p, "Б3-3 тумблер")).toContainText("выключена");
    osm.note(`на оплате: ${await apply(page, a.token, c)}`);
    osm.note(await press(p, row(p, "Б3-3 тумблер").getByRole("button", { name: "Включить" })));
    osm.note(`снова на оплате: ${await apply(page, a.token, c)}`);
  }, { page: p });
  for (const n of [1, 2]) {
    await osm.check(`А-6: «Выключить» с открытой кампанией, раз ${n}`, async () => {
      await p.goto("/admin/promo");
      await row(p, "Б3-3 тумблер").getByRole("link", { name: "Б3-3 тумблер" }).click();
      await expect(p.locator("#detail")).toBeVisible();
      await press(p, row(p, "Б3-3 тумблер").getByRole("button", { name: /Выключить|Включить/ }));
      osm.note(`подробности после нажатия: ${(await p.locator("#detail").count()) ? "открыты" : "закрылись"}; адрес ${new URL(p.url()).searchParams.has("c") ? "с кампанией" : "без кампании"}`);
      if (await row(p, "Б3-3 тумблер").getByRole("button", { name: "Включить" }).count()) await press(p, row(p, "Б3-3 тумблер").getByRole("button", { name: "Включить" }));
    }, { page: p });
  }
  await osm.check("«Выключить код» и «Включить код»", async () => {
    await p.goto("/admin/promo");
    await row(p, "Б3-3 тумблер").getByRole("link", { name: "Б3-3 тумблер" }).click();
    osm.note(await press(p, p.locator("#detail").getByRole("button", { name: "Выключить код" })));
    const said = await apply(page, a.token, c);
    osm.note(`код выключен: ${said}; подробности: ${await seen(p, "#detail", 300)}`);
    expect(said).toContain("не подошёл");
    osm.note(await press(p, p.locator("#detail").getByRole("button", { name: "Включить код" })));
    osm.note(`код включён: ${await apply(page, a.token, c)}`);
  }, { page: p });
});

osmotr("10-50 Промокоды глазами лаборатории", { role: "лаборатория" }, async ({ osm }) => {
  const { page: p } = await team(osm, "lab", "/admin");
  await osm.check("Список виден, создать нельзя", async () => {
    const { box } = await create(p, { title: "Б3-3 лаборатория" });
    osm.note(await box.innerText());
    await expect(box).toContainText("Нет прав");
  }, { page: p });
});
