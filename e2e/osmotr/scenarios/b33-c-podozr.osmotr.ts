// Б3-3: подозрения по центру из COVERAGE.md — П-08, П-21, П-22, П-25. Каждое — отдельный сценарий, прогоняется дважды.
import { center, ago, base, bookFromTablet, bookRow, DAY, db, expect, grant, LATER, letters, must, settle, tablet, units } from "../b33";
import { osmotr } from "../stand";

osmotr("П-21 Старейшина: двойное нажатие «Добавить старейшину»", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "П-21");
  const fill = async (name: string) => {
    await page.goto("/center/elders");
    const f = page.getByTestId("elder-form");
    await f.locator("[name=name]").fill(name);
    await f.locator("[name=phone]").fill("+7 700 000 11 22");
    await f.locator("[name=agreed]").check();
    return f.getByRole("button");
  };
  const n = async () => (await must<unknown[]>("старейшины", db().from("org_elders").select("id").eq("org_id", c.org))).length;
  await osm.step("Заполнить карточку старейшины", () => fill("Пример Двойнов"));
  await osm.check("Дважды быстро нажать «Добавить старейшину»: запись одна", async () => {
    await page.getByTestId("elder-form").getByRole("button").dblclick();
    await expect(page.getByTestId("elder-note")).toBeVisible();
    await page.waitForTimeout(3000);
    await page.goto("/center/elders");
    osm.note(`записей в базе: ${await n()}`);
    expect(await n(), "старейшин в базе").toBe(1);
  });
  await osm.check("Вернуться кнопкой «Назад» и нажать ещё раз", async () => {
    const before = await n();
    const b = await fill("Пример Назадов");
    await b.click();
    await expect(page.getByTestId("elder-note")).toHaveAttribute("data-note", "added");
    await page.goBack();
    await page.waitForTimeout(1500);
    osm.note(`после «Назад» имя в форме: «${await page.getByTestId("elder-form").locator("[name=name]").inputValue()}», записей добавилось ${(await n()) - before}`);
  });
});

osmotr("П-22 Счёт: повторное нажатие и письмо «счёт готов»", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "П-22");
  const invoices = async () => (await must<unknown[]>("счета", db().from("org_invoices").select("id").eq("org_id", c.org))).length;
  await osm.step("Набрать 30 книг", async () => {
    await page.goto("/center/balance/buy");
    await settle(page); // набранное до загрузки скриптов — отдельный сценарий в b32-tsentr
    await page.locator("[data-item=book] input").fill("30");
    await expect(page.getByTestId("buy-go")).toBeEnabled();
  });
  await osm.check("Дважды быстро нажать «Получить счёт»: счёт один и письмо одно", async () => {
    await page.getByTestId("buy-go").dblclick();
    await expect(page.locator("[data-invoice=issued]").first()).toBeVisible();
    await page.waitForTimeout(3000);
    osm.note(`счетов ${await invoices()}, писем руководителю ${letters(c.mail)}`);
    expect([await invoices(), letters(c.mail)], "счетов и писем").toEqual([1, 1]);
  });
  await osm.check("«Назад» к той же форме и снова «Получить счёт»", async () => {
    const [i, l] = [await invoices(), letters(c.mail)];
    await page.goBack();
    await expect(page.getByTestId("buy-form")).toBeVisible();
    await page.waitForTimeout(1000);
    const q = page.locator("[data-item=book] input");
    osm.note(`после «Назад» в форме книг: ${await q.inputValue()}`);
    if ((await q.inputValue()) !== "30") await q.fill("30");
    await page.getByTestId("buy-go").click();
    await expect(page).toHaveURL(/\/center\/balance\?/);
    await page.waitForTimeout(2000);
    const [di, dl] = [(await invoices()) - i, letters(c.mail) - l];
    osm.note(`добавилось счетов ${di}, писем ${dl}`);
    expect(dl, "письмо только о новом счёте").toBe(di);
  });
});

osmotr("П-25 Подарок: «Назад» и второй подарок другому человеку", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "П-25");
  await grant(c.org, "book", 5);
  const gifts = async () => (await must<unknown[]>("подарки", db().from("org_links").select("id").eq("org_id", c.org).eq("kind", "gift"))).length;
  const send = async (name: string) => {
    await page.getByTestId("gift-form").locator("[name=name]").fill(name);
    await page.getByTestId("gift-form").locator("button[type=submit]").click();
    await expect(page.getByTestId("links-note")).toBeVisible();
    await page.waitForTimeout(1500);
  };
  await osm.step("Подарить книгу первому человеку", async () => {
    await page.goto("/center/links");
    await send("Пример Первый");
    await expect(page.getByTestId("gift-list").locator("li")).toHaveCount(1);
  });
  await osm.check("Не уходя со страницы, подарить второму", async () => {
    await send("Пример Второй");
    osm.note(`подарков в базе ${await gifts()}, сообщение: ${await page.getByTestId("links-note").getAttribute("data-note")}`);
    expect(await gifts()).toBe(2);
    await expect(page.getByTestId("gift-list")).toContainText("Пример Второй");
  });
  await osm.check("«Назад» и подарить третьему: подарок создан, а не только «Подарок готов»", async () => {
    const before = await gifts();
    await page.goBack();
    await expect(page.getByTestId("gift-form")).toBeVisible();
    await page.waitForTimeout(1000);
    await send("Пример Третий");
    osm.note(`добавилось подарков ${(await gifts()) - before}, сообщение: ${await page.getByTestId("links-note").getAttribute("data-note")}`);
    expect((await gifts()) - before).toBe(1);
    await expect(page.getByTestId("gift-list")).toContainText("Пример Третий");
  });
  await osm.check("Дважды быстро нажать «Подарить книгу»: подарок один", async () => {
    const before = await gifts();
    await page.goto("/center/links");
    await page.getByTestId("gift-form").locator("[name=name]").fill("Пример Четвёртый");
    await page.getByTestId("gift-form").locator("button[type=submit]").dblclick();
    await expect(page.getByTestId("links-note")).toBeVisible();
    await page.waitForTimeout(3000);
    osm.note(`добавилось подарков ${(await gifts()) - before}, баланс ${(await units(c.org)).join("/")}`);
    expect((await gifts()) - before).toBe(1);
  });
});

osmotr("П-08 Начатый подарок старше 90 дней нельзя отозвать", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "П-08");
  await grant(c.org, "book", 5);
  let path = "";
  await osm.step("Подарить книгу", async () => {
    await page.goto("/center/links");
    await page.getByTestId("gift-form").locator("[name=name]").fill("Пример Начатов");
    await page.getByTestId("gift-form").locator("button[type=submit]").click();
    path = new URL((await page.getByTestId("gift-url").first().innerText()).trim()).pathname;
    osm.secret(path.split("/").pop()!);
  });
  const p = await osm.person();
  await osm.step("Получатель начинает книгу", async () => {
    await p.goto(path);
    await p.getByTestId("link-start").click();
    await p.getByTestId("auth-email").fill(osm.email("gift"));
    await p.getByTestId("auth-send").click();
    await osm.code(p);
    await p.getByTestId("start-country-next").click();
    await p.getByLabel(/Имя, как зовут в семье/).fill("Б3-3 Пример Рассказчиков");
    const boxes = p.getByRole("checkbox", { name: /знает, что|согла/i });
    for (let i = 0; i < (await boxes.count()); i++) await boxes.nth(i).check();
    await p.getByRole("button", { name: "Создать книгу" }).click();
    await expect(p.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 60_000 });
    osm.secret(/\/f\/([^/?#]+)/.exec(p.url())?.[1] ?? "");
  }, { page: p });
  await osm.step("Прошло 100 дней, первой главы нет", async () => {
    await must("срок", db().from("org_links").update({ started_at: ago(100 * DAY), created_at: ago(101 * DAY) }).eq("org_id", c.org));
    await must("срок книги", db().from("org_books").update({ created_at: ago(100 * DAY) }).eq("org_id", c.org));
    await page.goto("/center/links");
    await expect(page.locator("[data-gift=started]")).toHaveCount(1);
  });
  await osm.check("У начатого подарка есть «Отозвать подарок»", async () => {
    await expect(page.getByTestId("gift-revoke")).toHaveCount(1, { timeout: 5000 });
  });
  await osm.check("Отозвал подарок: книга вернулась на баланс", async () => {
    // #1934: начатый подарок отзывают на странице ссылок; блок «Ждут первой главы» на «Балансе» — про книги с планшета
    const gift = page.locator("[data-gift=started]");
    await gift.locator("summary").click();
    await gift.locator("form button[type=submit]").click();
    await expect.poll(async () => (await units(c.org)).join("/"), { timeout: 15_000 }).toBe("5/0");
    await expect(page.locator("[data-gift=revoked]")).toHaveCount(1);
  });
});

osmotr("7-44 «Освободить книгу» через 30 дней без первой главы", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "7-44");
  await grant(c.org, "book", 5);
  const t = await tablet(osm, c.org, "balance");
  const old = await bookFromTablet(t.ctx.request, "Б3-3 Пример Долгов", LATER);
  await bookFromTablet(t.ctx.request, "Б3-3 Пример Свежев", LATER);
  await osm.step("Новая книга отложена, не списана", async () => {
    expect(await units(c.org)).toEqual([3, 2]);
    await page.goto("/center/balance");
    await expect(page.getByTestId("balance-waiting").locator("li")).toHaveCount(2).catch(() => osm.note("обе книги в «ждут первой главы» не видны"));
  });
  await osm.step("Прошло больше 30 дней: «Освободить книгу»", async () => {
    await must("срок", db().from("org_books").update({ created_at: ago(31 * DAY) }).eq("family_id", old));
    await page.goto("/center/balance");
    const box = page.getByTestId("balance-waiting").locator("details");
    osm.note(`кнопок «Освободить»: ${await box.count()}`);
    await box.first().locator("summary").click();
  });
  await osm.step("«Да, освободить книгу»: книга вернулась на баланс", async () => {
    await page.getByTestId("balance-waiting").locator("details").first().locator("form button").click();
    await expect(page).toHaveURL(/r=freed/);
    expect(await units(c.org)).toEqual([4, 1]);
    osm.note(`книга в базе: ${(await bookRow(old))?.paid}`);
  });
  await osm.step("Карточка освобождённой книги и её продолжение на планшете", async () => {
    await page.goto(`/center/books/${old}`);
    await expect(page.getByTestId("book-status")).toBeVisible();
    osm.note(`адрес стенда ${new URL(base()).host ? "свой" : ""}`);
  });
});
