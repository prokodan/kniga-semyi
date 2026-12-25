// Б3-3, область 7: деньги центра и ссылки — 7-38…7-56, 7-79, 7-80, 7-99, 7-103, 10-69, 10-70.
import type { Page } from "@playwright/test";
import { agreeConsent } from "../../support";
import { ago, bookFromTablet, bookRow, center, confirm, DAY, db, enter, expect, grant, join, LATER, letterKinds, must, ready, runJob, tablet, takeUrl, team, units, where, whole, settle } from "../b33";
import { osmotr, type Osm } from "../stand";

const num = (s: string) => Number(s.replace(/\D/g, ""));
const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);

/** Подарить книгу и отдать адрес получателя (в отчёте закрыт). */
async function gift(osm: Osm, page: Page, who: string): Promise<string> {
  await page.goto("/center/links");
  await page.getByTestId("gift-form").locator("[name=name]").fill(who);
  await page.getByTestId("gift-form").locator("button[type=submit]").click();
  const li = page.getByTestId("gift-list").locator("li", { hasText: who });
  await expect(li).toHaveAttribute("data-gift", "created");
  const path = new URL((await li.getByTestId("gift-url").innerText()).trim()).pathname;
  osm.secret(path.split("/").pop()!);
  return path;
}

/** Получатель проходит по ссылке до «Книга создана»; отдаёт токен книги. */
async function begin(osm: Osm, p: Page, path: string, mail: string, narrator: string): Promise<string> {
  await p.goto(path);
  await p.getByTestId("link-start").click();
  await settle(p);
  if (await p.getByTestId("auth-email").count()) await enter(osm, p, mail);
  await expect(p).toHaveURL(/\/start/);
  await p.getByTestId("start-country-next").click();
  await p.getByLabel(/Имя, как зовут в семье/).fill(narrator);
  await agreeConsent(p);
  await p.getByRole("button", { name: "Создать книгу" }).click();
  await expect(p.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 60_000 });
  const token = /\/f\/([^/?#]+)/.exec(p.url())?.[1] ?? "";
  osm.secret(token);
  return token;
}
const familyOf = async (narrator: string) => (await must<{ family_id: string }>("рассказчик", db().from("storytellers").select("family_id").eq("name", narrator).order("created_at", { ascending: false }).limit(1).single())).family_id;

osmotr("7-38…7-41, 10-69, 10-70 Счёт, отмена, оплата, исправление", { role: "руководитель, суперадмин", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Счёт");
  await osm.step("Пустой баланс", () => page.goto("/center/balance"));
  await osm.check("7-38 29 и 30 книг: сумма до нажатия", async () => {
    await page.goto("/center/balance/buy");
    await settle(page); // набранное до загрузки скриптов — отдельный сценарий в b32-tsentr
    const q = page.locator("[data-item=book] input");
    await q.fill("29");
    await expect.poll(async () => num(await page.getByTestId("buy-total").innerText())).toBe(345_680);
    await q.fill("30");
    await expect.poll(async () => num(await page.getByTestId("buy-total").innerText())).toBe(312_900);
  });
  await osm.check("7-39 Все виды товаров сразу", async () => {
    const items = page.locator("[data-item] input");
    const kinds = await page.locator("[data-item]").evaluateAll((l) => l.map((e) => e.getAttribute("data-item")));
    for (let i = 0; i < kinds.length; i++) await items.nth(i).fill("2");
    osm.note(`товары: ${kinds.join(", ")}; итог на экране: ${num(await page.getByTestId("buy-total").innerText())}`);
  });
  const shown = num(await page.getByTestId("buy-total").innerText());
  await osm.check("7-39 Итог экрана равен счёту", async () => {
    await page.getByTestId("buy-go").click();
    await expect(page.locator("[data-invoice=issued]")).toHaveCount(1);
    const [i] = await must<{ total_kzt: number; demo: boolean }[]>("счёт", db().from("org_invoices").select("total_kzt, demo").eq("org_id", c.org));
    osm.note(`в счёте ${i!.total_kzt}, демо ${i!.demo}`);
    expect(i!.total_kzt).toBe(shown);
  });
  await osm.check("7-38 PDF счёта: пометка «Демо-счёт, не для оплаты»", async () => osm.pdf((await page.getByTestId("invoice-pdf").first().getAttribute("href"))!));
  for (const [title, v] of [["0", "0"], ["дробь", "1.5"], ["слишком много", "501"], ["минус", "-3"], ["буквы", "abc"]] as const)
    await osm.check(`7-39 Количество: ${title}`, async () => {
      await page.goto("/center/balance/buy");
      await settle(page); // набранное до загрузки скриптов — отдельный сценарий в b32-tsentr
      const q = page.locator("[data-item=book] input");
      await q.fill("");
      await q.pressSequentially(v, { delay: 60 });
      await page.waitForTimeout(400);
      const can = await page.getByTestId("buy-go").isEnabled();
      osm.note(`в поле «${await q.inputValue()}», итог «${(await page.getByTestId("buy-total").innerText()).replace(/\s+/g, " ")}», кнопка ${can ? "активна" : "неактивна"}`);
      if (can) {
        await page.getByTestId("buy-go").click();
        await page.waitForTimeout(1500);
        osm.note(`после нажатия: ${new URL(page.url()).search || "остались"}`);
      }
      const rows = await must<{ id: string }[]>("счета", db().from("org_invoices").select("id").eq("org_id", c.org).order("created_at"));
      osm.note(`счетов стало ${rows.length}`);
      const extra = rows.slice(1).map((x) => x.id);
      if (extra.length) await must("лишний счёт убран", db().from("org_invoices").delete().in("id", extra));
    });
  await osm.check("7-40 «Отменить счёт»", async () => {
    await page.goto("/center/balance");
    await confirm(page, "invoice-cancel");
    await expect(page.locator("[data-invoice=cancelled]")).toHaveCount(1);
    expect(await units(c.org)).toEqual([0, 0]);
  });
  await osm.step("Новый счёт на 5 книг и 1 печать", async () => {
    await page.goto("/center/balance/buy");
    await settle(page); // набранное до загрузки скриптов — отдельный сценарий в b32-tsentr
    await page.locator("[data-item=book] input").fill("5");
    await page.getByTestId("buy-go").click();
    await expect(page.locator("[data-invoice=issued]")).toHaveCount(1);
    osm.note(`письма руководителю: ${letterKinds(c.mail).join(" | ") || "нет"}`);
  });
  const old = await osm.person(); // вторая вкладка руководителя со старым экраном
  await old.context().addCookies(await page.context().cookies());
  await old.goto("/center/balance");
  const sa = await team(osm, "superadmin", "/admin/centers/invoices");
  const a = sa.page;
  const li = a.getByTestId("invoices-waiting").locator("li", { hasText: c.name });
  await osm.check("7-41 Суперадмин открывает «Отметить оплату»", async () => {
    await li.getByTestId("invoice-pay").locator("summary").click();
    await expect(li.getByTestId("invoice-pay").getByRole("button")).toBeVisible();
  }, { page: a });
  await osm.check("7-41 «Оплачено» дважды быстро: книги один раз", async () => {
    await li.getByTestId("invoice-pay").getByRole("button").dblclick();
    await expect(li).toHaveCount(0);
    await a.waitForTimeout(2000);
    expect(await units(c.org)).toEqual([5, 0]);
    osm.note(`письма руководителю: ${letterKinds(c.mail).join(" | ") || "нет"}`);
  }, { page: a });
  await osm.check("7-41 Руководитель видит пополнение в истории", async () => {
    await page.goto("/center/balance");
    await expect(page.getByTestId("balance-now")).toHaveAttribute("data-left", "5");
    osm.note(`история: ${(await page.getByTestId("balance-history").innerText()).replace(/\s+/g, " ").slice(0, 250)}`);
    await expect(page.locator("[data-invoice=paid]").getByTestId("invoice-cancel")).toHaveCount(0);
  });
  await osm.check("7-40 Отмена уже оплаченного счёта со старой вкладки", async () => {
    await confirm(old, "invoice-cancel");
    await settle(old);
    osm.note(`ответ: ${new URL(old.url()).search}`);
    expect(await units(c.org)).toEqual([5, 0]);
  }, { page: old });
  await osm.check("10-70 Исправление баланса: форма", async () => {
    await a.goto("/admin/centers/invoices");
    const f = a.getByTestId("balance-adjust");
    await a.locator("details", { has: f }).locator("summary").click();
    await f.locator("[name=org]").selectOption(c.org);
    await f.locator("[name=n]").fill("+2");
    await f.locator("[name=reason]").fill("Проверка подарка центру");
  }, { page: a });
  await osm.check("10-70 Подарить 2 книги: дважды быстро — один раз", async () => {
    await a.getByTestId("balance-adjust").getByRole("button").dblclick();
    await a.waitForTimeout(3000);
    osm.note(`ответ: ${decodeURIComponent(new URL(a.url()).search).slice(0, 200)}, баланс ${(await units(c.org)).join("/")}`);
    expect(await units(c.org)).toEqual([7, 0]);
  }, { page: a });
  await osm.check("10-70 Убавить больше, чем есть", async () => {
    await a.goto("/admin/centers/invoices");
    const f = a.getByTestId("balance-adjust");
    await a.locator("details", { has: f }).locator("summary").click();
    await f.locator("[name=org]").selectOption(c.org);
    await f.locator("[name=kind]").selectOption("correct");
    await f.locator("[name=n]").fill("-50");
    await f.locator("[name=reason]").fill("Проверка нижней границы");
    await f.getByRole("button").click();
    await settle(a);
    osm.note(`ответ: ${decodeURIComponent(new URL(a.url()).search).slice(0, 200)}`);
    expect((await units(c.org))[0]).toBeGreaterThanOrEqual(0);
  }, { page: a });
  await osm.check("История баланса глазами центра", () => page.goto("/center/balance"));
});

osmotr("7-42, 7-43, 7-45, 7-46, 7-99, 7-103 Книга отложена и списана", { role: "руководитель, система", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Списание");
  const t = await tablet(osm, c.org, "balance");
  await grant(c.org, "book", 5);
  let first = "";
  await osm.step("Книга с планшета: отложена, не списана", async () => {
    first = await bookFromTablet(t.ctx.request, "Пример Первоглавов", LATER);
    expect(await units(c.org)).toEqual([4, 1]);
    await page.goto("/center/balance");
  });
  await osm.check("7-103 Задание без первой главы ничего не списывает", async () => {
    osm.note(JSON.stringify(await runJob(page, "centers.charge")));
    expect(await units(c.org)).toEqual([4, 1]);
  });
  await osm.check("7-42 Первая глава готова: списана ровно одна, даже дважды", async () => {
    await ready(first, ["childhood"]);
    await runJob(page, "centers.charge");
    await runJob(page, "centers.charge");
    expect(await units(c.org)).toEqual([4, 0]);
    await page.goto("/center/balance");
    osm.note(`история: ${(await page.getByTestId("balance-history").innerText()).replace(/\s+/g, " ").slice(0, 300)}`);
  });
  await osm.check("7-43 Отвязана до первой главы", async () => {
    const second = await bookFromTablet(t.ctx.request, "Пример Отвязный", { ...LATER, plan: "now" });
    const row = await bookRow(second);
    const owner = await osm.person();
    await page.goto(`/center/books/${second}/handover`);
    await page.getByTestId("hand-make-tablet").click();
    await expect(page.getByTestId("hand-live")).toBeVisible();
    await owner.goto(await takeUrl(osm, c.org));
    await enter(osm, owner, osm.email("owner"));
    await owner.getByTestId("take-go").click();
    await expect(owner.getByTestId("take-show").or(owner.getByTestId("take-open")).first()).toBeVisible();
    await owner.goto(`/account/books/${second}`);
    await owner.getByTestId("center-detach").locator("summary").click();
    await owner.getByTestId("center-detach-yes").click();
    await expect(owner.getByTestId("center-detach")).toHaveCount(0);
    osm.note(`сразу после отвязки баланс ${(await units(c.org)).join("/")}`);
    await ready(second, ["childhood"]);
    await runJob(page, "centers.charge");
    await runJob(page, "centers.charge");
    osm.note(`после первой главы ${(await units(c.org)).join("/")}`);
    expect(await units(c.org)).toEqual([3, 0]);
    await page.goto("/center/balance");
    const h = (await page.getByTestId("balance-history").innerText()).replace(/\s+/g, " ");
    osm.note(`история: ${h.slice(0, 300)}; номер книги ${String(row?.number)}`);
    expect(h).not.toContain("Отвязный");
  });
  await osm.check("7-46 Осталось 3: предупреждение и одно письмо", async () => {
    await runJob(page, "centers.charge");
    await page.goto("/center/balance");
    await expect(page.getByTestId("balance-low")).toBeVisible();
    osm.note(`письма руководителю: ${letterKinds(c.mail).join(" | ") || "нет"}`);
  });
  await osm.check("Сводка с малым балансом", () => page.goto("/center"));
  await osm.check("7-103 Ночная сверка: сходится", async () => osm.note(JSON.stringify(await runJob(page, "centers.balance_check"))));
  await osm.check("7-103 Ночная сверка: баланс испорчен", async () => {
    await must("испортить", db().from("org_balance").update({ available: 99 }).eq("org_id", c.org).eq("unit", "book"));
    osm.note(JSON.stringify(await runJob(page, "centers.balance_check")));
    await must("вернуть", db().from("org_balance").update({ available: 0 }).eq("org_id", c.org).eq("unit", "book"));
  }, { shot: false });
  await osm.check("7-45 На балансе 0: подарок", async () => {
    await page.goto("/center/links");
    await expect(page.getByTestId("gift-empty")).toBeVisible();
  });
  await osm.check("7-45 На балансе 0: вторая книга", async () => {
    await must("человек", db().from("family_entities").insert({ family_id: first, kind: "person", name_ru: "Пример Братов", story_ids: [], source: "family", birth_year: 1938, gender: "m" }));
    await page.goto(`/center/books/${first}/second`);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 300));
  });
  await osm.check("7-45 На балансе 0: доп «аудиокнига»", async () => {
    await ready(first, ["youth", "love", "work"].filter(Boolean)).catch(() => undefined);
    await page.goto(`/center/books/${first}/extras/audio`);
  });
  await osm.check("7-45 На балансе 0: новая книга с планшета", async () => {
    const res = await t.ctx.request.post("/api/kiosk/families", { multipart: { name: "Пример Нулев", region: "kz", consent: "yes", plan: "later", showStaff: "yes", showScreen: "no" } });
    osm.note(`ответ ${res.status()}: ${(await res.text()).slice(0, 200)}`);
    expect(res.status()).not.toBe(201);
    expect(await units(c.org)).toEqual([0, 0]);
  }, { shot: false });
});

osmotr("7-47 Бесплатный центр: баланс и допы", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Бесплатный", { billing: "free" });
  const t = await tablet(osm, c.org);
  const id = await bookFromTablet(t.ctx.request, "Пример Даров", LATER);
  await ready(id);
  await osm.check("Баланс", async () => {
    await page.goto("/center/balance");
    await expect(page.getByTestId("balance-free")).toBeVisible();
  });
  await osm.check("«Купить» по прямому адресу", async () => osm.note(await where(page, "/center/balance/buy")));
  await osm.check("Карточка книги с допами", () => page.goto(`/center/books/${id}`));
  await osm.check("Доп «аудиокнига»", () => page.goto(`/center/books/${id}/extras/audio`));
  await osm.check("Печать у бесплатного центра", () => page.goto("/center/print"));
});

osmotr("7-48, 7-51, 7-55 Подарок от центра до второй книги", { role: "руководитель, ссылка, владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Подарок");
  await grant(c.org, "book", 5);
  const p = await osm.person();
  const who = "Пример Получателев";
  const mail = osm.email("gift");
  const narrator = `Пример Дарёный ${Date.now().toString(36)}`;
  let path = "";
  await osm.step("«Подарить книгу» с контактом", async () => {
    await page.goto("/center/links");
    await page.getByTestId("gift-form").locator("[name=contact]").fill("+7 700 111 22 33");
    path = await gift(osm, page, who);
    expect(await units(c.org)).toEqual([4, 1]);
  });
  await osm.check("Скопировать ссылку", async () => {
    const b = page.getByTestId("gift-list").getByRole("button", { name: /опировать/ }).first();
    await b.click();
    osm.note(`кнопка после нажатия: «${await b.innerText()}»`);
  });
  await osm.step("Страница получателя", () => p.goto(path), { page: p });
  let token = "";
  await osm.step("Получатель начинает книгу", async () => {
    token = await begin(osm, p, path, mail, narrator);
  }, { page: p });
  await osm.check("7-51 Та же ссылка с другого телефона", async () => {
    const x = await osm.person();
    await x.goto(path);
    await expect(x.getByTestId("link-used")).toBeVisible();
    await expect(x.locator("body")).not.toContainText(narrator);
    await osm.step("Экран «книга уже начата»", async () => undefined, { page: x });
  }, { shot: false });
  await osm.check("Центр видит подарок «начат»", async () => {
    await page.goto("/center/links");
    await expect(page.locator("[data-gift=started]")).toHaveCount(1);
  });
  await osm.check("7-55 До первой главы подаренной книги скидки на следующую нет", async () => {
    await p.goto(`/start?country=KZ`);
    const res = await p.request.post("/api/families", { multipart: { region: "KZ", name: osm.bookName("Вторая"), storytellerName: "Пример Вторая", packs: "kz", spoken: "ru", book: "ru", consent: "1" } });
    expect(res.status(), (await res.text()).slice(0, 200)).toBe(201);
    const second = ((await res.json()) as { token: string }).token;
    osm.secret(second);
    await p.goto(`/checkout/${second}/plan`);
    osm.note((await p.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 400));
    const first = await familyOf(narrator);
    await ready(first, ["childhood"]);
    await runJob(page, "centers.charge");
    await osm.step("7-55 После первой главы: цена следующей", async () => {
      await p.goto(`/checkout/${second}?plan=digital-2`);
      osm.note(`итог: ${(await p.getByTestId("checkout-total").innerText()).replace(/\s+/g, " ")}`);
    }, { page: p });
  }, { page: p });
  await osm.check("Подаренная книга: оплата не нужна", async () => {
    await p.goto(`/checkout/${token}/plan`);
    osm.note((await p.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 400));
  }, { page: p });
  await osm.check("7-49 Отозвать неначатый подарок", async () => {
    const at = await gift(osm, page, "Пример Отозванный");
    const li = page.getByTestId("gift-list").locator("li", { hasText: "Пример Отозванный" });
    await li.locator("summary").click();
    await li.locator("form button[type=submit]").click();
    await expect(li).toHaveAttribute("data-gift", "revoked");
    osm.note(`баланс ${(await units(c.org)).join("/")}`);
    const x = await osm.person();
    await x.goto(at);
    await expect(x.getByTestId("link-gone")).toBeVisible();
    await osm.step("Отозванная ссылка у получателя", async () => undefined, { page: x });
  });
});

osmotr("7-52, 7-53, 7-54 Ссылка общины и цены семьи", { role: "руководитель, ссылка, владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Община");
  await grant(c.org, "book", 3);
  let path = "";
  const link = async () => {
    const at = new URL((await page.getByTestId("community-url").innerText()).trim()).pathname;
    osm.secret(at.split("/").pop()!);
    return at;
  };
  await osm.step("Выпустить ссылку общины", async () => {
    await page.goto("/center/links?tab=community");
    await page.getByTestId("community-form").locator("button[type=submit]").click();
    path = await link();
  });
  await osm.check("7-52 «Скопировать» и «Скачать QR-код»", async () => {
    await page.getByRole("button", { name: /опировать/ }).first().click();
    const qr = page.getByText("Скачать QR-код", { exact: true }).first();
    const [d] = await Promise.all([page.waitForEvent("download", { timeout: 15_000 }).catch(() => null), qr.click()]);
const link = page.locator('a[download="qr.svg"]').first();
    const svg = decodeURIComponent((await link.getAttribute("href"))!.split(",").slice(1).join(","));
    osm.note(`файл QR: ${d ? d.suggestedFilename() : "браузер стенда не сообщил о скачивании"}; в ссылке SVG ${svg.length} знаков, целый: ${svg.startsWith("<svg") && svg.trim().endsWith("</svg>")}`);
    expect(svg).toContain("</svg>");
  });
  const p = await osm.person();
  await osm.step("Страница общины", () => p.goto(path), { page: p });
  const narrator = `Пример Общинный ${Date.now().toString(36)}`;
  let token = "";
  await osm.step("Человек начинает книгу", async () => {
    token = await begin(osm, p, path, osm.email("obshina"), narrator);
  }, { page: p });
  const prices = async (tok: string, w: Page) => {
    const out: string[] = [];
    for (const plan of ["digital-2", "print-1", "gift-1", "set-1"]) {
      const r = await w.goto(`/checkout/${tok}?plan=${plan}`);
      const el = w.getByTestId("checkout-total");
      out.push(`${plan}: ${r?.status() === 200 && (await el.count()) ? (await el.innerText()).replace(/\s+/g, " ") : `— (${r?.status()})`}`);
    }
    return out.join("; ");
  };
  await osm.check("7-54 Цены по ссылке общины", async () => {
    osm.note(await prices(token, p));
    await p.goto(`/checkout/${token}?plan=digital-2`);
    await expect(p.getByTestId("checkout-total")).toHaveText(kzt(12_665));
  }, { page: p });
  await osm.check("7-54 Выбор плана", () => p.goto(`/checkout/${token}/plan`), { page: p });
  await osm.check("7-52 Центр видит только число", async () => {
    await page.goto("/center/links?tab=community");
    await expect(page.getByTestId("community-count")).toHaveAttribute("data-n", "1");
    await expect(page.locator("main")).not.toContainText("Общинный");
  });
  await osm.check("7-53 «Выпустить новую ссылку»: старая не работает", async () => {
    await confirm(page, "community-new").catch(async () => page.getByTestId("community-new").first().click());
    await expect(page.getByTestId("links-note")).toBeVisible();
    const fresh = await link();
    expect(fresh).not.toBe(path);
    const x = await osm.person();
    await x.goto(path);
    await expect(x.getByTestId("link-gone")).toBeVisible();
    await x.goto(fresh);
    await expect(x.getByTestId("link-community")).toBeVisible();
    path = fresh;
  });
  await osm.check("7-53 «Выключить ссылку»: скидка начатой книги остаётся", async () => {
    await confirm(page, "community-off").catch(async () => page.getByTestId("community-off").first().click());
    await expect(page.getByTestId("links-note")).toBeVisible();
    const x = await osm.person();
    await x.goto(path);
    await expect(x.getByTestId("link-gone")).toBeVisible();
    await p.goto(`/checkout/${token}?plan=digital-2`);
    await expect(p.getByTestId("checkout-total")).toHaveText(kzt(12_665));
  });
  await osm.check("7-54 Книга, переданная центром: цены", async () => {
    const t = await tablet(osm, c.org, "balance");
    const id = await bookFromTablet(t.ctx.request, "Пример Переданный", LATER);
    await ready(id);
    await page.goto(`/center/books/${id}/handover`);
    await page.getByTestId("hand-make-tablet").click();
    await expect(page.getByTestId("hand-live")).toBeVisible();
    const o = await osm.person();
    await o.goto(await takeUrl(osm, c.org));
    await enter(osm, o, osm.email("owner"));
    await o.getByTestId("take-go").click();
    await expect(o.getByTestId("take-show").or(o.getByTestId("take-open")).first()).toBeVisible();
    await osm.step("7-67 Книга теперь у семьи", async () => undefined, { page: o });
    await o.goto(`/account/books/${id}`);
    await osm.step("Книга центра в «Моих книгах»", async () => undefined, { page: o });
    const buy = o.locator('a[href^="/checkout/"]').first();
    osm.note(`ссылок на оплату в кабинете: ${await o.locator('a[href*="/checkout"]').count()}`);
    if (await buy.count()) {
      const tok = (await buy.getAttribute("href"))!.split("/")[2]!.split("?")[0]!;
      osm.secret(tok);
      osm.note(`с центром: ${await prices(tok, o)}`);
      await o.goto(`/account/books/${id}`);
      await o.getByTestId("center-detach").locator("summary").click();
      await o.getByTestId("center-detach-yes").click();
      await expect(o.getByTestId("center-detach")).toHaveCount(0);
      osm.note(`после отвязки: ${await prices(tok, o)}`);
    }
  });
});

osmotr("7-44, 7-104 Освободить книгу; уборка получателей", { role: "руководитель, система" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Освободить");
  const t = await tablet(osm, c.org, "balance");
  await grant(c.org, "book", 5);
  const old = await bookFromTablet(t.ctx.request, "Пример Забытов", LATER);
  const young = await bookFromTablet(t.ctx.request, "Пример Новый", LATER);
  const told = await bookFromTablet(t.ctx.request, "Пример Рассказавший", LATER);
  await ready(told, ["childhood"]);
  await must("старые", db().from("org_books").update({ created_at: ago(31 * DAY) }).in("family_id", [old, told]));
  await osm.check("Кнопка только у старой книги без первой главы", async () => {
    await page.goto("/center/balance");
    osm.note((await page.getByTestId("balance-waiting").innerText()).replace(/\s+/g, " ").slice(0, 400));
    osm.note(`книги: старая № ${String((await bookRow(old))?.number)}, новая № ${String((await bookRow(young))?.number)}, с главой № ${String((await bookRow(told))?.number)}`);
  });
  await osm.check("«Освободить книгу» → «Да, освободить книгу»", async () => {
    const li = page.getByTestId("balance-waiting").locator("li", { has: page.locator("summary") }).first();
    await li.locator("summary").click();
    await li.locator("form button[type=submit]").click();
    await expect.poll(async () => (await units(c.org))[0], { timeout: 15_000 }).toBe(3);
    await expect(page.getByTestId("balance-waiting")).toHaveCount(0);
    osm.note(`баланс ${(await units(c.org)).join("/")}, ответ ${new URL(page.url()).search}`);
    expect((await units(c.org))[0]).toBe(3);
  });
  await osm.check("7-104 Получатель подарка стёрт через 90 дней после отзыва", async () => {
    await gift(osm, page, "Пример Стёртый");
    const li = page.getByTestId("gift-list").locator("li", { hasText: "Пример Стёртый" });
    await li.locator("summary").click();
    await li.locator("form button[type=submit]").click();
    await expect(li).toHaveAttribute("data-gift", "revoked");
    await must("давно", db().from("org_links").update({ revoked_at: ago(91 * DAY), created_at: ago(120 * DAY) }).eq("org_id", c.org).eq("kind", "gift"));
    osm.note(JSON.stringify(await runJob(page, "centers.elders")));
    await page.goto("/center/links");
    await expect(page.locator("main")).not.toContainText("Пример Стёртый");
  });
});

osmotr("7-79, 7-80, 7-81 Допы книги центра", { role: "руководитель, сотрудник" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Допы");
  const t = await tablet(osm, c.org, "balance");
  for (const [u, n] of [["book", 3], ["audio", 1], ["tale", 1], ["lang", 1]] as const) await grant(c.org, u, n);
  const early = await bookFromTablet(t.ctx.request, "Пример Ранний", LATER);
  const id = await bookFromTablet(t.ctx.request, "Пример Допов", LATER);
  await whole(id);
  await osm.check("Книга без глав: доп недоступен", () => page.goto(`/center/books/${early}/extras/audio`));
  await osm.check("Карточка готовой книги", () => page.goto(`/center/books/${id}`));
  await osm.check("Аудиокнига: добавить один раз", async () => {
    await page.goto(`/center/books/${id}/extras/audio`);
    await page.getByTestId("extra-go").dblclick({ timeout: 10_000 });
    await expect(page.getByTestId("extra-note")).toBeVisible();
    osm.note(`баланс аудио ${(await units(c.org, "audio")).join("/")}`);
    expect((await units(c.org, "audio"))[0]).toBe(0);
  });
  await osm.check("7-81 Аудиокнига: проверки перед озвучкой", async () => {
    await page.goto(`/center/books/${id}/extras/audio`);
    await expect(page.getByTestId("extra-audio")).toBeVisible();
    osm.note((await page.getByTestId("extra-audio").innerText()).replace(/\s+/g, " ").slice(0, 500));
  });
  await osm.check("Сказка: добавить", async () => {
    await page.goto(`/center/books/${id}/extras/tale`);
    if (await page.getByTestId("extra-go").count()) await page.getByTestId("extra-go").click();
    await page.waitForTimeout(2000);
    osm.note(`баланс сказок ${(await units(c.org, "tale")).join("/")}`);
  });
  await osm.check("Язык: список и согласие", async () => {
    await page.goto(`/center/books/${id}/extras/lang`);
    await page.locator("[data-testid=extra-lang-list] a").first().click({ timeout: 10_000 });
    await expect(page.getByTestId("extra-consent")).toBeVisible();
  });
  await osm.check("Язык: без галочки согласия", async () => {
    await page.getByTestId("extra-go").click({ timeout: 10_000 });
    await page.waitForTimeout(1000);
    expect((await units(c.org, "lang"))[0]).toBe(1);
  });
  const s = await osm.person();
  await join(osm, s, c.org, "staff");
  await osm.check("7-81 Сотрудник: доп без траты баланса", async () => {
    await s.goto(`/center/books/${id}/extras/lang`);
    osm.note((await s.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 300));
    await expect(s.getByTestId("extra-go")).toHaveCount(0);
  }, { page: s });
});
