// Б3-3, область 10: перевоз семьи и регионы — 10-41, 10-42, 10-52. Входит суперадмин: в одном задании с PIN-раскрытием не запускать.
import { test } from "@playwright/test";
import { newCenter } from "../../centers-support";
import { byPin, db, expect, must, press, seen, stale, team } from "../b33";
import { osmotr } from "../stand";

test.describe.configure({ mode: "default" });

osmotr("10-41, 10-42 Перевезти семью: суперадмин, оператор, лаборатория, PIN, книга центра", { role: "суперадмин", timeoutMin: 12 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Переезд", page });
  const org = await newCenter(osm.bookName("Переезд центр"));
  const c = await osm.start({ what: "Книга центра", page });
  await must("книга центра", db().from("org_books").insert({ org_id: org, number: 1, family_id: c.id, origin: "kiosk", plan: "later" }));
  const s = await team(osm, "superadmin", "/admin/families");
  const box = (id: string) => s.page.locator(`[data-move="${id}"]`);
  await osm.check("Форма у суперадмина", async () => {
    await s.page.goto(`/admin/families?lab=${a.id.slice(0, 8)}`);
    await box(a.id).locator("summary").first().click();
    osm.note(`куда: ${(await box(a.id).locator("[name=to] option").allInnerTexts()).join(", ")}; ход: ${await box(a.id).locator("[data-move-status]").innerText()}`);
  }, { page: s.page });
  await osm.check("Вход старше 10 минут", async () => {
    await stale(s.mail);
    await box(a.id).locator("[name=reason]").first().selectOption({ index: 1 });
    osm.note(`${await press(s.page, box(a.id).getByRole("button", { name: "Перевезти" }))}; адрес ${new URL(s.page.url()).pathname}`);
  }, { page: s.page });
  await osm.check("Со свежим кодом: единственный регион", async () => {
    await must("свежий вход", db().from("auth_sessions").update({ reauth_at: new Date().toISOString() }).not("id", "is", null));
    await s.page.goto(`/admin/families?lab=${a.id.slice(0, 8)}`);
    await box(a.id).locator("summary").first().click();
    await box(a.id).locator("[name=reason]").first().selectOption({ index: 1 });
    osm.note(await press(s.page, box(a.id).getByRole("button", { name: "Перевезти" })));
  }, { page: s.page });
  await osm.check("Книгу центра перевезти нельзя", async () => {
    await s.page.goto(`/admin/families?lab=${c.id.slice(0, 8)}`);
    osm.note(`форма переезда у книги центра: ${await box(c.id).count()}`);
    if (await box(c.id).count()) {
      await box(c.id).locator("summary").first().click();
      await box(c.id).locator("[name=reason]").first().selectOption({ index: 1 });
      osm.note(await press(s.page, box(c.id).getByRole("button", { name: "Перевезти" })));
    }
  }, { page: s.page });
  for (const role of ["support", "lab"] as const) {
    const t = await team(osm, role, "/admin");
    await osm.check(`Роль ${role}: переезда нет`, async () => {
      await t.page.goto(`/admin/families?lab=${a.id.slice(0, 8)}`);
      osm.note(`адрес ${new URL(t.page.url()).pathname}; форм переезда ${await t.page.locator("[data-move]").count()}`);
      await expect(t.page.locator("[data-move]")).toHaveCount(0);
    }, { page: t.page });
  }
  const p = await byPin(osm);
  await osm.check("PIN: переезда нет", async () => {
    await p.goto(`/admin/families?lab=${a.id.slice(0, 8)}`);
    await expect(p.locator("[data-move]")).toHaveCount(0);
  }, { page: p });
});

osmotr("10-52 Регионы данных", { role: "суперадмин", timeoutMin: 10 }, async ({ page, osm }) => {
  await osm.start({ what: "Регион", page });
  const s = await team(osm, "superadmin", "/admin/regions");
  await osm.check("Экран и числа «<3»", async () => {
    await s.page.goto("/admin/regions");
    osm.note(await seen(s.page, "main", 700));
  }, { page: s.page });
  await osm.check("Сохранить регион для Казахстана", async () => {
    const f = s.page.locator('[data-region-form="KZ"]');
    osm.note(`можно выбрать: ${(await f.locator("option").allInnerTexts()).join(", ")}`);
    osm.note(await press(s.page, f.getByRole("button", { name: "Сохранить" })));
  }, { page: s.page });
  const o = await team(osm, "support", "/admin/regions");
  await osm.check("Оператор: без кнопок", async () => {
    await o.page.goto("/admin/regions");
    osm.note(await seen(o.page, "main", 300));
    await expect(o.page.locator("[data-region-form]")).toHaveCount(0);
  }, { page: o.page });
});
