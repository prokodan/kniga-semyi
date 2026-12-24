// Б3-3, область 7: заявка центра и первые шаги — 7-05…7-08, 7-12, 7-30, 7-97, 10-61.
import type { Page } from "@playwright/test";
import { center, db, enter, expect, letterKinds, must, team, where, settle } from "../b33";
import { osmotr, type Osm } from "../stand";

const text = async (p: Page, sel = "main", n = 350) => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ").slice(0, n);
async function country(page: Page, id: string): Promise<boolean> {
  await page.getByTestId("center-start-country").locator("select[name=country]").selectOption(id);
  await page.getByTestId("center-start-country").getByRole("button").click();
  const sure = page.getByTestId("center-start-sure");
  await expect(sure.or(page.getByTestId("center-apply")).or(page.getByTestId("center-start-closed"))).toBeVisible();
  return sure.isVisible();
}
async function apply(osm: Osm, page: Page, who: string, name: string): Promise<string> {
  const mail = osm.email(who);
  await page.goto("/centers/start");
  await enter(osm, page, mail);
  if (await country(page, "KZ")) await page.getByTestId("center-start-sure").getByRole("button").click();
  const f = page.getByTestId("center-apply");
  await f.locator("[name=name]").fill(name);
  await f.locator("[name=city]").fill("Алматы");
  await f.locator("[name=contact]").fill("Пример Контактов");
  await f.locator("[name=phone]").fill("+7 700 000 00 00");
  return mail;
}
const orgs = (name: string) => must<{ id: string; status: string }[]>("центр", db().from("orgs").select("id, status").eq("name", name));

osmotr("7-05…7-07 Заявка: страна, ошибки, вторая заявка", { role: "гость, руководитель" }, async ({ page, osm }) => {
  const name = osm.bookName("Клуб");
  await osm.step("Вход перед заявкой", () => page.goto("/centers/start"));
  await enter(osm, page, osm.email("zayavka"));
  await expect(page.getByTestId("center-start-country")).toBeVisible();
  await osm.check("7-05 Выбор страны", () => page.goto("/centers/start"));
  await osm.check("7-05 «Россия»: закрыто с объяснением", async () => {
    await country(page, "RU");
    await expect(page.getByTestId("center-start-closed")).toBeVisible();
    osm.note(await text(page));
  });
  await osm.check("7-05 Страна не та, откуда зашёл: переспрос", async () => {
    await page.goto("/centers/start");
    const asked = await country(page, "KZ");
    osm.note(`переспросили: ${asked}; ${await text(page)}`);
    if (asked) await osm.step("Экран переспроса", async () => undefined);
    if (asked) await page.getByTestId("center-start-sure").getByRole("button").click();
    await expect(page.getByTestId("center-apply")).toBeVisible();
  });
  const f = page.getByTestId("center-apply");
  const bad = async (v: Record<string, string>, raw = false) => {
    const good = { name, city: "Алматы", contact: "Пример Контактов", phone: "+7 700 000 00 00", ...v };
    if (raw) await f.evaluate((el: HTMLFormElement) => (el.noValidate = true));
    for (const [k, x] of Object.entries(good)) await f.locator(`[name=${k}]`).fill(x);
    await f.locator("button[type=submit]").click();
    await expect(page.getByTestId("center-apply-error")).toBeVisible();
    osm.note(`ошибка: «${(await page.getByTestId("center-apply-error").innerText()).trim()}»; город в поле: «${await f.locator("[name=city]").inputValue()}», имя: «${await f.locator("[name=contact]").inputValue()}»`);
    expect((await orgs(name)).length).toBe(0);
  };
  await osm.check("7-06 Пустые поля: отправка", async () => {
    await f.locator("button[type=submit]").click();
    osm.note(`браузер подсветил: ${await f.locator(":invalid").evaluateAll((l) => l.map((e) => (e as HTMLInputElement).name).filter(Boolean).join(", "))}`);
    expect((await orgs(name)).length).toBe(0);
  });
  await osm.check("7-06 Неверный телефон", () => bad({ phone: "12" }, true));
  await osm.check("7-06 Пустое имя", () => bad({ contact: "" }, true));
  await osm.check("7-06 Адрес сайта в названии", () => bad({ name: "Клуб www.example.org" }, true));
  await osm.check("Верная заявка ушла", async () => {
    for (const [k, x] of Object.entries({ name, city: "Алматы", contact: "Пример Контактов", phone: "+7 700 000 00 00" })) await f.locator(`[name=${k}]`).fill(x);
    await f.locator("button[type=submit]").click();
    await expect(page).toHaveURL(/\/center$/);
    osm.note(`письма: ${letterKinds(osm.email("zayavka")).join(" | ")}`);
  });
  await osm.check("7-07 Вторая заявка, пока первая на проверке", async () => {
    await page.goto("/centers/start");
    await expect(page.getByTestId("center-start-have")).toBeVisible();
    await osm.step("«Заявка уже у нас»", async () => undefined);
    await page.getByTestId("center-start-have").getByRole("button").click();
    await expect(page).toHaveURL(/\/center$/);
    expect((await orgs(name)).length).toBe(1);
  });
});

osmotr("7-08, 7-97, 10-61, 7-30 Отклонили, подтвердили, пять шагов", { role: "руководитель, оператор", timeoutMin: 12 }, async ({ page, osm }) => {
  const name = osm.bookName("Школа");
  const mail = await apply(osm, page, "shkola", name);
  const f = page.getByTestId("center-apply");
  await f.locator("button[type=submit]").click();
  await expect(page).toHaveURL(/\/center$/);
  const a = (await team(osm, "support", "/admin/centers/requests")).page;
  const id = (await orgs(name))[0]!.id;
  const card = a.locator(`[data-org="${id}"]`);
  await osm.check("10-61 Контакт скрыт, «Показать имя и телефон»", async () => {
    await expect(card).not.toContainText("Контактов");
    await osm.step("Заявка до показа контакта", async () => undefined, { page: a });
    await card.getByRole("link", { name: /Показать имя/ }).click();
    await settle(a);
    await expect(a.getByTestId("admin-center-contact")).toContainText("Контактов");
    osm.note(`записей в журнале центра: ${(await must<unknown[]>("журнал", db().from("org_events").select("action").eq("org_id", id))).length}`);
  }, { page: a });
  await osm.check("7-08 Отклонить с причиной", async () => {
    await a.goto("/admin/centers/requests");
    const d = card.locator("details", { hasText: "Отклонить" }).last();
    await d.locator("summary").click();
    await d.locator("textarea, input:not([type=hidden])").first().fill("Проверка: не нашли адрес центра");
    await d.locator("button[type=submit]").click();
    await settle(a);
  }, { page: a });
  await osm.check("7-08 Кабинет: причина, «Написать нам», подать снова", async () => {
    await page.goto("/center");
    osm.note(`${await text(page, "main", 500)}; письма: ${letterKinds(mail).join(" | ")}`);
    await expect(page.locator("main")).toContainText("не нашли адрес");
    const l = page.getByRole("link", { name: /Написать нам/ }).first();
    osm.note(`«Написать нам»: ${(await l.count()) ? await l.getAttribute("href") : "нет ссылки"}`);
  });
  const again = `${name} 2`;
  await osm.check("7-08 Новая заявка после отказа", async () => {
    await page.goto("/centers/start");
    if (await page.getByTestId("center-start-country").count()) if (await country(page, "KZ")) await page.getByTestId("center-start-sure").getByRole("button").click();
    for (const [k, x] of Object.entries({ name: again, city: "Алматы", contact: "Пример Контактов", phone: "+7 700 000 00 00" })) await f.locator(`[name=${k}]`).fill(x);
    await f.locator("button[type=submit]").click();
    await expect(page).toHaveURL(/\/center$/);
  });
  const id2 = (await orgs(again))[0]!.id;
  await osm.check("7-09 Разделы до подтверждения", async () => {
    for (const p of ["/center/tablets", "/center/settings/people", "/center/books", "/center/links", "/center/balance", "/center/print", "/center/elders", "/center/volunteers", "/center/help", "/center/settings/brand", "/center/example", "/center/stats"]) {
      const code = await where(page, p);
      osm.note(`${p}: ${code}, форм ${await page.locator("main form").count()}, «Откроется после подтверждения»: ${(await page.locator("main").innerText().catch(() => "")).includes("после подтверждения")}`);
    }
    await page.goto("/center/links");
  });
  await osm.check("10-61 «Подтвердить»: письмо и кабинет", async () => {
    await a.goto("/admin/centers/requests");
    await a.locator(`[data-org="${id2}"]`).getByRole("button", { name: "Подтвердить" }).click();
    await settle(a);
    await expect(a.getByText("Центр подтверждён")).toBeVisible();
    osm.note(`письма: ${letterKinds(mail).join(" | ")}`);
  }, { page: a });
  await osm.check("7-30 Пять первых шагов", async () => {
    await page.goto("/center/setup");
    osm.note(await text(page, "main", 700));
    for (const s of ["look", "langs", "people", "tablet", "book"]) {
      const li = page.locator(`[data-step=${s}]`);
      osm.note(`${s}: ${await li.getAttribute("data-state")}, пропустить можно: ${await li.getByRole("button").count()}`);
    }
  });
  await osm.check("7-30 Шаг оформления пройден, сотрудники пропущены", async () => {
    await page.goto("/center/settings/brand?setup=1");
    await page.getByTestId("center-brand-save").click();
    await expect(page).toHaveURL(/\/center\/setup/);
    osm.note(`после сохранения названия без логотипа: ${await page.locator("[data-step=look]").getAttribute("data-state")}`);
    const l = page.locator("[data-step=look]").getByRole("button");
    if (await l.count()) await l.first().click();
    await expect(page.locator("[data-step=look]")).not.toHaveAttribute("data-state", "todo");
    const p = page.locator("[data-step=people]").getByRole("button");
    if (await p.count()) await p.first().click();
    await expect(page.locator("[data-step=people]")).toHaveAttribute("data-state", "skipped");
  });
  await osm.check("7-30 «Центр готов к работе»", async () => {
    const { tablet, bookFromTablet, LATER } = await import("../b33");
    const t = await tablet(osm, id2);
    await bookFromTablet(t.ctx.request, "Пример Первый", LATER);
    await page.goto("/center/setup");
    osm.note(await text(page, "main", 500));
    await expect(page.getByTestId("setup-all")).toBeVisible();
  });
});

osmotr("7-12 Куда ведёт вход", { role: "владелец, руководитель" }, async ({ page, osm }) => {
  const go = async (p: Page, mail: string) => {
    await p.context().clearCookies();
    await osm.login(mail, p);
    await settle(p);
    return new URL(p.url()).pathname;
  };
  await osm.check("Без центра", async () => osm.note(`после входа: ${await go(page, osm.email("odin"))}`));
  const boss = await osm.person();
  const c = await center(osm, boss, "Вход");
  await osm.check("Один центр, своих книг нет", async () => {
    await boss.goto("/account");
    osm.note(`/account: ${new URL(boss.url()).pathname}; после входа: ${await go(boss, c.mail)}`);
  }, { page: boss });
  const two = await osm.person();
  const both = osm.email("oba");
  await osm.check("Центр и свои книги", async () => {
    await osm.start({ what: "Своя", narrator: "Пример Свой", email: both, page: two });
    const { accountId } = await import("../b33");
    await must("роль", db().from("org_members").insert({ org_id: c.org, account_id: await accountId(both), role: "staff" }));
    osm.note(`после входа: ${await go(two, both)}`);
  }, { page: two });
});
