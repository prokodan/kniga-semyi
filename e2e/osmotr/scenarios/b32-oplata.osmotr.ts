// Б3-2: оплата в плохих условиях (область 11) и скидка с зачётом Рода (4-45…4-48).
import type { Page } from "@playwright/test";
import { promoHash } from "@/lib/payments/promo/core";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { E2E_ENV } from "../../env";
import { openPromo } from "../../plan-shop";
import { skipWelcome } from "../../support";
import { FEDOR, nashi, priglasit, prishla, put, zapros } from "../b32-rod";
import { ANGL, admin, db, eshche, glava, must, rows, setEst, setiNet, skazano, ushlo, vidno, vladelec, type Kniga } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";

const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);
type Zakaz = { id: string; amount_kzt: number; status: string; discount_rule: string | null; items: { sku: string }[] };
const zakazy = (id: string) => rows<Zakaz>("заказы", db().from("orders").select("id,amount_kzt,status,discount_rule,items").eq("family_id", id).order("created_at"));
const oplachennye = async (id: string) => (await zakazy(id)).filter((o) => o.status === "paid");
const naOplatu = async (page: Page, token: string, q = "plan=digital-2") => {
  await page.goto(`/checkout/${token}?${q}`);
  await expect(page.getByTestId("checkout-pay")).toBeEnabled();
};
const kupit = async (page: Page, b: Kniga, sum?: number) => {
  await naOplatu(page, b.token);
  if (sum) await expect(page.getByTestId("checkout-total")).toHaveText(kzt(sum));
  const n = (await oplachennye(b.id)).length;
  await page.getByTestId("checkout-pay").click();
  await page.waitForURL(/\/f\/[^/?]+\?paid=1/);
  const all = await oplachennye(b.id);
  expect(all).toHaveLength(n + 1);
  if (sum) expect(all.at(-1)!.amount_kzt).toBe(sum);
};
const poznakomlen = async (page: Page, token: string) => {
  await skipWelcome(page, token);
};
/** 12 готовых историй из четырёх разделов — порог сказки */
const istorii = async (id: string) => {
  const [st] = await rows<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", id));
  const list = ["childhood", "traditions", "work_love", "hardship"].flatMap((block) => [1, 2, 3].map((n) => ({ block, question_id: `${block}-0${n}`, n })));
  await must("истории", db().from("stories").insert(list.map((s) => ({ family_id: id, storyteller_id: st!.id, block: s.block, question_id: s.question_id, transcript: "Летом мы ходили на реку, а зимой катались на санках.", text_ru: "Летом мы ходили на реку, а зимой катались на санках.", title: `История ${s.n}`, status: "ready", duration_sec: 120 }))));
};
const podarok = async () => {
  const [c] = await rows<{ id: string }>("подарок", db().from("promo_campaigns").insert({ kind: "gift", title: "Б3-2 подарок", discount_kind: "free", gift_sku: "book.digital.standard", max_uses: 1, created_by: "e2e" }).select("id"));
  const code = `B32-${crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;
  await must("код подарка", db().from("promo_codes").insert({ campaign_id: c!.id, code_hash: promoHash(E2E_ENV.AUTH_PEPPER, code), max_uses: 1 }));
  return code;
};
const knigaVladeltsa = (osm: Osm, page: Page, what: string) => osm.step("Книга владельца", async () => {
  const b = await vladelec(osm, { what, narrator: "Анна", page });
  await poznakomlen(page, b.token);
  return b;
}, { shot: false });

osmotr("Нет сети и двойное нажатие: язык, аудиокнига, сказка, подарок", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const b = await knigaVladeltsa(osm, page, "оплата");
  await istorii(b.id);
  const code = await podarok();
  osm.secret(code);
  const podarochny = await eshche(osm, { what: "подарок", narrator: "Мария", page, email: b.email });
  const T = b.token;
  const bezSeti = (nomer: string, chto: string, open: () => Promise<void>, press: (dva: boolean) => Promise<void>, gotovo: () => Promise<void>, sku: string, id = b.id) => async () => {
    await osm.check(`11-08 ${chto}: без сети «Оплатить» — «Нет связи» по-русски`, async () => {
      await open();
      await setiNet(page);
      await press(false);
      await page.waitForTimeout(1_500);
      await skazano(page, osm);
    });
    await setEst(page);
    await osm.step(`${nomer} ${chto}: двойное нажатие — готово`, async () => {
      await open();
      await press(true);
      await gotovo();
    });
    await osm.check(`${nomer} ${chto}: заказ один`, async () => {
      await page.waitForTimeout(1_500);
      const z = (await zakazy(id)).filter((o) => o.items.some((i) => i.sku.startsWith(sku)));
      osm.note(z.map((o) => `${o.status} ${o.amount_kzt}`).join(", ") || "заказа нет");
      expect(z.filter((o) => o.status === "paid")).toHaveLength(1);
      expect(z).toHaveLength(1);
    }, { shot: false });
  };
  const nazhat = (id: string) => async (dva: boolean) => {
    const k = page.getByTestId(id);
    await expect(k).toBeEnabled();
    if (dva) await k.dblclick();
    else await k.click();
  };
  await bezSeti("11-27", "Книга", () => naOplatu(page, T), nazhat("checkout-pay"), () => page.waitForURL(/\/f\/[^/?]+\?paid=1/), "")();
  // до языка: пока главы переводятся, сказка закрыта (#1944)
  await bezSeti("11-28", "Сказка", async () => void (await page.goto(`/checkout/${T}/plan`)), nazhat("tale-buy"), () => page.waitForURL(/tale=ok/), "extra.tale")();
  await osm.check("11-28 Сказка написана", async () => {
    await page.goto(`/extras/${T}/tale2`);
    await page.getByRole("button", { name: "Написать сказку" }).click();
    await expect(page.getByAltText("Обложка сказки")).toBeVisible({ timeout: 90_000 });
    await expect(page.getByText(/Рисуем картинки/)).toHaveCount(0, { timeout: 90_000 });
  });
  await osm.check("11-28 «Написать заново» дважды: лимит потрачен один раз", async () => {
    let n = 0;
    page.on("request", (r) => {
      if (r.method() === "POST" && r.url().includes("/api/extras/tale")) n++;
    });
    await page.getByRole("button", { name: "Написать заново" }).click();
    await page.getByRole("button", { name: "Да, написать заново" }).dblclick();
    await page.waitForTimeout(3_000);
    await expect(page.getByAltText("Обложка сказки")).toBeVisible({ timeout: 90_000 });
    await expect(page.getByText(/окончательн/i).first()).toBeVisible({ timeout: 90_000 });
    osm.note(`запросов: ${n}`);
    expect((await vidno(page, ANGL)).length).toBe(0);
  });
  await bezSeti("11-27", "Язык", async () => {
    await page.goto(`/checkout/${T}/lang?add=kk`);
    await page.getByRole("checkbox").last().check();
  }, nazhat("lang-pay"), () => expect(page.getByRole("link", { name: /К книге|В книгу/ }).first()).toBeVisible(), "extra.lang")();
  await bezSeti("11-27", "Аудиокнига", async () => void (await page.goto(`/checkout/${T}/audiobook?add=base&lang=ru`)), nazhat("audiobook-pay"), () => expect(page.getByTestId("audiobook-done")).toBeVisible(), "extra.audiobook")();
  await bezSeti("11-29", "Подарок", async () => {
    await page.goto(`/checkout/${podarochny.token}/gift`);
    await page.locator("#gift-code").fill(code);
    await page.getByTestId("gift-check").click();
    await expect(page.getByTestId("gift-preview")).toBeVisible();
  }, nazhat("gift-activate"), () => expect(page.getByTestId("gift-done")).toBeVisible(), "", podarochny.id)();
  await osm.check("11-29 Подарок: заказ на 0 ₸", async () => {
    expect((await oplachennye(podarochny.id)).map((o) => o.amount_kzt)).toEqual([0]);
  }, { shot: false });
  await osm.check("11-29 Чужой код второй раз: понятный отказ", async () => {
    await page.goto(`/checkout/${T}/gift`);
    await page.locator("#gift-code").fill(code);
    await page.getByTestId("gift-check").click();
    await expect(page.locator("main").getByRole("alert")).toBeVisible();
    osm.note(await page.locator("main").getByRole("alert").innerText());
  });
  await osm.check("11-08 «Мои заказы»: по одной строке на покупку", async () => {
    await page.goto("/account/orders");
    osm.note(`оплачено заказов: ${(await oplachennye(b.id)).length}`);
  });
});

osmotr("Оплата: закрыли вкладку, ответ потерян, «Назад»", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await knigaVladeltsa(osm, page, "вкладка");
  await osm.step("11-21 Открыли оплату и закрыли вкладку", async () => {
    const w = await page.context().newPage();
    await naOplatu(w, b.token);
    await w.close();
    expect((await zakazy(b.id)).filter((o) => o.status === "paid")).toHaveLength(0);
    osm.note(`заказов после закрытия: ${(await zakazy(b.id)).length}`);
  }, { shot: false });
  await osm.step("11-21 Вернулись: оплатить можно", () => naOplatu(page, b.token));
  await osm.check("11-09 Ответ оплаты потерян: на экране понятно", async () => {
    // заказ на сервере оформлен, ответ до телефона не дошёл
    await page.route("**/api/checkout", async (r) => {
      await r.fetch();
      await r.abort("internetdisconnected");
    }, { times: 1 });
    await page.getByTestId("checkout-pay").click();
    await page.waitForTimeout(3_000);
    await skazano(page, osm);
  });
  await osm.step("11-09 Нажали «Оплатить» ещё раз: заказ тот же", async () => {
    if (!/paid=1/.test(page.url())) await page.getByTestId("checkout-pay").click();
    await page.waitForURL(/\/f\/[^/?]+\?paid=1/);
  });
  await osm.check("11-09 11-21 Один заказ, одно списание", async () => {
    const z = await zakazy(b.id);
    osm.note(z.map((o) => `${o.status} ${o.amount_kzt}`).join(", "));
    expect(z).toHaveLength(1);
  }, { shot: false });
  await osm.check("11-37 «Назад» после оплаты: видно, что оплачено", async () => {
    await page.goBack();
    await page.waitForTimeout(2_500);
    const k = page.getByTestId("checkout-pay");
    osm.note(`кнопка «Оплатить»: ${(await k.count()) ? "есть" : "нет"}; ${(await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 200)}`);
    if ((await k.count()) && (await k.isEnabled())) {
      await k.click();
      await page.waitForTimeout(3_000);
    }
    expect(await oplachennye(b.id)).toHaveLength(1);
  });
  await osm.check("11-37 Экран оплаты оплаченной книги", async () => {
    await page.goto(`/checkout/${b.token}?plan=digital-2`);
    await page.waitForTimeout(1_500);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 220));
    await expect(page.locator("main")).toContainText(/оплачен|уже|ваш тариф/i);
  });
});

osmotr("Две вкладки оплаты: скидка занята", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const a = await knigaVladeltsa(osm, page, "первая");
  await kupit(page, a);
  const [b, c] = await osm.step("Ещё две книги", async () => [await eshche(osm, { what: "вторая", narrator: "Пётр", page, email: a.email }), await eshche(osm, { what: "третья", narrator: "Мария", page, email: a.email })] as const, { shot: false });
  const w = await page.context().newPage();
  await osm.step("11-56 У обеих скидка на вторую книгу", async () => {
    await naOplatu(page, b.token);
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(11_920));
    await naOplatu(w, c.token);
    await expect(w.getByTestId("checkout-total")).toHaveText(kzt(11_920));
  });
  await osm.step("11-56 Первую вкладку оплатили", async () => {
    await page.getByTestId("checkout-pay").click();
    await page.waitForURL(/paid=1/);
  });
  await osm.check("11-56 Вторая: «Цена изменилась», ничего не списано", async () => {
    await w.getByTestId("checkout-pay").click();
    await expect(w.getByTestId("price-changed")).toBeVisible();
    osm.note((await w.getByTestId("price-changed").innerText()).replace(/\s+/g, " "));
    await expect(w.getByTestId("checkout-total")).toHaveText(kzt(14_900));
    expect(await oplachennye(c.id)).toHaveLength(0);
  }, { page: w });
  await osm.check("11-56 Согласились: списано ровно 14 900 ₸ один раз", async () => {
    await w.getByTestId("checkout-pay").click();
    await w.waitForURL(/paid=1/);
    expect((await oplachennye(c.id)).map((o) => o.amount_kzt)).toEqual([14_900]);
  }, { page: w });
});

osmotr("Закрыли вкладку: аудиокнига и сказка собираются", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await knigaVladeltsa(osm, page, "сборка");
  await kupit(page, b);
  await istorii(b.id);
  await osm.step("11-22 Сказка куплена, начали писать и закрыли вкладку", async () => {
    await page.goto(`/checkout/${b.token}/plan`);
    await page.getByTestId("tale-buy").click();
    await page.waitForURL(/tale=ok/);
    const w = await page.context().newPage();
    await w.goto(`/extras/${b.token}/tale2`);
    await w.getByRole("button", { name: "Написать сказку" }).click();
    await w.waitForTimeout(1_200);
    await w.close({ runBeforeUnload: false });
  });
  await osm.check("11-22 Вернулись: сказка готова или видно, на каком шаге", async () => {
    await page.waitForTimeout(20_000);
    await page.goto(`/extras/${b.token}/tale2`);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 260));
    await expect(page.getByText(/Рисуем|Пишем|Можно переписать|1 \/ 10|Обложка/).or(page.getByAltText("Обложка сказки")).first()).toBeVisible({ timeout: 60_000 });
  });
  await osm.check("11-22 Второй раз денег не берут", async () => {
    await page.goto(`/checkout/${b.token}/plan`);
    await expect(page.getByTestId("tale-buy")).toHaveCount(0);
    expect((await oplachennye(b.id)).filter((o) => o.items.some((i) => i.sku.startsWith("extra.tale")))).toHaveLength(1);
  });
  await glava(b.id);
  await osm.step("11-22 Аудиокнига куплена", async () => {
    await page.goto(`/checkout/${b.token}/audiobook?add=base&lang=ru`);
    await page.getByTestId("audiobook-pay").click();
    await expect(page.getByTestId("audiobook-done")).toBeVisible();
  });
  await osm.check("11-22 Страница аудиокниги: видно, что дальше", async () => {
    const w = await page.context().newPage();
    await w.goto(`/f/${b.token}/audiobook`);
    await w.waitForTimeout(1_000);
    await w.close({ runBeforeUnload: false });
    await page.goto(`/f/${b.token}/audiobook`);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 300));
    await expect(page.locator("main")).not.toContainText(/6\s900/);
  });
});

osmotr("Двойная сборка PDF", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await knigaVladeltsa(osm, page, "сборка PDF");
  await kupit(page, b);
  await glava(b.id);
  await osm.step("11-30 Двойное нажатие сборки", async () => {
    await page.goto(`/book/${b.token}`);
    // steps_forward: первый PDF собирается сам, как только открыли страницу, — тогда нажимать нечего
    const knopka = page.getByRole("button", { name: /Собрать/ }).first();
    const gotovo = page.getByRole("link", { name: /Открыть/ }).first();
    const sama = page.getByRole("progressbar").or(gotovo);
    await expect(knopka.or(sama).first()).toBeVisible({ timeout: 30_000 });
    if (await knopka.isVisible()) await knopka.dblclick();
    else osm.note("собирается сама, кнопки «Собрать» нет");
    await expect(gotovo).toBeVisible({ timeout: 180_000 });
  });
  await osm.check("11-30 Второе устройство тоже нажало: «уже собирается», файл один", async () => {
    const h = { "x-family-token": b.token };
    const [x, y] = await Promise.all([page.request.post(`/api/books/${b.id}/build`, { headers: h, data: {} }), page.request.post(`/api/books/${b.id}/build`, { headers: h, data: {} })]);
    const body = await Promise.all([x, y].map(async (r) => ((await r.json().catch(() => ({}))) as { message?: string }).message ?? "без слов"));
    osm.note(`ответы: ${x.status()} ${body[0]} · ${y.status()} ${body[1]}`);
    await page.reload();
    await expect(page.getByRole("link", { name: /Открыть/ }).first()).toBeVisible({ timeout: 180_000 });
    await osm.pdf((await page.getByRole("link", { name: /Открыть/ }).first().getAttribute("href"))!);
  });
  const tree = page.getByTestId("family-tree-pdf");
  await osm.check("11-30 PDF с древом: двойное нажатие", async () => {
    if (!(await tree.count())) return osm.note("галочки «с древом» у книги без древа нет");
    await tree.check();
    await page.getByRole("button", { name: /Собрать/ }).last().dblclick();
    await page.waitForTimeout(25_000);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(-260));
  });
});

const priglashenie = async (osm: Osm, page: Page, guest: Page, platit = true) => {
  const h = await osm.step("Пригласившая семья", () => vladelec(osm, { what: "хозяева", page, src: ownBook("grandmother"), who: "hozyain" }), { shot: false });
  await skipWelcome(page, h.token);
  if (platit) await kupit(page, h, 14_900);
  const link = await osm.step("Приглашение", () => priglasit(osm, page, h, FEDOR), { shot: false });
  const g = await osm.step("Приглашённая семья", () => prishla(osm, guest, link, { what: "гости", src: ownBook("grandmother"), who: "gost" }), { shot: false });
  return { h, g, link };
};
const tikho = async (page: Page, h: Kniga) => {
  const html = await page.content();
  for (const s of ["Кузьмич", h.id, h.token]) expect(html, "о другой семье на оплате ни слова").not.toContain(s);
};

osmotr("Скидка Рода до и после «Да, это наши»", { role: "приглашённый", timeoutMin: 12 }, async ({ page, osm }) => {
  const p = await osm.person();
  const { h, g, link } = await priglashenie(osm, p, page);
  await osm.check("4-45 До запроса: 14 900 ₸, о скидке ни слова", async () => {
    await naOplatu(page, g.token);
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(14_900));
    await expect(page.getByTestId("rod-discount")).toHaveCount(0);
    await tikho(page, h);
  });
  await osm.check("4-45 Запрос ждёт: цена та же, сказано, что будет", async () => {
    await page.goto(put(link));
    await zapros(page);
    await expect(page.getByTestId("rod-notice")).toBeVisible();
    await naOplatu(page, g.token);
    await expect(page.getByTestId("rod-discount")).toHaveAttribute("data-state", "waiting");
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(14_900));
    osm.note((await page.getByTestId("rod-discount").innerText()).replace(/\s+/g, " "));
    await tikho(page, h);
  });
  await osm.step("4-45 «Да, это наши», пока экран открыт: новая сумма", async () => {
    await nashi(p);
    await page.getByTestId("checkout-pay").click();
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(11_920));
    await expect(page.getByTestId("rod-discount")).toHaveAttribute("data-state", "on");
    expect(await oplachennye(g.id)).toHaveLength(0);
  });
  await osm.check("4-45 «Тариф и покупки»: −20 %", async () => {
    await page.goto(`/checkout/${g.token}/plan`);
    await expect(page.locator("main")).toContainText(kzt(11_920));
    await tikho(page, h);
  });
  await osm.step("4-45 Оплачено ровно 11 920 ₸", () => kupit(page, g, 11_920));
  await osm.check("4-45 Второй раз скидки нет", async () => {
    await page.goto(`/checkout/${g.token}/plan`);
    await expect(page.getByTestId("shop-row").first()).toBeVisible();
    await expect(page.getByTestId("rod-discount")).toHaveCount(0);
    await expect(page.getByTestId("rod-credit")).toHaveCount(0);
  });
  await osm.check("4-48 Пригласившим для второй книги: обычная скидка на вторую книгу, о Роде ни слова", async () => {
    const v = await eshche(osm, { what: "вторая хозяев", narrator: "Пётр", page: p, email: h.email });
    await naOplatu(p, v.token);
    osm.note(`итог: ${await p.getByTestId("checkout-total").innerText()}`);
    await expect(p.getByTestId("rod-discount")).toHaveCount(0);
    expect(await vidno(p, /(^|[^а-яё])род[ауе]?([^а-яё]|$)/)).toEqual([]);
  }, { page: p });
});

osmotr("Зачёт Рода: ждёт, тратится, возврат, брошенная оплата", { role: "приглашённый", timeoutMin: 14 }, async ({ page, osm }) => {
  const p = await osm.person();
  const { h, g } = await priglashenie(osm, p, page);
  await osm.step("4-46 Книга оплачена до ответа, потом «Да, это наши»", async () => {
    await zapros(page);
    await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "sent");
    await kupit(page, g, 14_900);
    await nashi(p);
  });
  const audio = page.locator('[data-testid="shop-row"][data-row="audiobook-base-ru"]');
  await osm.check("4-46 Зачёт 2 980 ₸ ждёт сборки книги", async () => {
    await page.goto(`/checkout/${g.token}/plan`);
    await expect(page.getByTestId("rod-credit")).toHaveAttribute("data-state", "pending");
    await expect(page.getByTestId("rod-credit")).toContainText(kzt(2_980));
    await expect(audio).toContainText(kzt(6_900));
    await tikho(page, h);
  });
  await must("книга собрана", db().from("books").insert({ family_id: g.id, title: osm.bookName("гости"), status: "ready", built_at: new Date().toISOString() }));
  await osm.check("4-46 Книга собрана: аудиокнига и печать с зачётом", async () => {
    await page.goto(`/checkout/${g.token}/plan`);
    await expect(page.getByTestId("rod-credit")).toHaveAttribute("data-state", "active");
    await expect(audio).toContainText(kzt(3_920));
  });
  await osm.check("4-46 Печать: зачёт отдельной строкой", async () => {
    await naOplatu(page, g.token, "plan=print-1");
    await expect(page.getByTestId("rod-credit-line")).toContainText(kzt(2_980));
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(39_900 - 14_900 - 2_980));
  });
  await osm.check("4-47 Бросили оплату печати: у другой покупки зачёт держится полчаса", async () => {
    await page.goto(`/checkout/${g.token}/audiobook?add=base&lang=ru`);
    osm.note(`аудиокнига: ${(await page.getByTestId("audiobook-pay").innerText()).trim()}; заказы: ${(await zakazy(g.id)).map((o) => `${o.status} ${o.amount_kzt}`).join(", ")}`);
  });
  await osm.step("4-46 Аудиокнига: списано 3 920 ₸", async () => {
    await page.goto(`/checkout/${g.token}/audiobook?add=base&lang=ru`);
    await expect(page.getByTestId("audiobook-pay")).toContainText(kzt(3_920));
    await page.getByTestId("audiobook-pay").click();
    await expect(page.getByTestId("audiobook-done")).toBeVisible();
    const z = (await oplachennye(g.id)).at(-1)!;
    expect([z.amount_kzt, z.discount_rule]).toEqual([3_920, "rod_credit"]);
  });
  await osm.check("4-46 Зачёт потрачен: печать по обычной цене", async () => {
    await naOplatu(page, g.token, "plan=print-1");
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(39_900 - 14_900));
    await expect(page.getByTestId("rod-credit-line")).toHaveCount(0);
  });
});

osmotr("Зачёт Рода и заявка на возврат", { role: "приглашённый", timeoutMin: 12 }, async ({ page, osm }) => {
  const p = await osm.person();
  const { g } = await priglashenie(osm, p, page);
  await osm.step("4-47 Зачёт есть, книга собрана", async () => {
    await zapros(page);
    await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "sent");
    await kupit(page, g, 14_900);
    await nashi(p);
    await must("книга собрана", db().from("books").insert({ family_id: g.id, title: osm.bookName("гости"), status: "ready", built_at: new Date().toISOString() }));
    await page.goto(`/checkout/${g.token}/plan`);
    await expect(page.getByTestId("rod-credit")).toHaveAttribute("data-state", "active");
  });
  await osm.check("4-47 Попросили вернуть деньги: зачётом платить нельзя, сказано почему", async () => {
    await page.goto(`/account/books/${g.id}`);
    await page.getByTestId("refund-open").click();
    await page.getByTestId("refund-reason").selectOption({ index: 1 });
    await page.getByTestId("refund-send").click();
    await expect(page.getByTestId("refund-requested")).toBeVisible();
    await page.goto(`/checkout/${g.token}/plan`);
    const n = page.getByTestId("rod-credit");
    osm.note((await n.count()) ? `${await n.getAttribute("data-state")}: ${(await n.innerText()).replace(/\s+/g, " ")}` : "о зачёте ни слова");
    await expect(n).toBeVisible();
    await expect(n).not.toHaveAttribute("data-state", "active");
  });
  await osm.check("4-47 Доп дешевле зачёта: «Платить ничего не нужно»", async () => {
    await must("заявка закрыта", db().from("orders").update({ refund_requested_at: null, refund_request_reason: null }).eq("family_id", g.id));
    await page.goto(`/checkout/${g.token}/lang?add=kk`);
    osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 420));
  });
});

osmotr("Письмо с промокодом", { role: "команда", timeoutMin: 8 }, async ({ page, osm }) => {
  const komu = osm.email("promo");
  let code = "";
  await osm.step("9-53 Личный промокод на почту из админки", async () => {
    await admin(page);
    await page.goto("/admin/promo");
    const f = page.getByTestId("promo-create");
    await f.locator('input[name="kind"][value="personal"]').check();
    await f.locator('[name="title"]').fill("Б3-2 проверка письма");
    await f.locator('[name="value"]').fill("50");
    await f.locator('[name="email"]').fill(komu);
    await f.locator('button[type="submit"]').click();
    const c = page.getByTestId("promo-codes");
    await expect(c).toBeVisible();
    code = ((await c.innerText()).match(/[A-Z0-9]{4,}(?:-[A-Z0-9]{2,})*/) ?? [""])[0];
    osm.secret(code);
  }, { shot: false });
  await osm.check("9-53 Письмо promo_code ушло один раз", async () => {
    expect((await ushlo(komu)).filter((t) => t === "promo_code")).toHaveLength(1);
  }, { shot: false });
  const p = await osm.person();
  await osm.check("9-53 Код применяется к покупке: минус 50 %", async () => {
    const email = komu;
    const b = await vladelec(osm, { what: "промокод", narrator: "Анна", page: p, email });
    await naOplatu(p, b.token);
    await openPromo(p);
    await p.locator("#promo-code").fill(code);
    await p.getByTestId("promo-apply").click();
    await expect(p.getByTestId("checkout-total")).toHaveText(kzt(7_450));
  }, { page: p });
});
