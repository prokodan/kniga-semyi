// ПР0: новое поведение волн 1А–3В и П2 у семьи, на которое готового спека нет: ожидание без ИИ, оплата, адрес печати,
// рассказчик без цен, читатель без правок, ответ сервера, который не пришёл. Строки — docs/qa/progon-2.
import { DELIVERY } from "../../delivery";
import { holdScripts } from "../../support";
import { db, member, must, narrator, newBook, orders, pay, readyStories, seen, signedIn } from "../b31";
import { expect, osmotr } from "../stand";

osmotr("Кончился бюджет ИИ: «Соберём чуть позже»", { role: "семья" }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "позже" });
  const [s] = await readyStories(f, 1, { status: "transcribing", extra: { error: "ai-budget", text_ru: null } });
  const calls: string[] = [];
  page.on("request", (r) => r.method() === "POST" && /\/api\/stories\/[^/]+\/process/.test(r.url()) && calls.push(r.url()));
  await osm.check("Экран ожидания говорит, что нажимать ничего не нужно, и кнопки перезапуска нет", async () => {
    await page.goto(`/chapter/${s!.id}?token=${f.token}`);
    await expect(page.locator("main")).toContainText("Соберём чуть позже, нажимать ничего не нужно");
    await page.waitForTimeout(25_000); // дольше порога «стоит 20 секунд»
    await expect(page.getByRole("button", { name: /Перезапустить/ })).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("ai-budget");
    expect(calls, "экран не дёргает сборку, пока бюджета нет").toEqual([]);
  });
});

osmotr("После оплаты: сразу книга, ожидание банка, адрес печати в кабинете", { role: "владелец", timeoutMin: 8 }, async ({ osm }) => {
  const page = await signedIn(osm);
  const f = await newBook(osm, page, { what: "адрес" });
  await readyStories(f, 3);
  await pay(page, f, "print-1");
  const [o] = await orders(f);
  await osm.check("Вернулись из банка на страницу книги: «Спасибо, оплата прошла»", async () => {
    await page.goto(`/f/${f.token}?paid=1`);
    await expect(page.getByTestId("hub-paid")).toHaveAttribute("data-state", "paid");
  });
  await osm.check("Адрес сохранён: кабинет его не показывает, говорит только «есть»", async () => {
    await page.goto(`/account/books/${f.familyId}`);
    const d = page.getByTestId("print-delivery");
    await expect(d).toHaveAttribute("data-has", "1");
    await expect(page.locator("main")).not.toContainText(DELIVERY.address);
    await expect(page.locator("main")).not.toContainText(DELIVERY.phone);
  });
  await osm.check("Адреса нет (заказ до ремонта): просьба на виду, форма открыта, сохраняется", async () => {
    await must("адрес стёрт", db().from("print_deliveries").delete().eq("order_id", o!.id));
    await page.goto(`/account/books/${f.familyId}`);
    const d = page.getByTestId("print-delivery");
    await expect(d).toContainText("Укажите, кому и куда отправить книгу");
    for (const [k, v] of Object.entries(DELIVERY)) await d.getByTestId(`delivery-${k}`).fill(v);
    await d.getByTestId("delivery-save").click();
    await expect(page.getByTestId("print-delivery")).toHaveAttribute("data-has", "1");
  });
  await osm.check("Банк ещё не ответил: «Ждём подтверждения банка», а не «оплачено»", async () => {
    await must("заказ ждёт", db().from("orders").update({ status: "pending", paid_at: null }).eq("id", o!.id));
    await page.goto(`/f/${f.token}?paid=1`);
    await expect(page.getByTestId("hub-paid")).toHaveAttribute("data-state", "waiting");
    await expect(page.getByTestId("hub-paid")).toContainText("Ждём подтверждения банка");
  });
});

osmotr("Оплата: ответ не пришёл — второй раз платить не зовём", { role: "семья", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "ответ не пришёл" });
  await osm.check("Сервер принял оплату, ответ потерялся", async () => {
    await page.goto(`/checkout/${f.token}?plan=digital-1`);
    await page.route("**/api/checkout", (r) => void r.fetch().catch(() => undefined)); // сервер всё сделал, браузер ответа не дождётся
    const sent = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/checkout");
    await expect(async () => {
      await page.getByTestId("checkout-pay").click({ timeout: 2_000 });
      await Promise.race([sent, page.waitForTimeout(1_500).then(() => Promise.reject(new Error("ещё не нажалось")))]);
    }).toPass({ timeout: 30_000 });
    // 12 секунд — «Дольше обычного», 45 — ждать перестаём
    await expect(page.locator("main")).toContainText("Дольше обычного", { timeout: 20_000 });
    // Страница перечитывает заказ: на месте кнопки «Оплатить» — «уже куплено» и дорога в книгу. Заказа ещё не видно — слова об этом.
    const err = page.getByRole("alert").filter({ hasText: "второй раз платить не" });
    await expect(page.getByTestId("checkout-owned").or(err).first()).toBeVisible({ timeout: 45_000 });
    osm.note(`уже куплено: ${await page.getByTestId("checkout-owned").count()}; слова «второй раз не нужно»: ${await err.count()}`);
    await expect(page.getByTestId("checkout-owned")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("checkout-pay"), "второй раз платить не зовём").toHaveCount(0);
    await page.unroute("**/api/checkout");
  });
  await osm.check("Заказ один, и страница книги его показывает", async () => {
    expect((await orders(f)).filter((o) => o.status === "paid")).toHaveLength(1);
    await page.goto(`/f/${f.token}`);
    osm.note((await seen(page)).slice(0, 300));
  });
});

osmotr("Рассказчик и читатель: ни цен, ни чужих кнопок", { role: "рассказчик, читатель", timeoutMin: 10 }, async ({ osm }) => {
  const owner = await signedIn(osm);
  const f = await newBook(osm, owner, { what: "роли" });
  const [s] = await readyStories(f, 6);
  const teller = await narrator(osm, f);
  await osm.check("Рассказчик на экране оплаты: «Книгу оформляет владелец», цен нет", async () => {
    for (const path of [`/checkout/${teller.token}`, `/checkout/${teller.token}/plan`, `/extras/${teller.token}`]) {
      await teller.page.goto(path);
      await expect(teller.page.getByTestId("owner-pays").first(), path).toBeVisible();
      await expect(teller.page.locator("main"), path).not.toContainText("₸");
      await expect(teller.page.getByTestId("checkout-pay"), path).toHaveCount(0);
    }
    await expect(teller.page.getByRole("link", { name: "Войти как владелец" }).first()).toBeVisible();
  }, { page: teller.page });
  await osm.check("Рассказчик на странице книги: цен нет", async () => {
    await teller.page.goto(`/f/${teller.token}`);
    await expect(teller.page.locator("main")).not.toContainText("₸");
  }, { page: teller.page });
  const reader = await member(osm, f, "viewer");
  await osm.check("Читатель: адрес правки открывает рассказ, кнопок правки нет", async () => {
    await reader.page.goto(`/draft/${s!.id}?token=${reader.token}`);
    await expect(reader.page).toHaveURL(new RegExp(`/chapter/${s!.id}`));
    await expect(reader.page.locator('a[href*="/draft/"]')).toHaveCount(0);
    await expect(reader.page.getByRole("link", { name: /Править|Исправить/ })).toHaveCount(0);
  }, { page: reader.page });
});

osmotr("Меньше движения: экраны семьи не мигают и не едут", { role: "семья", timeoutMin: 6 }, async ({ page, osm }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const f = await newBook(osm, page, { what: "движение" });
  const [s] = await readyStories(f, 3);
  await must("рассказ собирается", db().from("stories").update({ status: "editing" }).eq("id", s!.id));
  for (const [name, path] of [["Главная", "/"], ["Книга", `/f/${f.token}`], ["Запись", `/record/${f.token}`], ["Ожидание главы", `/chapter/${s!.id}?token=${f.token}`]] as const) {
    await osm.check(`${name}: бесконечных анимаций нет`, async () => {
      await page.goto(path);
      await page.waitForTimeout(2_000);
      const bad = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity)
          .map((a) => `${(a as CSSAnimation).animationName ?? "переход"} · ${((a.effect as KeyframeEffect).target as HTMLElement | null)?.tagName ?? ""}`),
      );
      expect(bad).toEqual([]);
    });
  }
});

osmotr("Голос родного: имя набрано, пока страница ещё грузится", { role: "родной" }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "рано" });
  await readyStories(f, 1);
  await pay(own, f, "digital-3");
  const made = await own.request.post("/api/voices/link", { headers: { "x-family-token": f.token }, data: {} });
  expect(made.status(), await made.text()).toBe(200);
  const { path } = (await made.json()) as { path: string };
  osm.secret(path.split("/").pop()!);
  const page = await osm.person();
  const release = await holdScripts(page);
  await osm.step("Медленная сеть: имя и «кем приходитесь» заполнены до загрузки скриптов", async () => {
    await page.goto(path, { waitUntil: "commit" });
    await page.getByTestId("voice-name").fill("Анна");
    await page.getByTestId("voice-relation").selectOption("granddaughter");
    await release();
    await expect(page.getByTestId("voice-name")).toHaveValue("Анна");
  }, { page });
  await osm.check("Согласие отмечено, поля заполнены: кнопка записи открыта", async () => {
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.getByTestId("voice-agree").check();
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeEnabled({ timeout: 20_000 });
    await expect(page.getByTestId("record-locked")).toHaveCount(0);
  }, { page });
});

osmotr("Страница книги: только что сохранённое видно сразу", { role: "семья" }, async ({ page, osm }) => {
  // #2082: одинаковые чтения внутри одного показа идут в базу один раз — следующий показ обязан читать заново
  const f = await newBook(osm, page, { what: "свежее" });
  const [s] = await readyStories(f, 1, { block: "roots" });
  const ms = async (path: string) => { const t = Date.now(); await page.goto(path); return Date.now() - t; };
  await osm.step("Книга до правки", async () => { osm.note(`/f/ открылась за ${await ms(`/f/${f.token}`)} мс`); });
  await osm.check("Три правки подряд: рассказ и раздел каждый раз показывают последнюю", async () => {
    for (const n of ["первая", "вторая", "третья"]) {
      const title = `Правка ${n}`;
      const r = await page.request.patch(`/api/stories/${s!.id}/edit`, { headers: { "x-family-token": f.token }, data: { title, quote: "", text_ru: `Мы жили у реки. Это ${n} правка, и её видно сразу.` } });
      expect(r.status(), await r.text()).toBe(200);
      await page.goto(`/chapter/${s!.id}?token=${f.token}`);
      await expect(page.locator("body")).toContainText(`Это ${n} правка`);
      await page.goto(`/f/${f.token}/chapter/roots`);
      await expect(page.getByTestId("section-page")).toContainText(title);
    }
  });
  await osm.check("Новый рассказ виден на странице книги без ожидания", async () => {
    await page.goto(`/f/${f.token}`);
    await expect(page.locator("main")).toContainText("1 глава (1 рассказ)");
    await readyStories(f, 1, { block: "roots", extra: { title: "Второй рассказ о реке" } });
    osm.note(`/f/ открылась за ${await ms(`/f/${f.token}`)} мс`);
    await expect(page.locator("main")).toContainText("1 глава (2 рассказа)");
    await page.goto(`/f/${f.token}/chapter/roots`);
    await expect(page.getByTestId("section-page")).toContainText("Второй рассказ о реке");
  });
});

osmotr("Рано: вопрос внука отправлен, пока страница ещё грузится", { role: "внук" }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "рано вопрос" });
  await readyStories(f, 1);
  await pay(own, f, "digital-3");
  const kin = await own.request.get(`/api/families/${f.token}/kin`);
  expect(kin.status()).toBe(200);
  const { link } = (await kin.json()) as { link: string };
  osm.secret(link);
  const page = await osm.person();
  const ask = page.locator('[data-kin-form] textarea[name="question"]');
  const release = await holdScripts(page);
  await osm.step("Медленная сеть: вопрос и имя вписаны, «Отправить» нажата до загрузки скриптов", async () => {
    await page.goto(`/kin/${link}`, { waitUntil: "commit" });
    await ask.fill("Какую песню вы пели в детстве?");
    await page.locator('[data-kin-form] input[name="name"]').fill("Аня");
    await page.locator('[data-kin-form] button[type="submit"]').click({ force: true, noWaitAfter: true });
    await page.waitForTimeout(1_500);
    release();
  }, { page });
  await osm.check("Вопрос и имя не попали в адрес страницы", async () => {
    await page.waitForLoadState("networkidle").catch(() => undefined);
    expect(new URL(page.url()).search, "адрес без набранного").toBe("");
  }, { page });
  await osm.check("Набранное на месте или уже отправлено", async () => {
    const sent = page.locator("[data-kin-sent]");
    if (!(await sent.isVisible())) {
      await expect(ask).toHaveValue("Какую песню вы пели в детстве?");
      await page.locator('[data-kin-form] button[type="submit"]').click();
    }
    await expect(sent).toBeVisible({ timeout: 20_000 });
  }, { page });
});

osmotr("Рано: код подарка набран, пока страница ещё грузится", { role: "семья" }, async ({ osm }) => {
  const page = await signedIn(osm);
  const f = await newBook(osm, page, { what: "рано подарок" });
  const release = await holdScripts(page);
  await osm.step("Медленная сеть: код вписан до загрузки скриптов", async () => {
    await page.goto(`/checkout/${f.token}/gift`, { waitUntil: "commit" });
    await page.locator("#gift-code").fill("РАННИЙ-КОД");
    release();
  });
  await osm.check("Код на месте, «Проверить» нажимается", async () => {
    await expect(page.getByTestId("gift-check")).toBeEnabled({ timeout: 20_000 });
    await expect(page.locator("#gift-code")).toHaveValue("РАННИЙ-КОД");
  });
});

osmotr("Рано: пункты перед озвучкой отмечены, пока страница ещё грузится", { role: "владелец" }, async ({ osm }) => {
  const page = await signedIn(osm);
  const f = await newBook(osm, page, { what: "рано аудио" });
  await readyStories(f, 4);
  await pay(page, f, "digital-2");
  await page.goto(`/checkout/${f.token}/audiobook`);
  await page.getByTestId("audiobook-pay").click();
  await expect.poll(async () => (await orders(f)).filter((o) => o.status === "paid").length, { timeout: 30_000 }).toBe(2);
  await page.goto(`/f/${f.token}/audiobook`);
  const href = await page.getByTestId("ab-confirm-link").first().getAttribute("href", { timeout: 30_000 });
  const boxes = ["chapters", "people", "places", "dates"].map((k) => page.getByTestId(`ab-check-${k}`).locator("input"));
  const release = await holdScripts(page);
  await osm.step("Медленная сеть: четыре пункта отмечены до загрузки скриптов", async () => {
    await page.goto(href!, { waitUntil: "commit" });
    for (const b of boxes) await b.check({ force: true });
    release();
  });
  await osm.check("Отметки на месте, озвучку можно начать", async () => {
    await expect(page.getByTestId("ab-confirm-go")).toBeEnabled({ timeout: 20_000 });
    for (const b of boxes) await expect(b).toBeChecked();
  });
});
