// П7 (#2168, флаг print_partners_v1): расчёты с типографией. Телефон 390 px, снимки ещё на 820.
//   1) руководитель видит свои месяцы: сколько напечатано, доплаты отдельно, к выплате; таблица CSV — с защитой от формул;
//      просит доплату из карточки заказа: одна открытая просьба, после отправки книги просить нельзя;
//   2) ни нашей прибыли, ни цены семьи, ни чужих заказов нет ни на экране, ни в файле; сотруднику раздел закрыт;
//   3) команда видит долг, выручку, себестоимость и прибыль; «Оплачено» и ответ на доплату по запасному PIN не нажать.
// Типографии, почты и заказы выдуманные, свои на каждый прогон, база локальная; после прогона всё своё удаляем.
import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { emailHmac } from "../lib/auth/core";
import { db, enterByEmail, must, tidy } from "./centers-support";
import { adminLogin, E2E_ENV } from "./support";

const ON = E2E_ENV.FLAGS_ON.split(",").includes("print_partners_v1");
test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.171" } });
test.beforeEach(() => test.skip(!ON, "print_partners_v1 выключен"));

const run = Date.now().toString(36);
const mail = { boss: `settle-boss-${run}@e2e.test`, staff: `settle-staff-${run}@e2e.test` };
/** Наши деньги, каких больше нигде нет: увидели хоть одно число у типографии — утечка. */
const OURS = { price_kzt: 987_653, paid_kzt: 876_542, cost_kzt: 765_431, profit_kzt: 123_459 };
const OTHER_SUM = 654_321;
/** Прошлый месяц: он закончился, его можно оплатить */
const SENT = (() => {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 10, 6)).toISOString();
})();
const MONTH = SENT.slice(0, 7);

const partners: string[] = [];
const orders: string[] = [];

async function partner(name: string): Promise<string> {
  const { id } = await must<{ id: string }>("типография", db().from("print_partners").insert({ name, status: "active" }).select("id").single());
  partners.push(id);
  return id;
}

async function order(partnerId: string, sum: number, sent: boolean): Promise<{ id: string; number: number }> {
  const row = await must<{ id: string; number: number }>(
    "заказ типографии",
    db()
      .from("print_orders")
      .insert({
        source: "family", order_id: randomUUID(), country: "KZ", kind: "standard", copies: 2, pages: 120, partner_id: partnerId, partner_sum: sum, partner_currency: "KZT", lead_days: 7,
        status: sent ? "sent" : "file_ok", created_at: SENT, assigned_at: SENT, ...(sent ? { sent_at: SENT } : {}),
      })
      .select("id, number")
      .single(),
  );
  orders.push(row.id);
  await must("наши деньги", db().from("print_order_money").insert({ print_order_id: row.id, ...OURS, snapshot: { settings: "наши настройки" } }));
  if (sent) await must("история", db().from("print_order_events").insert({ print_order_id: row.id, action: "send", from_status: "ready", to_status: "sent", side: "partner", partner_id: partnerId, key: "seed", at: SENT }));
  return row;
}

const surcharge = (o: { id: string }, partnerId: string, v: Record<string, unknown>) =>
  must("доплата", db().from("print_surcharges").insert({ print_order_id: o.id, partner_id: partnerId, currency: "KZT", created_at: SENT, ...v }));

async function member(partnerId: string, email: string, role: "manager" | "staff") {
  const [me] = await must<{ id: string }[]>("аккаунт", db().from("accounts").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, email)));
  await must("сотрудник", db().from("print_members").insert({ partner_id: partnerId, account_id: me!.id, role }));
}

async function enter(page: Page, email: string) {
  await page.goto("/login?next=%2Fprint");
  await enterByEmail(page, email);
  await expect(page).not.toHaveURL(/\/login/);
}

test.afterAll(async () => {
  if (!partners.length) return;
  for (const t of ["print_order_events", "print_order_money", "print_surcharges", "print_warnings"]) await db().from(t).delete().in("print_order_id", orders);
  await db().from("print_orders").delete().in("id", orders);
  for (const t of ["print_payouts", "print_members"]) await db().from(t).delete().in("partner_id", partners);
  await db().from("print_partners").delete().in("id", partners);
  // история и деньги заказа только пополняются (база не даёт их стереть) — тогда хотя бы не оставляем живую типографию соседним спекам
  await db().from("print_partners").update({ status: "paused" }).in("id", partners);
});

test("расчёты: месяц типографии, файл, наши деньги", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  const name = `Тестовая типография ${run}`;
  const [mine, other] = [await partner(name), await partner(`Другая типография ${run}`)];
  const done = await order(mine, 41_000, true);
  const now = await order(mine, 20_000, false);
  const alien = await order(other, OTHER_SUM, true);
  await surcharge(done, mine, { amount: 2_500, amount_kzt: 2_500, reason: "=1+1 плотная бумага", status: "accepted", decided_at: SENT });
  await surcharge(now, mine, { amount: 1_700, amount_kzt: 1_700, reason: "Срочная печать", status: "asked" });
  await surcharge(alien, other, { amount: 3_333, amount_kzt: 3_333, reason: "Чужая причина", status: "accepted", decided_at: SENT });
  const never = [...Object.values(OURS), OTHER_SUM, OURS.profit_kzt - 2_500].map(String);
  const clean = (body: string, where: string) => {
    const flat = body.replace(/&nbsp;/g, "").replace(/\s/g, "");
    for (const v of [...never, "Чужаяпричина", "Другаятипография"]) expect(flat.includes(v), `${where}: ${v}`).toBe(false);
  };

  await test.step("руководитель: месяц, доплаты отдельно, к выплате", async () => {
    await enter(page, mail.boss);
    await member(mine, mail.boss, "manager");
    await page.goto("/print/money");
    const month = page.getByTestId("settle-months").locator(`[data-month="${MONTH}"]`);
    await expect(month).toHaveAttribute("data-status", "closed");
    await expect(month).toContainText(/41\s000/);
    await expect(month).toContainText(/2\s500/);
    await expect(month.getByTestId("settle-topay")).toContainText(/43\s500/);
    await expect(page.getByTestId("surcharge-list").locator("[data-status=asked]")).toContainText(/1\s700/);
    clean(await page.content(), "экран");
    await tidy(page, "print-money");
  });

  await test.step("файл: свои заказы, формула остаётся текстом", async () => {
    const r = await page.request.get("/print/money/csv");
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"]).toContain("text/csv");
    expect(r.headers()["cache-control"]).toContain("no-store");
    const text = await r.text();
    const row = text.split(/\r?\n/).filter((l) => l.includes(String(done.number)) && l.includes("41000"));
    expect(row).toHaveLength(1);
    expect(row[0]).toContain("43500");
    expect(text).toContain("плотная бумага");
    expect(text).not.toMatch(/(^|[;,"\n])=1/);
    clean(text, "файл");
  });

  await test.step("просьба о доплате из карточки заказа: одна открытая, наших денег на экране нет", async () => {
    const ask = await order(mine, 15_000, false);
    await page.goto(`/print/orders/${ask.id}`);
    const form = page.getByTestId("surcharge-form");
    await form.locator("[name=amount]").fill("1 250,5");
    await form.locator("[name=reason]").fill("Обложка из ткани");
    await form.getByTestId("surcharge-send").click();
    await expect(page.getByTestId("surcharge-note")).toHaveAttribute("data-note", "asked");
    await expect(page.getByTestId("surcharge").locator("[data-status=asked]")).toContainText("Обложка из ткани");
    await expect(form).toHaveCount(0);
    const rows = await must<{ amount: number | string; status: string }[]>("просьба", db().from("print_surcharges").select("amount, status").eq("print_order_id", ask.id));
    expect(rows.map((r) => [Number(r.amount), r.status])).toEqual([[1251, "asked"]]); // тенге без тиынов: округляем до целого
    clean(await page.content(), "карточка заказа");
    await tidy(page, "print-order-surcharge");
    await page.goto(`/print/orders/${done.id}`); // книга уже отправлена: просить поздно, согласованная доплата видна
    await expect(page.getByTestId("surcharge").locator("[data-status=accepted]")).toContainText(/2\s500/);
    await expect(form).toHaveCount(0);
  });

  await test.step("сотруднику раздел закрыт, постороннему — вход", async () => {
    const ctx = await browser.newContext({ ...(baseURL ? { baseURL } : {}), extraHTTPHeaders: { "x-forwarded-for": "198.51.100.172" } });
    const staff = await ctx.newPage();
    expect((await staff.request.get("/print/money/csv")).status()).toBe(401);
    expect((await staff.request.get("/admin/print/money/csv")).status()).toBe(401);
    await enter(staff, mail.staff);
    await member(mine, mail.staff, "staff");
    expect((await staff.goto("/print/money"))?.status()).toBe(404);
    expect((await staff.request.get("/print/money/csv")).status()).toBe(404);
    await ctx.close();
  });

  await test.step("команда: долг, прибыль, доплаты; менять деньги — только со свежим кодом", async () => {
    const ctx = await browser.newContext({ ...(baseURL ? { baseURL } : {}), viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.173" } });
    const team = await ctx.newPage();
    await adminLogin(team, "/admin");
    await team.goto(`/admin/print/money?m=${MONTH}`);
    await expect(team.getByTestId("print-debts")).toContainText(name);
    await expect(team.getByTestId("print-debts")).toContainText(/43\s500/);
    const line = team.getByTestId("print-lines").locator(`[data-order="${done.number}"]`);
    await expect(line).toContainText(/120\s959/); // 123 459 − 2 500 доплаты
    await expect(line).toContainText(/987\s653/);
    await expect(team.getByTestId("need-code")).toBeVisible();
    await expect(team.getByTestId("mark-paid")).toHaveCount(0);
    await tidy(team, "admin-print-money");
    for (const what of ["orders", "partners"]) {
      const r = await team.request.get(`/admin/print/money/csv?what=${what}`);
      expect(r.status(), what).toBe(200);
      expect(await r.text(), what).toContain(name);
    }
    await team.getByTestId("to-surcharges").click();
    await expect(team).toHaveURL(/\/admin\/print\/surcharges/);
    const asked = team.getByTestId("surcharges-asked").locator(`[data-order="${now.number}"]`);
    await expect(asked).toContainText("Срочная печать");
    await expect(asked).toContainText(name);
    await expect(team.getByTestId("surcharge-accept")).toHaveCount(0);
    await tidy(team, "admin-print-surcharges");
    await ctx.close();
  });
});
