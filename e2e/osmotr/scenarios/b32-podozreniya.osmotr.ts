// Б3-2: подозрения из кода (COVERAGE.md, «Подозрения по коду»): каждое — своим сценарием, шаг «П-..» падает, если подтвердилось.
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { addMember, newCenter } from "../../centers-support";
import { fakeMicrophone } from "../../support";
import { ANGL, db, must, rows, setEst, setiNet, skazano, uchastnik, vidno, vladelec } from "../b32-support";
import { expect, osmotr } from "../stand";

osmotr("Рецепт: закрыли вкладку до отправки", { role: "рассказчик" }, async ({ page, osm }) => {
  await fakeMicrophone(page);
  const b = await osm.step("Книга для рецепта", () => osm.start({ what: "рецепт" }));
  await osm.step("Начать рецепт", async () => {
    await page.goto(`/record/${b.token}/recipe`);
    await page.getByTestId("recipe-begin").click();
    await expect(page.getByTestId("recipe-question")).toBeVisible({ timeout: 60_000 });
  });
  await osm.step("Записать ответ и не отправлять", async () => {
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(6_000);
    await page.getByRole("button", { name: "Готово" }).click();
    await expect(page.getByRole("button", { name: "Отправить ответ" })).toBeVisible();
  });
  await osm.check("11-18 П-01 Открыть снова: запись предлагают восстановить", async () => {
    await page.goto(`/f/${b.token}`);
    await page.goto(`/record/${b.token}/recipe`);
    await expect(page.getByTestId("recipe-question")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/Нашли запись, которую вы не успели отправить/)).toBeVisible({ timeout: 8_000 });
  });
});

osmotr("Нет сети: вход, оплата, выход", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const email = osm.email("setvhod");
  await osm.step("Страница входа", async () => {
    await page.goto("/login");
    await page.getByTestId("auth-email").fill(email);
  });
  await osm.check("11-07 9-05 П-02 Без сети «Получить код»: сказано по-русски, почта на месте", async () => {
    await setiNet(page);
    await page.getByTestId("auth-send").click();
    await skazano(page, osm);
    await expect(page.getByTestId("auth-email")).toHaveValue(email);
  });
  await setEst(page);
  await osm.check("9-05 Сеть вернулась: код пришёл", async () => {
    await page.getByTestId("auth-send").click();
    await expect(page.getByTestId("dev-code")).toBeVisible();
  });
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "сеть", page, email: osm.email("setkniga") }));
  await osm.step("Экран оплаты", async () => {
    await page.goto(`/checkout/${b.token}?plan=digital-2`);
    await expect(page.getByTestId("checkout-pay")).toBeEnabled();
  });
  await osm.check("11-08 П-02 Без сети «Оплатить»: сказано по-русски", async () => {
    await setiNet(page);
    await page.getByTestId("checkout-pay").click();
    await skazano(page, osm);
  });
  await setEst(page);
  await osm.check("11-08 Сеть вернулась: оплата прошла, заказ один", async () => {
    osm.note(`адрес перед нажатием: ${new URL(page.url()).protocol}`);
    if (!(await page.getByTestId("checkout-pay").count())) {
      osm.note("экрана оплаты больше нет, открыли страницу заново");
      await page.goto(`/checkout/${b.token}?plan=digital-2`);
    }
    await page.getByTestId("checkout-pay").click();
    await expect.poll(async () => (await rows<{ status: string }>("заказы", db().from("orders").select("status").eq("family_id", b.id))).map((o) => o.status), { timeout: 40_000 }).toEqual(["paid"]);
  });
  await osm.step("Кабинет перед выходом", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-logout")).toBeVisible();
  });
  await osm.check("11-16 П-24 Без сети «Выйти»: сказано, что выход не удался", async () => {
    await setiNet(page);
    await page.getByTestId("account-logout").click();
    await page.waitForTimeout(3_000);
    osm.note(`английское: ${(await vidno(page, ANGL)).join(" / ") || "нет"}`);
    expect((await vidno(page, /связ|интернет|не вышл|не получилось|не удал/i)).length, "сказано о неудаче").toBeGreaterThan(0);
  });
  await setEst(page);
  await osm.check("11-16 Сеть вернулась: видно, вышли или нет", async () => {
    await page.goto("/account").catch(() => undefined);
    await page.waitForTimeout(1_500);
    osm.note(page.url().includes("/login") ? "человек вышел" : "человек всё ещё в кабинете");
  });
});

osmotr("Передача: открыл не тот человек", { role: "соавтор" }, async ({ page, osm }) => {
  const b = await osm.step("Книга владельца", () => vladelec(osm, { what: "передача", page }));
  const to = osm.email("poluchatel");
  const p2 = await osm.person();
  await osm.step("Получатель входит", () => osm.login(to, p2), { page: p2 });
  await uchastnik(to, b.id, "editor");
  const link = await osm.step("Владелец передаёт книгу", async () => {
    await page.goto(`/account/books/${b.id}`);
    await page.getByTestId("transfer-confirm").check();
    await page.getByTestId("transfer-submit").click();
    const l = page.getByTestId("dev-transfer-link");
    await expect(l).toBeVisible();
    return new URL((await l.getAttribute("href"))!, "http://x").pathname;
  });
  osm.secret(link.split("/").pop()!);
  const p3 = await osm.person();
  await osm.step("Третий человек вошёл своей почтой", () => osm.login(osm.email("tretiy"), p3), { page: p3 });
  await osm.step("Открыл письмо передачи: «не тот аккаунт»", async () => {
    await p3.goto(link);
    await expect(p3.getByTestId("transfer-err")).toBeVisible();
    await expect(p3.getByTestId("transfer-switch")).toBeVisible();
  }, { page: p3 });
  await osm.check("9-41 П-09 «Войти другой почтой» ведёт на вход", async () => {
    await p3.getByTestId("transfer-switch").click();
    await p3.waitForTimeout(3_000);
    await expect(p3.getByTestId("auth-email")).toBeVisible({ timeout: 5_000 });
  }, { page: p3 });
});

osmotr("Отписка от напоминаний", { role: "владелец" }, async ({ page, osm }) => {
  await page.goto("/");
  await page.context().addCookies([{ name: "ui_locale", value: "en", url: new URL(page.url()).origin }]);
  await osm.step("9-18 П-12 Страница после отписки", async () => {
    await page.goto("/mail/unsubscribed");
    // #1933: сайт открыт по-английски, значит и страница после отписки по-английски
    await expect(page.getByTestId("mail-unsubscribed")).not.toContainText(/[а-яё]/i);
  });
  await osm.step("9-18 П-12 Ссылка устарела", () => page.goto("/mail/unsubscribed?err=expired"));
  await osm.step("9-18 П-12 Подделанная ссылка из письма", async () => {
    await page.goto("/api/mail/unsubscribe?t=abc");
    await expect(page.getByTestId("mail-unsubscribed")).toContainText("The link didn't work");
  });
});

osmotr("Центр: старейшина и подарок дважды", { role: "руководитель центра" }, async ({ page, osm }) => {
  const boss = osm.email("boss");
  await osm.step("Руководитель входит", () => osm.login(boss));
  const org = await newCenter(`Б3-2 Дом культуры ${osm.device}`);
  await addMember(org, boss, "manager");
  await must("баланс", db().from("org_balance").upsert({ org_id: org, unit: "book", available: 4, held: 0 }));
  await osm.step("Форма старейшины", async () => {
    await page.goto("/center/elders");
    const f = page.getByTestId("elder-form");
    await f.locator("[name=name]").fill("Вымышленный Старейшина");
    await f.locator("[name=agreed]").check();
  });
  await osm.check("11-33 П-21 Двойное нажатие «Добавить старейшину»: запись одна", async () => {
    await page.getByTestId("elder-form").locator("button[type=submit]").dblclick();
    await page.waitForTimeout(3_000);
    const n = (await rows("старейшины", db().from("org_elders").select("id").eq("org_id", org))).length;
    osm.note(`записей в базе: ${n}`);
    expect(n, "старейшин добавлено").toBe(1);
  });
  await osm.step("Форма подарка", async () => {
    await page.goto("/center/links");
    await page.getByTestId("gift-form").locator("[name=name]").fill("Вымышленная Роза");
  });
  await osm.check("11-33 Двойное нажатие «Подарить книгу»: подарок один", async () => {
    await page.getByTestId("gift-form").locator("button[type=submit]").dblclick();
    await expect(page.getByTestId("gift-list").locator("li")).toHaveCount(1);
    await page.waitForTimeout(2_000);
    const [bal] = await rows<{ available: number; held: number }>("баланс", db().from("org_balance").select("available, held").eq("org_id", org).eq("unit", "book"));
    expect(bal).toMatchObject({ available: 3, held: 1 });
  });
  await osm.check("11-41 П-25 «Назад» и подарок другому: не молча", async () => {
    await page.goBack();
    await page.waitForTimeout(1_500);
    if (!(await page.getByTestId("gift-form").isVisible())) await page.goto("/center/links");
    osm.note(`адрес после «Назад»: ${new URL(page.url()).pathname}${new URL(page.url()).search}`);
    await page.getByTestId("gift-form").locator("[name=name]").fill("Вымышленный Илья");
    await page.getByTestId("gift-form").locator("button[type=submit]").click();
    await page.waitForTimeout(3_000);
    const n = (await rows("подарки", db().from("org_balance").select("available").eq("org_id", org).eq("available", 2))).length;
    osm.note(n ? "второй подарок создан" : "второй подарок НЕ создан");
    expect(n, "второй подарок списал книгу").toBe(1);
  });
});

osmotr("Древо: ошибка под открытым листом", { role: "владелец" }, async ({ page, osm }) => {
  const b = await osm.step("Книга с людьми", () => vladelec(osm, { what: "ошибка древа", page, src: ownBook("grandmother") }));
  await osm.step("Карточка рассказчика, «Исправить»", async () => {
    await page.goto(`/f/${b.token}/tree`);
    await page.getByTestId("tree-person").nth(1).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "✎ Исправить" }).click();
  });
  await osm.check("3-21 П-07 Год 1700: отказ виден в окне", async () => {
    await page.getByRole("dialog").getByLabel(/рожд/i).first().fill("1700");
    await page.getByRole("dialog").getByRole("button", { name: "Сохранить" }).click();
    await page.waitForTimeout(2_500);
    const seen = await vidno(page, /год от 1800|1800/i);
    osm.note(`видно в окне: ${seen.join(" / ") || "ничего"}`);
    expect(seen.length, "отказ виден").toBeGreaterThan(0);
  });
  await osm.check("11-10 П-07 Без сети «Сохранить»: видно в открытой карточке", async () => {
    await page.getByRole("dialog").getByLabel(/рожд/i).first().fill("1950");
    await setiNet(page);
    await page.getByRole("dialog").getByRole("button", { name: "Сохранить" }).click();
    await skazano(page, osm);
  });
  await setEst(page);
});

osmotr("Род: двойные нажатия", { role: "владелец" }, async ({ page, osm }) => {
  const a = await osm.step("Первая семья", () => vladelec(osm, { what: "Род-1", page, who: "rod1", src: brothersFamily("grandfather", "family") }));
  await osm.step("Приглашение: кого зовём", async () => {
    await page.goto("/account/rod");
    await page.getByTestId("rod-new").click();
    await page.getByTestId("rod-person").selectOption({ index: 1 });
    await page.getByTestId("rod-next").click();
    await page.getByTestId("rod-ok").check();
  });
  const link = await osm.step("11-31 П-14 Двойное нажатие «Получить ссылку»", async () => {
    await page.getByTestId("rod-get").dblclick();
    await expect(page.getByTestId("rod-step-3")).toBeVisible();
    await page.waitForTimeout(2_000);
    const v = await page.getByTestId("rod-link").inputValue();
    osm.secret(v);
    osm.note(`приглашений в базе: ${(await rows("приглашения", db().from("rod_invites").select("id").eq("family_id", a.id))).length}`);
    return v;
  });
  await osm.check("11-31 П-14 Ссылка одна", async () => {
    expect((await rows("приглашения", db().from("rod_invites").select("id").eq("family_id", a.id))).length).toBe(1);
  }, { shot: false });
  const p2 = await osm.person();
  await osm.step("Вторая семья", () => vladelec(osm, { what: "Род-2", page: p2, who: "rod2", src: brothersFamily("brother", "family") }), { page: p2 });
  await osm.step("Вторая семья просится в Род", async () => {
    await p2.goto(new URL(link).pathname);
    await p2.getByTestId("rod-ok").check();
    await p2.getByTestId("rod-send").click();
    await expect(p2.getByTestId("rod-waiting")).toBeVisible();
  }, { page: p2 });
  await osm.step("Первая семья видит просьбу", async () => {
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-yes")).toBeVisible();
    await page.getByTestId("rod-ask").getByTestId("rod-ok").check({ timeout: 3_000 }).catch(() => undefined);
  });
  await osm.check("11-31 П-14 Двойное «Да, это наши»: ответ не пугает", async () => {
    await page.getByTestId("rod-yes").dblclick();
    await page.waitForTimeout(3_000);
    const bad = await vidno(page, /уже нет|не найден|ошибк/i);
    osm.note(`семей в Роде: ${(await rows("члены", db().from("rod_members").select("family_id").eq("state", "active").in("family_id", [a.id]))).length}; видно: ${bad.join(" / ") || "отказа нет"}`);
    expect(bad, "отказ после удачного подтверждения").toEqual([]);
  });
});
