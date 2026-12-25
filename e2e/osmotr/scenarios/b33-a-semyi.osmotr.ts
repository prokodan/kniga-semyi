// Б3-3, область 10: «Семьи» и деньги — 10-28, 10-30…10-38, 10-43, А-7, П-23. Входим по запасному PIN: суперадмина в базе
// этого задания быть не должно (иначе «Показать данные семьи» закрыто), поэтому файл идёт по порядку и без b33-a-super.
import { test, type Page } from "@playwright/test";
import { ago, byPin, DAY, db, expect, must, press, pressAsked, runJob, seen, settle } from "../b33";
import { osmotr, type Osm } from "../stand";
import { planOffer } from "../../plan-shop";
import { fillDelivery } from "../../delivery";

test.describe.configure({ mode: "default" });

type Order = { id: string; number: string; status: string; amount_kzt: number; refunded_kzt: number; print_stage: string | null };
const orders = (family: string) => must<Order[]>("заказы", db().from("orders").select("id, number, status, amount_kzt, refunded_kzt, print_stage").eq("family_id", family).order("created_at"));
const rights = async (family: string) => (await must<{ sku: string }[]>("права", db().from("entitlements").select("sku").eq("family_id", family).is("revoked_at", null))).map((r) => r.sku).sort().join(", ") || "прав нет";
const state = async (family: string) => `${(await orders(family)).map((o) => `№ ${o.number} ${o.status} ${o.refunded_kzt}/${o.amount_kzt}`).join("; ")}; права: ${await rights(family)}`;

/** Купить с экрана «Тариф и покупки», демо-оплата. */
async function buy(page: Page, token: string, plan: string) {
  await page.goto(`/checkout/${token}/plan`);
  await planOffer(page, plan).cta.click();
  await page.waitForURL(new RegExp(`/checkout/${token}\\?plan=${plan}$`));
  await fillDelivery(page);
  await page.getByRole("button", { name: "Оплатить (демо)" }).click();
  await page.waitForURL(new RegExp(`/f/${token}\\?paid=1`));
}
const MONEY = "/admin/families?view=money"; // 3А: заявки на возврат — «Деньги → Оплаты и возвраты»
const PRINT = "/admin/centers/print"; // 3А: заказы семей в печать — «Печать»
// Карточка дорисовывается после загрузки: раскрытый раньше раздел закрывается, а нажатие уходит в пустоту — ждём конца.
const open = async (p: Page, id: string) => {
  await p.goto(`/admin/families?lab=${id.slice(0, 8)}`);
  await settle(p, 600);
};
const card = (p: Page, id: string) => p.locator(`[data-family="${id}"]`);

async function refund(p: Page, id: string, number: string, reason: string, net = false): Promise<string> {
  await open(p, id);
  const box = card(p, id).locator("details").filter({ has: p.locator("summary", { hasText: `Вернуть заказ № ${number}` }) });
  if (!(await box.count())) return `кнопки «Вернуть заказ № ${number}» в карточке нет; есть: ${(await card(p, id).locator("summary").allInnerTexts()).join(" | ")}`;
  await box.locator("summary").click();
  await box.locator("select[name=reason]").selectOption(reason);
  if (net) await box.locator("[name=net]").check();
  return press(p, box.locator("button[type=submit]"));
}
async function part(p: Page, id: string, number: string, amount: string, reason = "family_request", raw = false): Promise<string> {
  await open(p, id);
  const box = card(p, id).locator(`[data-partial-refund="${number}"]`);
  await box.locator("summary").click();
  if (raw) await box.locator("form").evaluate((f: HTMLFormElement) => { f.noValidate = true; (f.elements.namedItem("amount") as HTMLInputElement).type = "text"; });
  await box.locator("[name=amount]").fill(amount);
  await box.locator("select[name=reason]").selectOption(reason);
  return press(p, box.locator("button[type=submit]"));
}
const owned = async (osm: Osm, what: string, page?: Page) => {
  const mail = osm.email(what);
  return { mail, ...(await osm.start({ what, email: mail, page })) };
};
async function cabinet(page: Page, id: string) {
  await page.goto(`/account/books/${id}`);
}
async function askRefund(page: Page, id: string, number: string) {
  await cabinet(page, id);
  const o = page.locator(`[data-order="${number}"]`);
  await o.getByTestId("refund-open").click();
  await o.getByTestId("refund-reason").selectOption("changed_mind");
  await o.getByTestId("refund-send").click();
  await expect(page.getByTestId("cabinet-ok")).toBeVisible();
}

osmotr("10-28 Фильтры списка семей", { role: "PIN-админки", timeoutMin: 10 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Фильтр", page });
  // много семей, чтобы появилось «Показать ещё»
  await must("семьи", db().from("families").insert(Array.from({ length: 45 }, (_, i) => ({ name: `Б3-3 Список ${i}` }))));
  const p = await byPin(osm);
  const count = () => p.locator("[data-family]").count();
  const source = p.getByRole("navigation", { name: "Источник семьи" }); // «Центры» есть и в меню админки
  await osm.step("Все семьи", () => p.goto("/admin/families"), { page: p });
  for (const name of ["Сами (/start)", "Центры", "Все"]) {
    await osm.check(`Фильтр «${name}»`, async () => {
      await source.getByRole("link", { name, exact: true }).click();
      await expect(source.getByRole("link", { name, exact: true })).toHaveAttribute("aria-current", "page");
      const n = await count();
      await p.reload();
      osm.note(`адрес ${new URL(p.url()).search || "без фильтра"}; карточек ${n}, после обновления ${await count()}; ${await seen(p, "main section")}`);
    }, { page: p });
  }
  await osm.check("«Скрыть демо»", async () => {
    await p.getByRole("link", { name: /скрыть демо/ }).click();
    await expect(p.getByRole("link", { name: /демо скрыты/ })).toBeVisible();
    osm.note(`имена демо на странице: ${await p.locator("[data-family]", { hasText: /Пак|Хан|Ким/ }).count()}`);
  }, { page: p });
  await osm.check("«Показать ещё» и «Показать все»", async () => {
    const more = p.locator("[data-more]");
    const n0 = await count();
    osm.note(await seen(p, "[data-more]"));
    await more.getByRole("link", { name: /Показать ещё/ }).click();
    await expect.poll(count).toBeGreaterThan(n0);
    const n1 = await count();
    if (await more.count()) await more.getByRole("link", { name: /Показать все/ }).click();
    await expect(more).toHaveCount(0);
    osm.note(`${n0} → ${n1} → ${await count()}`);
  }, { page: p });
  await osm.check("Имён и ссылок в списке нет", async () => {
    const text = await p.locator("main").innerText();
    expect(text).not.toContain("Б3-3 Список");
    expect(text).not.toContain(osm.bookName("Фильтр"));
    expect(await p.content()).not.toContain(a.token);
  }, { page: p, shot: false });
});

osmotr("10-30 Данные семьи на 15 минут", { role: "PIN-админки" }, async ({ page, osm }) => {
  const mail = osm.email("vladelets");
  const a = await osm.start({ what: "Раскрытие", email: mail, page });
  const p = await byPin(osm);
  const reveal = () => p.locator(`[data-reveal="${a.id}"]`);
  await osm.check("Без причины не открывается", async () => {
    await open(p, a.id);
    await reveal().locator("summary").click();
    await reveal().getByRole("button", { name: "Показать данные семьи" }).click();
    await expect(card(p, a.id)).not.toHaveAttribute("data-open", "true");
    await expect(card(p, a.id)).not.toContainText(osm.bookName("Раскрытие"));
  }, { page: p });
  await osm.check("С причиной: имя и ссылки", async () => {
    await reveal().locator("select[name=reason]").selectOption({ index: 1 });
    osm.note(await press(p, reveal().getByRole("button", { name: "Показать данные семьи" })));
    await expect(card(p, a.id)).toContainText(osm.bookName("Раскрытие"));
    osm.note(`ссылки карточки: ${(await card(p, a.id).getByRole("link").allInnerTexts()).join(", ")}`);
  }, { page: p });
  for (const name of [/Семья и главы/, /^Книга/, /Словарь имён/]) {
    await osm.check(`Ссылка ${name.source}`, async () => {
      await open(p, a.id);
      const l = card(p, a.id).getByRole("link", { name }).first();
      const [tab] = (await l.getAttribute("target")) === "_blank" ? await Promise.all([p.context().waitForEvent("page"), l.click()]) : [p, await l.click()];
      await settle(tab);
      osm.note(await seen(tab, "body", 160));
      if (tab !== p) await tab.close();
    }, { page: p });
  }
  await osm.check("«Скрыть сейчас»", async () => {
    await open(p, a.id);
    await expect(p.getByText("🔓 Открыты данные семей: 1")).toBeVisible();
    await press(p, p.getByRole("button", { name: "Скрыть сейчас" }));
    await expect(card(p, a.id)).not.toContainText(osm.bookName("Раскрытие"));
  }, { page: p });
  await osm.check("Семья видит просмотр в журнале", async () => {
    await cabinet(page, a.id);
    const log = page.getByText(/[Жж]урнал доступа|Кто открывал/).first();
    await log.scrollIntoViewIfNeeded();
    const rows = await must<{ action: string; actor_kind: string }[]>("журнал", db().from("access_log").select("action, actor_kind").eq("family_id", a.id));
    osm.note(`журнал: ${rows.map((r) => `${r.actor_kind}:${r.action}`).join(", ")}`);
  });
});

osmotr("10-31, 10-32 Заявка из кабинета, вторая попытка, удалённая книга", { role: "владелец, PIN-админки", timeoutMin: 12 }, async ({ page, osm }) => {
  const a = await owned(osm, "Возврат");
  await buy(page, a.token, "digital-2");
  const n1 = (await orders(a.id))[0]!.number;
  await osm.step("Владелец просит вернуть деньги", () => askRefund(page, a.id, n1));
  const p = await byPin(osm);
  const row = p.locator(`[data-refund-request="${n1}"]`);
  await osm.step("Заявка в очереди", () => p.goto(MONEY), { page: p });
  const twin = await p.context().newPage();
  await twin.goto(MONEY);
  await osm.check("10-31 «Вернуть и снять права»", async () => {
    osm.note(await pressAsked(p, row, /^Вернуть/, "Да, вернуть деньги"));
    await expect(row).toHaveCount(0);
    osm.note(await state(a.id));
    expect((await orders(a.id))[0]).toMatchObject({ status: "refunded", refunded_kzt: 14_900 });
  }, { page: p });
  await osm.check("10-31 Повторное нажатие в старой вкладке", async () => {
    osm.note(await pressAsked(twin, twin.locator(`[data-refund-request="${n1}"]`), /^Вернуть/, "Да, вернуть деньги"));
    osm.note(await state(a.id));
    expect((await orders(a.id))[0]!.refunded_kzt).toBe(14_900);
  }, { page: twin });
  await osm.check("10-31 Кабинет семьи после возврата", async () => {
    await cabinet(page, a.id);
    osm.note(await page.locator(`[data-order="${n1}"]`).innerText());
    await expect(page.locator(`[data-order="${n1}"]`)).toContainText(/возвращ/i);
  });

  const other = await osm.person();
  const b = await owned(osm, "Удалена", other);
  await buy(other, b.token, "digital-2");
  const n2 = (await orders(b.id))[0]!.number;
  await askRefund(other, b.id, n2);
  const orderId = (await orders(b.id))[0]!.id;
  await osm.check("10-32 Книгу удалили, прошло 7 дней", async () => {
    await must("удаление", db().from("families").update({ deletion_scheduled_at: ago(8 * DAY), deletion_by: "owner" }).eq("id", b.id));
    osm.note(`задание: ${JSON.stringify(await runJob(p, "families.deletion_due"))}`);
    const left = await must<{ id: string }[]>("семья", db().from("families").select("id").eq("id", b.id));
    expect(left.length).toBe(0);
    await p.goto(MONEY);
    const r = p.locator(`[data-refund-request="${n2}"]`);
    await expect(r.getByTestId("refund-family-deleted")).toBeVisible();
    osm.note(await r.innerText());
  }, { page: p });
  await osm.check("10-32 Возврат по номеру заказа", async () => {
    osm.note(await pressAsked(p, p.locator(`[data-refund-request="${n2}"]`), /^Вернуть/, "Да, вернуть деньги"));
    const o = await must<Order>("заказ", db().from("orders").select("status, refunded_kzt, amount_kzt").eq("id", orderId).single());
    osm.note(`${o.status} ${o.refunded_kzt}/${o.amount_kzt}`);
    expect(o).toMatchObject({ status: "refunded", refunded_kzt: 14_900 });
    await expect(p.locator(`[data-refund-request="${n2}"]`)).toHaveCount(0);
  }, { page: p });
});

osmotr("10-33, 10-34 Возврат целиком и частью", { role: "PIN-админки", timeoutMin: 12 }, async ({ page, osm }) => {
  page.setDefaultTimeout(30_000);
  const a = await osm.start({ what: "Часть", page });
  await buy(page, a.token, "digital-2");
  const n = (await orders(a.id))[0]!.number;
  const p = await byPin(osm);
  await osm.check("10-34 Часть: 5 000 ₸", async () => {
    osm.note(await part(p, a.id, n, "5000"));
    osm.note(await state(a.id));
    expect((await orders(a.id))[0]).toMatchObject({ status: "partially_refunded", refunded_kzt: 5_000 });
    expect(await rights(a.id)).not.toBe("прав нет");
  }, { page: p });
  for (const typed of ["5 000", "сто", ""])
    await osm.check(`10-34 Обычный браузер, набрано «${typed || "ничего"}»`, async () => {
      await open(p, a.id);
      const box = card(p, a.id).locator(`[data-partial-refund="${n}"]`);
      await box.locator("summary").click();
      await box.locator("[name=amount]").click(); // как человек: раздел раскрывается плавно, до конца пробел из «5 000» попадал в заголовок и закрывал его
      await box.locator("[name=amount]").pressSequentially(typed);
      osm.note(`в поле: «${await box.locator("[name=amount]").inputValue()}»; подсказка: ${await box.locator("[name=amount]").evaluate((e: HTMLInputElement) => e.validationMessage)}`);
      await box.locator("select[name=reason]").selectOption("family_request");
      osm.note(`перед нажатием: ${await box.locator("button[type=submit]").innerText()}`);
      await box.locator("button[type=submit]").click({ noWaitAfter: true });
      await p.waitForTimeout(2_500);
      osm.note(await state(a.id));
    }, { page: p });
  for (const [bad, why] of [["0", "ноль"], ["-5", "минус"], ["100.5", "дробь"], ["50000", "больше остатка"]] as const) {
    await osm.check(`10-34 Неверная сумма: ${why}`, async () => {
      osm.note(await part(p, a.id, n, bad, "family_request", true));
      const o = (await orders(a.id))[0]!;
      osm.note(await state(a.id));
      expect(o.refunded_kzt).toBeGreaterThanOrEqual(5_000);
      expect(o.refunded_kzt).toBeLessThan(14_900);
    }, { page: p });
  }
  await osm.check("10-34 Подсказка браузера при сумме больше остатка", async () => {
    await open(p, a.id);
    const box = card(p, a.id).locator(`[data-partial-refund="${n}"]`);
    if (!(await box.count())) return osm.note("формы уже нет: остаток возвращён");
    await box.locator("summary").click();
    await box.locator("[name=amount]").fill("50000");
    osm.note(`подсказка: ${await box.locator("[name=amount]").evaluate((e: HTMLInputElement) => e.validationMessage)}`);
  }, { page: p });
  await osm.check("10-34 Ровно весь остаток: частью нельзя, кнопкой «Вернуть остаток» можно", async () => {
    const o = (await orders(a.id))[0]!;
    await open(p, a.id);
    const box = card(p, a.id).locator(`[data-partial-refund="${n}"]`);
    await box.locator("summary").click();
    const sum = box.locator("[name=amount]");
    await sum.fill(String(o.amount_kzt - o.refunded_kzt));
    expect(await sum.evaluate((e: HTMLInputElement) => e.validity.rangeOverflow), "весь остаток как «часть» браузер не отправит").toBe(true);
    osm.note(`подсказка: ${await sum.evaluate((e: HTMLInputElement) => e.validationMessage)}`);
    osm.note(await refund(p, a.id, n, "family_request"));
    osm.note(await state(a.id));
    expect((await orders(a.id))[0]).toMatchObject({ status: "refunded", refunded_kzt: 14_900 });
    expect(await rights(a.id)).toBe("прав нет");
  }, { page: p });
  const b = await osm.start({ what: "Целиком", page });
  await buy(page, b.token, "digital-2");
  const m = (await orders(b.id))[0]!.number;
  await osm.check("10-33 Без причины", async () => {
    await open(p, b.id);
    const box = card(p, b.id).locator("details").filter({ has: p.locator("summary", { hasText: `Вернуть заказ № ${m}` }) });
    await box.locator("summary").click();
    await box.locator("button[type=submit]").click();
    expect((await orders(b.id))[0]!.status).toBe("paid");
  }, { page: p });
  await osm.check("10-33 Весь заказ", async () => {
    osm.note(await refund(p, b.id, m, "family_request"));
    osm.note(await state(b.id));
    expect((await orders(b.id))[0]).toMatchObject({ status: "refunded", refunded_kzt: 14_900 });
    expect(await rights(b.id)).toBe("прав нет");
    const log = await must<{ resource: string }[]>("журнал", db().from("access_log").select("resource").eq("family_id", b.id).eq("action", "refund"));
    osm.note(`записей в журнале: ${log.length}`);
  }, { page: p });
  await osm.check("10-33 Уже возвращённый заказ: кнопки нет", async () => {
    await open(p, b.id);
    await expect(card(p, b.id).getByText(`Вернуть заказ № ${m}`)).toHaveCount(0);
    osm.note(await card(p, b.id).innerText().then((t) => t.replace(/\s+/g, " ").slice(0, 300)));
  }, { page: p });
  await osm.check("Книга семьи после возврата", () => page.goto(`/f/${b.token}`));
});

/** Книга и вторая книга той же почты со скидкой: первую возвращают за вычетом скидки второй. */
async function twoBooks(page: Page, osm: Osm) {
  const a = await owned(osm, "Первая");
  await buy(page, a.token, "digital-2");
  await page.goto(`/f/${a.token}`);
  await page.getByTestId("second-book").click();
  await page.getByTestId("start-country-next").click();
  await page.getByLabel("Имя, как зовут в семье").fill("Б3-3 Вымышленный Пётр");
  await page.getByLabel("Как назовём книгу?").fill(osm.bookName("Вторая"));
  await page.getByRole("checkbox", { name: /рассказ записывается/ }).check();
  const mail = page.getByTestId("start-email");
  if (await mail.count()) await mail.fill(a.mail);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByTestId("start-owner-code").or(page.getByRole("heading", { name: "Книга создана ✓" }))).toBeVisible({ timeout: 60_000 });
  if (await page.getByTestId("start-owner-code").count()) await osm.code(page);
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 60_000 });
  const token2 = new URL(page.url()).pathname.split("/").pop()!;
  const id2 = await osm.book(token2);
  await osm.step("Вторая книга за 11 920 ₸", () => buy(page, token2, "digital-2"));
  osm.note(await state(id2));
  return { a, id2, n: (await orders(a.id))[0]!.number };
}

osmotr("П-23 Вторая книга со скидкой: возврат из заявки", { role: "владелец, PIN-админки", timeoutMin: 14 }, async ({ page, osm }) => {
  const { a, id2, n } = await twoBooks(page, osm);
  await askRefund(page, a.id, n);
  const p = await byPin(osm);
  await p.goto(MONEY);
  const r = p.locator(`[data-refund-request="${n}"]`);
  await osm.check("П-23 Без отметки «Скидку проверил» возврат не уходит", async () => {
    const box = r.locator("details");
    osm.note(await box.locator("summary").innerText());
    await box.locator("summary").click();
    await expect(box).toContainText(/Вернём 11.920.₸, удержим 2.980.₸/);
    await box.getByRole("button", { name: "Да, вернуть деньги" }).click();
    expect(await box.locator("[name=net]").evaluate((e: HTMLInputElement) => e.validity.valueMissing)).toBe(true);
    expect((await orders(a.id))[0]!.status).toBe("paid");
  }, { page: p });
  await osm.check("П-23 С отметкой: деньги за вычетом, заявка ушла", async () => {
    await p.goto(MONEY);
    osm.note(await pressAsked(p, r, /^Вернуть/, "Да, вернуть деньги"));
    osm.note(`первая: ${await state(a.id)}; вторая: ${await state(id2)}`);
    await expect(r, "заявка ушла из очереди").toHaveCount(0, { timeout: 3000 });
    expect((await orders(a.id))[0]).toMatchObject({ status: "refunded", refunded_kzt: 11_920 });
    expect((await orders(id2))[0]!.status).toBe("paid");
  }, { page: p });
});

osmotr("10-35 Вторая книга со скидкой: возврат из карточки", { role: "владелец, PIN-админки", timeoutMin: 14 }, async ({ page, osm }) => {
  const { a, id2, n } = await twoBooks(page, osm);
  const p = await byPin(osm);
  await osm.check("10-35 Из карточки без галочки", async () => {
    osm.note(await refund(p, a.id, n, "family_request"));
    expect((await orders(a.id))[0]!.status).toBe("paid");
  }, { page: p });
  await osm.check("10-35 Из карточки с галочкой", async () => {
    osm.note(await refund(p, a.id, n, "family_request", true));
    osm.note(`первая: ${await state(a.id)}; вторая: ${await state(id2)}`);
    expect((await orders(a.id))[0]).toMatchObject({ status: "refunded", refunded_kzt: 11_920 });
    expect((await orders(id2))[0]!.status).toBe("paid");
  }, { page: p });
});

osmotr("10-36, 10-37 Печать: отметки и возврат", { role: "владелец, PIN-админки", timeoutMin: 14 }, async ({ page, osm }) => {
  page.setDefaultTimeout(30_000);
  const a = await owned(osm, "Печать");
  await buy(page, a.token, "digital-2");
  await buy(page, a.token, "print-1");
  const [d, pr] = await orders(a.id);
  const p = await byPin(osm);
  const row = p.locator(`[data-print-order="${pr!.number}"]`);
  await osm.check("10-36 Книга, зачтённая в печати", async () => {
    osm.note(await refund(p, a.id, d!.number, "family_request", true));
    osm.note(await state(a.id));
    expect((await orders(a.id))[0]!.status).toBe("paid");
  }, { page: p });
  await osm.check("10-37 «Передано в типографию»: спрашивает, потом отмечает", async () => {
    await p.goto(PRINT);
    await expect(row).toHaveAttribute("data-print-status", "paid");
    osm.note(await pressAsked(p, row, "Передано в типографию", "Да, книга в типографии"));
    await expect(row).toHaveAttribute("data-print-status", "sent_to_print");
    osm.note(`обратной кнопки «вернуть отметку»: ${await row.getByRole("button").allInnerTexts().then((t) => t.join(", "))}`);
  }, { page: p });
  await osm.check("10-37 Семья видит «в типографии», возврата нет", async () => {
    await cabinet(page, a.id);
    const o = page.locator(`[data-order="${pr!.number}"]`);
    osm.note(await o.innerText());
    await expect(o.getByTestId("print-status")).toHaveAttribute("data-print-status", "sent_to_print");
    await expect(o.getByTestId("refund-open")).toHaveCount(0);
  });
  await osm.check("10-36 Возврат печати из типографии: просьба семьи", async () => {
    osm.note(await refund(p, a.id, pr!.number, "family_request", true));
    expect((await orders(a.id))[1]!.status).toBe("paid");
  }, { page: p });
  await osm.check("10-37 «Отправлено семье»", async () => {
    await p.goto(PRINT);
    osm.note(await press(p, row.getByRole("button", { name: "Отправлено семье" })));
    osm.note(`строка в очереди: ${await row.count()}`);
    await cabinet(page, a.id);
    await expect(page.locator(`[data-order="${pr!.number}"]`).getByTestId("print-status")).toHaveAttribute("data-print-status", "shipped");
  }, { page: p });
  await osm.check("10-37 Кабинет семьи: отправлено", () => cabinet(page, a.id));
  await osm.check("10-36 Возврат печати: брак", async () => {
    const opts = await (async () => { await open(p, a.id); return card(p, a.id).locator("select[name=reason]").first().locator("option").evaluateAll((l) => l.map((o) => `${(o as HTMLOptionElement).value}=${o.textContent}`)); })();
    osm.note(opts.join("; "));
    const defect = opts.map((o) => o.split("=")[0]!).find((v) => /defect|brak|quality/.test(v));
    expect(defect, "причина «брак» есть").toBeTruthy();
    osm.note(await refund(p, a.id, pr!.number, defect!));
    osm.note(await state(a.id));
    expect((await orders(a.id))[1]!.status).toBe("refunded");
  }, { page: p });
});

osmotr("10-36, 10-43, А-7 Аудиокнига: возврат и повтор сборки", { role: "PIN-админки", timeoutMin: 12 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Вслух", page });
  const r = await page.request.post(`/api/families/${a.token}/audiobook/buy`, { data: { kind: "base", lang: "ru" } });
  expect(r.status()).toBe(201);
  const p = await byPin(osm);
  // 3А: поля с номером семьи больше нет, кнопка — в карточке семьи (А-7: короткий номер не подходил)
  const retry = async () => {
    await open(p, a.id);
    return press(p, card(p, a.id).getByRole("button", { name: "Собрать аудиокнигу ещё раз" }));
  };
  const books = () => must<{ track: string; status: string }[]>("аудиокниги", db().from("audiobooks").select("track, status").eq("family_id", a.id));
  const line = async () => (await books()).map((b) => `${b.track}:${b.status}`).join(", ");
  await osm.check("10-43 А-7 Номер семьи вводить не нужно; остановившихся сборок нет", async () => {
    const said = await retry();
    osm.note(`${said}; ${await line()}`);
    expect(said).toContain("остановившихся сборок нет");
  }, { page: p });
  await osm.check("10-43 Сборка упала, повтор", async () => {
    await must("сбой", db().from("audiobooks").update({ status: "failed", confirmed_at: ago(3_600_000), error: "b33" }).eq("family_id", a.id).eq("track", "A")).catch(async () =>
      must("сбой", db().from("audiobooks").update({ status: "failed", confirmed_at: ago(3_600_000) }).eq("family_id", a.id).eq("track", "A")));
    await page.goto(`/f/${a.token}/audiobook`);
    osm.note(`семья видит: ${await seen(page, "main", 300)}`);
    const said = await retry();
    osm.note(`${said}; ${await line()}`);
    expect(said).toContain("сборка снова в очереди");
  }, { page: p });
  await osm.check("Аудиокнига у семьи после повтора", () => page.goto(`/f/${a.token}/audiobook`));
  await osm.check("10-36 Возврат, когда диктор уже пишет", async () => {
    await must("диктор", db().from("audiobooks").update({ status: "building" }).eq("family_id", a.id).eq("track", "A"));
    osm.note(await refund(p, a.id, (await orders(a.id))[0]!.number, "family_request"));
    osm.note(await state(a.id));
  }, { page: p });
});

osmotr("10-38 Удаление по обращению и отмена", { role: "владелец, PIN-админки", timeoutMin: 10 }, async ({ page, osm }) => {
  const a = await owned(osm, "Удалить");
  const p = await byPin(osm);
  const short = a.id.slice(0, 8);
  const del = async (phrase: string) => {
    await open(p, a.id);
    const box = p.locator(`[data-delete="${a.id}"]`);
    await box.locator("summary").click();
    await box.locator("select[name=reason]").selectOption({ index: 1 });
    await box.locator("[name=confirm]").fill(phrase);
    return press(p, box.getByRole("button", { name: "Запланировать удаление" }));
  };
  const at = async () => (await must<{ deletion_scheduled_at: string | null }>("семья", db().from("families").select("deletion_scheduled_at").eq("id", a.id).single())).deletion_scheduled_at;
  for (const bad of [`удалить ${short}`, "УДАЛИТЬ", `УДАЛИТЬ ${short} `])
    await osm.check(`Неточная фраза: ${bad.replace(short, "код")}${bad.endsWith(" ") ? "(пробел в конце)" : ""}`, async () => {
      osm.note(await del(bad));
      expect(await at()).toBeNull();
    }, { page: p });
  await osm.check("Точная фраза: удаление через 7 дней", async () => {
    osm.note(await del(`УДАЛИТЬ ${short}`));
    expect(await at()).toBeTruthy();
    await p.goto("/admin/families#requests");
    osm.note(await p.locator(`[data-deletion="${short}"]`).innerText());
  }, { page: p });
  await osm.check("Книга по ссылке не открывается", () => page.goto(`/f/${a.token}`));
  await osm.check("Кабинет владельца: удаление запланировано", () => cabinet(page, a.id));
  await osm.check("«Отменить удаление»", async () => {
    await p.goto("/admin/families#requests");
    osm.note(await press(p, p.locator(`[data-deletion="${short}"]`).getByRole("button", { name: "Отменить удаление" })));
    expect(await at()).toBeNull();
  }, { page: p });
  await osm.check("Книга снова открывается", async () => {
    await page.goto(`/f/${a.token}`);
    await expect(page.getByRole("heading", { name: osm.bookName("Удалить") })).toBeVisible();
  });
});
