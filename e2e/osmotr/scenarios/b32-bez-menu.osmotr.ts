// Б3-2: аккаунты есть, а меню кабинета, фоновых заданий, писем по пути семьи и скидки Рода нет (3-07, 3-53, 4-49, 9-16, 9-38, 9-52).
// Флаги books_nav, account_nav, jobs_heavy, jobs_v2, mail_lifecycle, rod_discount, family_names выключает playwright.config.ts.
import type { Page } from "@playwright/test";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { E2E_ENV, skipWelcome } from "../../support";
import { FEDOR, nashi, priglasit, prishla, zapros } from "../b32-rod";
import { db, eshche, glava, must, poPromokodu, rows, ushlo, vidno, vladelec } from "../b32-support";
import { expect, osmotr } from "../stand";

const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);
const itogo = async (page: Page, token: string) => {
  await page.goto(`/checkout/${token}?plan=digital-2`);
  await expect(page.getByTestId("checkout-pay")).toBeEnabled();
};

osmotr("Прежний кабинет: книги, настройки, архив, письма", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const a = await osm.step("Две книги владельца", async () => {
    const k = await vladelec(osm, { what: "первая", narrator: "Анна", page });
    await eshche(osm, { what: "вторая", narrator: "Пётр", page, email: k.email });
    return k;
  }, { shot: false });
  await osm.check("3-07 «Мои книги»: прежний простой список", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-books")).toBeVisible();
    await expect(page.getByTestId("account-book-open")).toHaveCount(2);
    await expect(page.getByTestId("account-book-role").first()).toBeVisible();
    await expect(page.getByTestId("account-new-book")).toBeVisible();
    osm.note((await page.getByTestId("account-books").innerText()).replace(/\s+/g, " ").slice(0, 400));
  });
  await osm.check("3-07 «Открыть книгу» ведёт в книгу", async () => {
    await page.getByTestId("account-book-open").first().click();
    await expect(page).toHaveURL(/\/f\//);
  });
  await osm.check("9-16 «Настройки», «Покупки», передача: страницы нет", async () => {
    const itogi: string[] = [];
    for (const p of ["/account/settings", "/account/orders", `/account/transfer/${"a".repeat(64)}`]) itogi.push(`${p.replace(/a{64}/, "…")} ${(await page.goto(p))!.status()}`);
    osm.note(itogi.join(" · "));
    expect(itogi.filter((x) => !x.endsWith(" 404"))).toEqual([]);
  });
  await osm.check("9-16 В кабинете книги нет «Передать книгу»", async () => {
    await page.goto(`/account/books/${a.id}`);
    await expect(page.getByTestId("export-request")).toBeVisible();
    await expect(page.getByTestId("transfer-form")).toHaveCount(0);
    expect(await vidno(page, /передать книгу/)).toEqual([]);
  });
  await osm.check("9-52 Переключателя напоминаний нет ни в кабинете, ни на своей странице", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-reminders")).toHaveCount(0);
  });
  await osm.check("9-52 Неделя без записи: напоминаний нет, код и чек приходят", async () => {
    await must("8 дней", db().from("families").update({ created_at: new Date(Date.now() - 8 * 86_400_000).toISOString() }).eq("id", a.id));
    await page.request.post("/api/cron/tick?nudge=1", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, timeout: 60_000 });
    await poPromokodu(page, osm, a.token);
    await page.waitForTimeout(5_000);
    const p = await ushlo(a.email);
    osm.note(`письма: ${p.join(", ")}`);
    expect(p.filter((t) => t.startsWith("lc_"))).toEqual([]);
    expect(p.some((t) => /code|login/.test(t)), "код входа ушёл").toBe(true);
    expect(p, "чек ушёл").toContain("receipt");
  });
  await glava(a.id, { title: "Детство в Уштобе", text: "Мы жили у реки, и отец учил меня ловить рыбу." });
  await osm.check("9-38 «Собрать архив» одним проходом", async () => {
    await page.goto(`/account/books/${a.id}`);
    await page.getByTestId("export-request").click();
    await expect(page.getByTestId("cabinet-ok").or(page.getByTestId("cabinet-err")).first()).toBeVisible({ timeout: 60_000 });
    osm.note((await page.getByTestId("cabinet-ok").or(page.getByTestId("cabinet-err")).first().innerText()).slice(0, 200));
    await expect(async () => {
      await page.goto(`/account/books/${a.id}`);
      await expect(page.getByTestId("export-download")).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 90_000 });
    const r = await page.request.get((await page.getByTestId("export-download").getAttribute("href"))!);
    expect(r.status()).toBe(200);
    expect((await r.body()).subarray(0, 2).toString()).toBe("PK");
    await page.getByTestId("cabinet-export").scrollIntoViewIfNeeded();
  });
  await osm.check("9-38 PDF небольшой книги: кнопка не зависает", async () => {
    await page.goto(`/book/${a.token}`);
    // steps_forward: первый PDF собирается сам, тогда кнопка — «Пересобрать»
    await page.getByRole("button", { name: /^(Собрать|Пересобрать)/ }).first().click();
    const l = page.getByRole("link", { name: /Открыть/ }).first();
    await expect(l).toBeVisible({ timeout: 180_000 });
    await expect(page.getByRole("button", { name: /Собираем/ })).toHaveCount(0, { timeout: 180_000 });
    // пока собирается новый файл, на экране ссылка на прежний; новая — после обновления страницы
    await expect(async () => {
      await page.goto(`/book/${a.token}`);
      expect((await page.request.get((await l.getAttribute("href"))!)).status()).toBe(200);
    }).toPass({ timeout: 60_000 });
    await osm.pdf((await l.getAttribute("href"))!);
    const z = await rows<{ id: string }>("задания", db().from("jobs").select("id").eq("kind", "book.pdf"));
    osm.note(`заданий book.pdf в очереди: ${z.length}`);
  });
});

osmotr("Оплата без скидки Рода", { role: "приглашённый", timeoutMin: 10 }, async ({ page, osm }) => {
  const p = await osm.person();
  const h = await osm.step("Пригласившая семья", () => vladelec(osm, { what: "хозяева", page: p, src: ownBook("grandmother"), who: "hozyain" }), { shot: false });
  await skipWelcome(p, h.token);
  const g = await osm.step("Приглашённая семья", async () => prishla(osm, page, await priglasit(osm, p, h, FEDOR), { what: "гости", src: ownBook("grandmother"), who: "gost" }), { shot: false });
  await osm.step("4-49 «Да, это наши»: Род работает", async () => {
    await zapros(page); // форма запроса открыта сразу после создания книги по ссылке
    await expect(page.getByTestId("rod-notice")).toBeVisible();
    await nashi(p);
  }, { page: p });
  const chisto = async () => {
    await expect(page.getByTestId("rod-discount")).toHaveCount(0);
    await expect(page.getByTestId("rod-credit")).toHaveCount(0);
    expect(await vidno(page, /(^|[^а-яё])род[ауе]?([^а-яё]|$)|зач[её]т|скидк/)).toEqual([]);
  };
  await osm.check("4-49 Оплата: 14 900 ₸, ни скидки, ни зачёта", async () => {
    await itogo(page, g.token);
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(14_900));
    await chisto();
  });
  await osm.check("4-49 «Тариф и покупки»: то же", async () => {
    await page.goto(`/checkout/${g.token}/plan`);
    await expect(page.locator("main")).toContainText(kzt(14_900));
    await chisto();
  });
  await osm.check("4-49 Заказ на 14 900 ₸", async () => {
    await itogo(page, g.token);
    await page.getByTestId("checkout-pay").click();
    await expect(page).toHaveURL(/paid=1/, { timeout: 60_000 });
    const [o] = await rows<{ amount_kzt: number; discount_rule: string | null }>("заказ", db().from("orders").select("amount_kzt,discount_rule").eq("family_id", g.id).eq("status", "paid"));
    expect(o).toMatchObject({ amount_kzt: 14_900, discount_rule: null });
  });
});

osmotr("PDF без древа семьи: имена выключены", { role: "владелец", timeoutMin: 8 }, async ({ page, osm }) => {
  const g = await osm.step("Две связанные книги", async () => {
    const k = await vladelec(osm, { what: "бабушкина", narrator: "Зоя", page, src: ownBook("grandmother") });
    await eshche(osm, { what: "дедушкина", narrator: "Фёдор", page, email: k.email, src: ownBook("grandfather") });
    await glava(k.id);
    return k;
  }, { shot: false });
  await osm.check("3-53 Страница PDF: галочки «Добавить древо семьи» нет", async () => {
    await page.goto(`/book/${g.token}`);
    await expect(page.getByText(/Книга готова/).first()).toBeVisible(); // П1, steps_forward: первый PDF собирается сам, без «Собрать»
    await expect(page.getByTestId("family-tree-pdf")).toHaveCount(0);
  });
  await osm.check("3-53 Адрес файла с древом отказывает, обычная книга собирается", async () => {
    const f = await page.request.get(`/api/books/${g.id}/family-pdf?token=${g.token}`);
    osm.note(`ответ на адрес файла с древом: ${f.status()}`);
    expect(f.status()).toBeGreaterThanOrEqual(400);
    expect((await page.request.post(`/api/books/${g.id}/build?token=${g.token}`)).status()).toBe(200);
    await osm.pdf(`/api/books/${g.id}/pdf?token=${g.token}`);
  }, { shot: false });
});
