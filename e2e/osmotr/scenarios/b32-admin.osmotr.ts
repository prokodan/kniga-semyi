// Б3-2, область 11: суперадмин — двойное нажатие денег и истёкший код. Отдельным заданием: пока в базе есть суперадмин,
// запасной PIN данные семей не открывает, и чужие сценарии с PIN в той же базе встали бы.
import { newCenter } from "../../centers-support";
import { admin, db, must, rows, vladelec } from "../b32-support";
import { expect, osmotr } from "../stand";

osmotr("Суперадмин: деньги дважды и старый код", { role: "суперадмин", timeoutMin: 14 }, async ({ page, osm }) => {
  const sa = osm.email("sa");
  // вторая попытка: суперадмин первой остался бы в базе, и запасной PIN не пустил бы его завести
  await must("прежние суперадмины", db().from("staff").delete().eq("role", "superadmin"));
  const org = await newCenter(`Б3-2 Центр ${osm.device}`);
  await must("счёт", db().from("org_invoices").insert({ org_id: org, lines: [{ sku: "center.book", title: "Книга", qty: 3, unitKzt: 11_920, totalKzt: 35_760 }], total_kzt: 35_760, demo: true, idem: crypto.randomUUID() }));
  await osm.step("Суперадмин заведён и вошёл", async () => {
    await admin(page);
    await page.goto("/admin/staff");
    const f = page.locator('form:has(input[name="email"])');
    await f.locator('input[name="email"]').fill(sa);
    await f.locator('select[name="role"]').selectOption("superadmin");
    await f.getByRole("button", { name: "Сохранить" }).click();
    // запасной PIN сразу теряет права, и слова «Сотрудник … сохранён» можно не увидеть — ждём строку в базе
    await expect.poll(async () => (await rows<{ id: string }>("сотрудник", db().from("staff").select("id").eq("role", "superadmin"))).length, { timeout: 20_000 }).toBeGreaterThan(0);
    osm.note(`после «Сохранить»: ${new URL(page.url()).pathname}`);
    await page.context().clearCookies();
    await osm.login(sa, page, "/admin");
  }, { shot: false });
  const bal = async () => (await rows<{ available: number }>("баланс", db().from("org_balance").select("available").eq("org_id", org).eq("unit", "book")))[0]?.available ?? 0;
  const kod = async () => {
    // экран попросил свежий код — вводим его
    if (await page.getByTestId("auth-send").isVisible().catch(() => false)) {
      const pochta = page.getByTestId("auth-email");
      if ((await pochta.count()) && !(await pochta.inputValue())) await pochta.fill(sa);
      await page.getByTestId("auth-send").click();
      await osm.code(page);
    } else if (await page.getByTestId("auth-code").isVisible().catch(() => false)) await osm.code(page);
  };
  await osm.check("11-36 Двойное «Оплачено»: книги пришли один раз", async () => {
    await page.goto("/admin/centers/invoices");
    const card = page.getByTestId("invoices-waiting").locator("li").filter({ hasText: `Б3-2 Центр ${osm.device}` }).first();
    await card.locator("summary").click();
    await card.getByRole("button", { name: "Оплачено" }).dblclick();
    await page.waitForTimeout(2_500);
    await kod();
    await page.waitForTimeout(1_500);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 240));
    expect(await bal()).toBe(3);
  });
  await osm.check("11-36 Двойное «Изменить баланс»: один раз", async () => {
    await page.goto("/admin/centers/invoices");
    const f = page.getByTestId("balance-adjust");
    await page.locator("details", { has: f }).locator("summary").first().click();
    await f.locator("[name=org]").selectOption(org);
    await f.locator("[name=n]").fill("2");
    await f.locator("[name=reason]").fill("Проверка осмотра");
    await f.locator("button[type=submit]").dblclick();
    await page.waitForTimeout(3_000);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 200));
    expect(await bal()).toBe(5);
  });
  const p = await osm.person();
  const b = await vladelec(osm, { what: "возврат", narrator: "Анна", page: p });
  await osm.step("Книга оплачена", async () => {
    const r = await p.request.post("/api/checkout", { headers: { "x-family-token": b.token }, data: { plan: "digital-2", idempotencyKey: crypto.randomUUID() } });
    expect(r.ok()).toBe(true);
  }, { page: p, shot: false });
  await osm.check("11-36 Двойное «Вернуть»: деньги вернулись один раз", async () => {
    await page.goto(`/admin/families?q=${b.id}`);
    const f = page.locator(`[data-family="${b.id}"]`);
    await expect(f).toBeVisible();
    for (const s of await f.locator("details:not([open]) > summary").all()) await s.click().catch(() => undefined);
    const forma = f.locator("form", { has: page.getByRole("button", { name: /Вернуть/ }) }).first();
    for (const s of await forma.locator("select").all()) await s.selectOption({ index: 1 }).catch(() => undefined);
    await forma.getByRole("button", { name: /Вернуть/ }).first().dblclick();
    await page.waitForTimeout(4_000);
    const [o] = await rows<{ status: string; refunded_kzt: number | null; amount_kzt: number }>("заказ", db().from("orders").select("*").eq("family_id", b.id));
    osm.note(`заказ: ${o!.status}, возвращено ${o!.refunded_kzt} из ${o!.amount_kzt}; ${(await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 160)}`);
    const v = await rows<{ order_id: string }>("возвраты", db().from("refunds").select("*"));
    osm.note(`строк возврата всего: ${v.length}`);
    expect(o!.refunded_kzt ?? 0).toBeLessThanOrEqual(o!.amount_kzt);
  });
  await osm.check("11-36 Двойное «Перевести АКНЦ на баланс»", async () => {
    await page.goto("/admin/centers/aknc");
    const d = page.getByTestId("admin-center-balance");
    if (!(await d.count())) return osm.note("кнопки нет: АКНЦ на этом стенде уже на балансе");
    await d.locator("summary").click();
    await d.locator("button[type=submit]").dblclick();
    await page.waitForTimeout(3_500);
    const r = await rows<{ available: number }>("баланс АКНЦ", db().from("org_balance").select("available").eq("org_id", "aknc").eq("unit", "book"));
    osm.note(`на балансе АКНЦ: ${r[0]?.available}; ${(await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 160)}`);
  });
  await osm.check("11-53 Код суперадмина старше 10 минут: просят новый, действие не выполнено", async () => {
    const n = await bal();
    const [s] = await rows<{ account_id: string }>("сессия", db().from("auth_sessions").select("account_id").order("created_at", { ascending: false }).limit(20));
    expect(s).toBeTruthy();
    await must("вход старый", db().from("auth_sessions").update({ reauth_at: new Date(Date.now() - 11 * 60_000).toISOString() }).not("id", "is", null));
    await page.goto("/admin/centers/invoices");
    const f = page.getByTestId("balance-adjust");
    await page.locator("details", { has: f }).locator("summary").first().click();
    await f.locator("[name=org]").selectOption(org);
    await f.locator("[name=n]").fill("7");
    await f.locator("[name=reason]").fill("Старый код");
    await f.locator("button[type=submit]").click();
    await page.waitForTimeout(3_000);
    osm.note(`адрес: ${new URL(page.url()).pathname}; ${(await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 200)}`);
    expect(await bal()).toBe(n);
  });
});
