// ПР0: новое в админке после 3А, 2А и 1А: меню на телефоне, прежние адреса, «Сегодня», пересборка по списку, адрес печати по
// кнопке. Меню ролей проверяет b33-a-vhod. Строки — docs/qa/progon-2/centr.md.
import { DELIVERY } from "../../delivery";
import { chapters, newBook, orders, pay, readyStories } from "../b31";
import { db, expect, must, seen, team, where } from "../b33";
import { osmotr } from "../stand";

/** Прежние адреса, которые команда могла сохранить в закладках: app/admin/_lib/nav.ts, ADMIN_MOVED. */
const MOVED: readonly (readonly [string, RegExp])[] = [
  ["/admin/tales", /\/admin\/chapters$/],
  ["/admin/languages/sandbox?lang=kk", /\/admin\/languages\/kk\/story_book\?.*view=compare/],
  ["/admin/languages/sandbox", /\/admin\/languages\/[a-z]{2}\/story_book\?.*view=compare/],
  ["/admin/quality", /\/admin\/languages\/decisions$/],
  ["/admin/quality/checks", /\/admin\/reviews$/],
  ["/admin/quality/findings", /\/admin\/languages\/decisions\?view=list/],
  ["/admin/quality/history", /\/admin\/quality\/changes\?view=past/],
];

osmotr("Меню «Меню» на узком экране, прежние адреса, «Сегодня»", { role: "суперадмин", timeoutMin: 8 }, async ({ osm }) => {
  const { page: p } = await team(osm, "superadmin", "/admin");
  await osm.check("Меню на ширине телефона: открывается, ссылка видна и ведёт", async () => {
    await p.goto("/admin");
    const menu = p.getByTestId("admin-menu");
    if (!(await menu.isVisible())) return osm.note("широкий экран: свёрнутого меню нет, разделы видны строкой");
    await menu.locator("summary").first().click();
    const link = menu.getByRole("link", { name: "Все семьи" });
    await expect(link).toBeVisible();
    expect((await link.boundingBox())!.height, "строка меню под палец").toBeGreaterThanOrEqual(44);
    await osm.step("Меню открыто", async () => undefined, { page: p });
    await link.click();
    await expect(p).toHaveURL(/\/admin\/families/);
  }, { page: p });
  await osm.check("Прежние адреса ведут на новые страницы", async () => {
    for (const [from, to] of MOVED) {
      const res = await p.goto(from);
      expect(res?.status(), from).toBe(200);
      await expect(p, from).toHaveURL(to);
    }
  }, { page: p });
  await osm.check("«Сегодня»: у каждого дела есть число, и каждое открывается", async () => {
    await p.goto("/admin");
    const rows = p.getByTestId("admin-today").locator("[data-count]");
    const list = await rows.evaluateAll((a) => a.map((x) => ({ n: x.getAttribute("data-count") ?? "", href: x.getAttribute("href") ?? x.querySelector("a")?.getAttribute("href") ?? "" })));
    osm.note(`строк: ${list.length}; ${await seen(p, '[data-testid="admin-today"]', 400)}`);
    expect(list.length).toBeGreaterThan(0);
    expect(list.filter((x) => !/^\d+$/.test(x.n)), "«не прочиталось» нет").toEqual([]);
    if (list.every((x) => x.n === "0")) await expect(p.getByTestId("admin-today")).toContainText("Сейчас ничего не ждёт ответа.");
    for (const x of list.filter((y) => y.href.startsWith("/"))) expect(await where(p, x.href.split("#")[0]!), x.href).toBe("200");
  }, { page: p });
});

osmotr("Пересборка по списку: «было и стало» ничего не меняет", { role: "суперадмин", timeoutMin: 8 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "пересборка" });
  await readyStories(f, 4, { block: "roots" });
  await chapters(f, [{ block: "roots", lang: "ru", title: "Корни", text: "Вымышленная глава о доме у реки." }]);
  const was = () => must<{ text: string; status: string }[]>("глава", db().from("book_chapters").select("text, status").eq("family_id", f.familyId));
  const before = JSON.stringify(await was());
  const { page: p } = await team(osm, "superadmin", "/admin/chapters/relayout");
  await osm.check("Страница открыта, книга в списке, просмотр показывает итог по ней", async () => {
    await p.goto("/admin/chapters/relayout");
    const box = p.locator(`input[name=family][value="${f.familyId}"]`);
    await expect(box).toBeAttached();
    await box.check();
    await p.getByRole("button", { name: "Показать «было и стало»" }).click();
    await expect(p.locator(`[id="${f.familyId}"]`)).toContainText(/изменится глав|ничего не изменится/);
    osm.note(await seen(p, `[id="${f.familyId}"]`, 400));
  }, { page: p });
  await osm.check("Без галочки «посмотрел» пересборка не уходит, глава прежняя", async () => {
    const go = p.locator(`[id="${f.familyId}"]`).getByRole("button", { name: "Пересобрать" });
    if (await go.count()) {
      await go.first().click();
      await p.waitForTimeout(1_500);
    } else osm.note("менять в этой книге нечего: кнопки нет");
    expect(JSON.stringify(await was())).toBe(before);
  }, { page: p });
});

osmotr("Печать: адрес по кнопке и с записью в журнал", { role: "оператор", timeoutMin: 8 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "печать" });
  await readyStories(f, 3);
  await pay(page, f, "print-1");
  const [o] = await orders(f);
  const { page: p } = await team(osm, "support", "/admin/centers/print");
  const log = async () => (await must<{ action: string }[]>("журнал", db().from("access_log").select("action").eq("family_id", f.familyId).eq("action", "print_delivery"))).length;
  await osm.check("Адрес спрятан, по кнопке виден, в журнале одна запись", async () => {
    await p.goto("/admin/centers/print");
    const row = p.getByTestId("admin-print-queue").locator(`[data-print-order="${o!.number}"]`);
    await row.scrollIntoViewIfNeeded();
    await expect(p.locator("main")).not.toContainText(DELIVERY.address);
    expect(await log()).toBe(0);
    await row.getByRole("button", { name: "Показать адрес (запишем в журнал)" }).click();
    await expect(row.getByTestId("print-address")).toContainText(DELIVERY.address);
    expect(await log()).toBe(1);
  }, { page: p });
});
