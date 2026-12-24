// Б7: что движется, прыгает, мелкое и обрезано на каждом экране — обычно и при «уменьшить движение»; обводка по Tab.
import { adminLogin } from "../../support";
import { center, bookFromTablet, bookRow, LATER, ready, tablet, whole } from "../b33";
import { newBook, pay, readyStories, chapters, signedIn } from "../b31";
import { eye, focusRing, look } from "../b7";
import { type Osm, osmotr } from "../stand";
import type { Page } from "@playwright/test";

type P = [string, string, string?];
async function krug(osm: Osm, page: Page, pages: P[]) {
  for (const mode of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion: mode });
    for (const [name, url] of pages)
      await osm.check(`${name}${mode === "reduce" ? " · меньше движения" : ""}`, async () => {
        const res = await page.goto(url);
        await page.waitForLoadState("networkidle", { timeout: 6_000 }).catch(() => undefined);
        await page.waitForTimeout(1200);
        const l = await look(page);
        osm.note(`ЗАМЕР ${JSON.stringify({ n: name, rezhim: mode === "reduce" ? "меньше" : "обычно", otvet: res?.status(), ...(mode === "reduce" ? { idet: l.idet, za_zagruzku: l.za_zagruzku, cls: l.cls } : l) })}`);
        if (mode === "no-preference" && osm.device === "desktop") osm.note(`TAB ${name}: ${await focusRing(page)}`);
      }, { page, shot: mode === "no-preference" });
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
}

osmotr("Семья: сайт, книга, запись", { role: "семья", timeoutMin: 14 }, async ({ page, osm }) => {
  await eye(page);
  const f = await newBook(osm, page, { what: "вид" });
  const st = await readyStories(f, 14);
  await chapters(f, [{ lang: "ru", title: "Корни", text: "Весной вся семья сажала сад, а вечером пели песни.\n\nМы бегали к реке и возвращались, когда темнело." }]);
  const T = f.token;
  await krug(osm, page, [
    ["Главная", "/"], ["Цены", "/pricing"], ["Начать книгу", "/start?country=KZ"], ["Вход", "/login"], ["Главная книги", `/f/${T}`], ["Запись", `/record/${T}`],
    ["Рецепт", `/record/${T}/recipe`], ["Раздел", `/f/${T}/chapter/roots`], ["Рассказ", `/chapter/${st[0]!.id}?token=${T}`], ["Книга целиком", `/book/${T}`],
    ["Древо", `/f/${T}/tree`], ["Имена", `/f/${T}/names`],
  ]);
});

osmotr("Семья: покупки и кабинет", { role: "владелец", timeoutMin: 14 }, async ({ osm }) => {
  const page = await signedIn(osm);
  await eye(page);
  const f = await newBook(osm, page, { what: "вид 2" });
  await readyStories(f, 14);
  await pay(page, f, "digital-3");
  const g = await newBook(osm, page, { what: "вид 3" });
  await readyStories(g, 6);
  const T = f.token;
  await krug(osm, page, [
    ["Рецепты", `/f/${T}/recipes`], ["Голоса родных", `/f/${T}/voices`], ["Решения", `/f/${T}/decisions`], ["Сказки", `/f/${T}/tales`], ["Аудиокнига", `/f/${T}/audiobook`],
    ["Тарифы", `/checkout/${g.token}/plan`], ["Оплата", `/checkout/${g.token}?plan=digital-1`], ["Второй язык", `/checkout/${T}/lang?add=kk`], ["Дополнения", `/extras/${T}`], ["Сказка: заказ", `/extras/${T}/tale2`],
    ["Мои книги", "/account"], ["Настройки книги", `/account/books/${f.familyId}`], ["Заказы", "/account/orders"], ["Настройки", "/account/settings"], ["Безопасность", "/account/security"], ["Ссылки", "/account/links"], ["Род", "/account/rod"],
  ]);
});

osmotr("Центр: сайт и кабинет", { role: "руководитель центра", timeoutMin: 14 }, async ({ page, osm }) => {
  await eye(page);
  const c = await center(osm, page, "Вид центра", { billing: "free" });
  const { page: k } = await tablet(osm, c.org);
  const fam = await bookFromTablet(k.request, "Б7 Вымышленная Вера", LATER);
  await ready(fam);
  const id = String((await bookRow(fam))?.id ?? "");
  await krug(osm, page, [
    ["Центрам", "/centers"], ["Заявка центра", "/centers/start"], ["Кабинет", "/center"], ["Книги", "/center/books"], ["Карточка книги", `/center/books/${id}`], ["Передача", `/center/books/${id}/handover`],
    ["Ссылки", "/center/links"], ["Баланс", "/center/balance"], ["Пополнить", "/center/balance/buy"], ["Печать", "/center/print"], ["Планшеты", "/center/tablets"], ["Волонтёры", "/center/volunteers"],
    ["Старейшины", "/center/elders"], ["Цифры", "/center/stats"], ["Люди центра", "/center/settings/people"], ["Оформление", "/center/settings/brand"], ["Помощь", "/center/help"],
  ]);
});

osmotr("Планшет центра", { role: "волонтёр", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Вид планшета");
  const { page: k } = await tablet(osm, c.org);
  await eye(k);
  for (const n of ["Вера", "Анна", "Николай"]) {
    const fam = await bookFromTablet(k.request, `Б7 Вымышленный ${n}`, LATER);
    await ready(fam);
    await whole(fam);
  }
  await krug(osm, k, [["Планшет: главный", "/kiosk"], ["Планшет: заставка", "/kiosk?idle=2"], ["Планшет: кого записываем", "/kiosk/queue"], ["Планшет: новый человек", "/kiosk/new"], ["Планшет: Показ", "/kiosk/show"], ["Планшет: Чтение", "/kiosk/read"]]);
});

osmotr("Админка", { role: "команда", timeoutMin: 14 }, async ({ page, osm }) => {
  await eye(page);
  await adminLogin(page, "/admin");
  await krug(osm, page, [
    ["Админка", "/admin"], ["Семьи", "/admin/families"], ["ИИ", "/admin/ai"], ["Центры", "/admin/centers"], ["Заявки", "/admin/centers/requests"], ["Счета", "/admin/centers/invoices"], ["Голос", "/admin/voice"],
    ["Качество", "/admin/quality"], ["Находки", "/admin/quality/findings"], ["Промокоды", "/admin/promo"], ["Проверка текстов", "/admin/reviews"], ["Команда", "/admin/staff"], ["Доступ", "/admin/access"], ["Главы", "/admin/chapters"], ["Отзывы", "/admin/feedback"],
  ]);
});
