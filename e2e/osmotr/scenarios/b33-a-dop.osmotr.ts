// Б3-3, добор: лаборатория жмёт в карточке семьи (10-07), печать семьи из раздела центров (А-5), оператор и просьба Рода (А-4), АКНЦ по ссылке (7-56).
import { randomUUID } from "node:crypto";
import { test, type Page } from "@playwright/test";
import { byPin, DAY, db, expect, must, press, pressAsked, seen, settle, team } from "../b33";
import { agreeConsent } from "../../support";
import { osmotr } from "../stand";
import { planOffer } from "../../plan-shop";
import { fillDelivery } from "../../delivery";

test.describe.configure({ mode: "default" });

type Order = { id: string; number: string; status: string; refunded_kzt: number; print_stage: string | null };
const orders = (family: string) => must<Order[]>("заказы", db().from("orders").select("id, number, status, refunded_kzt, print_stage").eq("family_id", family).order("created_at"));
async function buy(page: Page, token: string, plan: string) {
  await page.goto(`/checkout/${token}/plan`);
  await planOffer(page, plan).cta.click();
  await page.waitForURL(new RegExp(`/checkout/${token}\\?plan=${plan}$`));
  await fillDelivery(page);
  await page.getByRole("button", { name: "Оплатить (демо)" }).click();
  await page.waitForURL(new RegExp(`/f/${token}\\?paid=1`));
}
const at = (p: Page) => new URL(p.url()).pathname;

osmotr("10-07 Лаборатория: меню и нажатия в карточке семьи", { role: "лаборатория", timeoutMin: 10 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Лаборатория", email: osm.email("vladelets"), page });
  await buy(page, a.token, "digital-2");
  const [o] = await orders(a.id);
  const fam = () => must<{ access_token: string; deletion_scheduled_at?: string | null }>("семья", db().from("families").select("*").eq("id", a.id).single());
  const { page: p } = await team(osm, "lab", "/admin");
  await osm.check("Меню лаборатории", async () => {
    osm.note(await seen(p, "main", 900));
    const got = await p.locator("[data-testid=admin-nav] > div > ul > li").evaluateAll((l) => l.map((x) => x.textContent!.trim()));
    osm.note(`разделы: ${got.join(" · ")}`);
    expect(got).toEqual(["Сегодня", "Книги", "Языки", "Настройки"]);
  }, { page: p });
  await osm.check("/admin/access", async () => {
    await p.goto("/admin/access");
    osm.note(`${at(p)}: ${await seen(p, "body", 200)}`);
  }, { page: p });
  await osm.check("Карточка семьи", async () => {
    await p.goto(`/admin/families?lab=${a.id.slice(0, 8)}`);
    osm.note(`${at(p)}: ${await p.locator(`[data-family="${a.id}"]`).count()} карточка; разделы: ${(await p.locator(`[data-family="${a.id}"] summary`).allInnerTexts()).join(" | ")}`);
  }, { page: p });
  const card = p.locator(`[data-family="${a.id}"]`);
  const go = async (name: string, act: () => Promise<string>) =>
    osm.check(name, async () => {
      await p.goto(`/admin/families?lab=${a.id.slice(0, 8)}`);
      osm.note(`ответ: ${await act()}; адрес ${at(p)}`);
      const [x] = await orders(a.id);
      expect(x!.refunded_kzt).toBe(0);
      expect(x!.status).toBe("paid");
      expect((await fam()).deletion_scheduled_at ?? null).toBeNull();
    }, { page: p });
  await go("Возврат", async () => {
    const d = card.locator("details").filter({ has: p.locator("summary", { hasText: `Вернуть заказ № ${o!.number}` }) });
    if (!(await d.count())) return "кнопки нет";
    await d.locator("summary").click();
    await d.locator("select[name=reason]").selectOption("family_request");
    return press(p, d.locator("button[type=submit]"));
  });
  await go("Перевыпуск ссылки", async () => {
    const d = card.locator("details").filter({ has: p.locator("summary", { hasText: "Перевыпустить ссылку" }) });
    if (!(await d.count())) return "кнопки нет";
    await d.locator("summary").first().click();
    if (await d.locator("select[name=reason]").count()) await d.locator("select[name=reason]").first().selectOption({ index: 1 });
    await d.getByRole("button", { name: "Перевыпустить ссылку" }).click();
    await p.waitForTimeout(3_000);
    return (await d.innerText()).replace(/\s+/g, " ").slice(-200);
  });
  await go("Удаление", async () => {
    const d = card.locator("details").filter({ has: p.locator("summary", { hasText: "Удалить по обращению" }) });
    if (!(await d.count())) return "кнопки нет";
    await d.locator("summary").click();
    await d.locator("select[name=reason]").selectOption({ index: 1 });
    await d.locator("[name=confirm]").fill(`УДАЛИТЬ ${a.id.slice(0, 8)}`);
    return press(p, d.locator("button[type=submit]"));
  });
  await osm.check("Книга открывается как раньше", async () => {
    await page.goto(`/f/${a.token}`);
    await expect(page.locator("body")).not.toContainText("Книга удаляется");
  });
});

osmotr("А-5 Печать семьи, нажатая в «Центры — Печать»", { role: "оператор", timeoutMin: 10 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Печать семьи", email: osm.email("vladelets"), page });
  await buy(page, a.token, "digital-2");
  await buy(page, a.token, "print-1");
  const pr = (await orders(a.id))[1]!;
  const p = await byPin(osm);
  const row = p.locator(`[data-print-order="${pr.number}"]`);
  await osm.step("Раздел «Печать» центров", () => p.goto("/admin/centers/print"), { page: p });
  for (const name of ["Передано в типографию", "Отправлено семье"]) {
    await osm.check(`«${name}»: где оказались`, async () => {
      await p.goto("/admin/centers/print");
      await expect(row).toBeVisible();
      const said = name === "Передано в типографию" ? await pressAsked(p, row, name, "Да, книга в типографии") : await press(p, row.getByRole("button", { name }));
      osm.note(`${said}; адрес: ${at(p)}`);
      await expect(p).toHaveURL(/\/admin\/centers\/print/);
    }, { page: p });
  }
});

osmotr("А-4 Оператор и просьба из Рода: куда идти дальше", { role: "оператор", timeoutMin: 8 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Просьба", email: osm.email("vladelets"), page });
  const x = randomUUID();
  await must("человек", db().from("family_entities").insert({ id: x, family_id: a.id, kind: "person", name_ru: "Выдуманный" }));
  await must("просьба", db().from("person_requests").insert({ family_id: a.id, person_id: x, state: "operator", owner_due_at: new Date(Date.now() - DAY).toISOString(), created_at: new Date(Date.now() - 12 * DAY).toISOString() }));
  const { page: p } = await team(osm, "support", "/admin/rod-requests");
  await osm.check("Просьба ждёт оператора", async () => {
    await p.goto("/admin/rod-requests");
    osm.note(await seen(p, "main", 900));
  }, { page: p });
  await osm.check("По ссылке в карточку семьи", async () => {
    await p.locator("main").locator("a[href*='#family-']").first().click();
    await settle(p);
    osm.note(`разделы карточки: ${(await p.locator(`[data-family="${a.id}"] summary`).allInnerTexts()).join(" | ")}`);
  }, { page: p });
  await osm.check("«Доступ к семье»", async () => {
    await p.goto("/admin/access");
    osm.note(`адрес ${at(p)}: ${await seen(p, "main", 300)}`);
  }, { page: p });
});

osmotr("7-56 Ссылка АКНЦ: вопросы и сумма со скидкой", { role: "ссылка", timeoutMin: 8 }, async ({ page, osm }) => {
  await osm.check("Анкета по ссылке центра", async () => {
    await page.goto("/start?country=KZ&center=akcc");
    await settle(page);
    await expect(page.getByTestId("org-invite")).toBeVisible();
    page.setDefaultTimeout(30_000);
    osm.note(await seen(page, "main", 1200));
    await page.getByLabel("Как назовём книгу?").fill(osm.bookName("По ссылке"));
    await page.getByLabel("Имя, как зовут в семье").fill("Б3-3 Вымышленная Анна");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await page.waitForURL(/\/f\/[0-9a-f]+/);
  });
  const token = /\/f\/([0-9a-f]+)/.exec(page.url())![1]!;
  await osm.check("Книга: главы и вопросы", async () => {
    await page.goto(`/f/${token}`);
    await settle(page);
    osm.note((await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 900));
  });
  await osm.check("Оплата: сумма с кодом АКНЦ", async () => {
    await page.goto(`/checkout/${token}/plan`);
    await planOffer(page, "digital-2").cta.click();
    await settle(page);
    osm.note((await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 1500));
    await expect(page.getByText("Код АКНЦ подставлен: −15 %")).toBeVisible();
    await expect(page.locator("body")).toContainText(/12\s665/);
  });
  await osm.check("Оплатить", async () => {
    await page.getByRole("button", { name: "Оплатить (демо)" }).click();
    await page.waitForURL(/paid=1/);
    const fam = await must<{ id: string }>("семья", db().from("families").select("id").eq("name", osm.bookName("По ссылке")).single()); // ссылка в базе лежит хешем
    const o = await must<{ amount_kzt: number }[]>("заказ", db().from("orders").select("amount_kzt").eq("family_id", fam.id));
    osm.note(`заказ на ${o.map((x) => x.amount_kzt).join(", ")} ₸`);
  });
});
