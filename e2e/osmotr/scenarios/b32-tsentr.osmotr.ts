// Б3-2, область 11: кабинет центра в плохих условиях — нет сети, двойное нажатие, длинные данные, старые ссылки, двое сразу.
import { test, type Page } from "@playwright/test";
import { centerLinkToken } from "@/lib/db/token-core";
import { addMember, newCenter } from "../../centers-support";
import { bookFromTablet, pairTablet } from "../../centers-books-support";
import { E2E_ENV, holdScripts } from "../../support";
import { settle } from "../b33";
import { ANGL, db, must, rows, setEst, setiNet, vidno } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";

const proshlo = () => new Date(Date.now() - 60_000).toISOString();
const slova = async (page: Page, osm: Osm) => osm.note((await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 260));
const tsentr = async (osm: Osm, page: Page, name: string) => {
  const boss = osm.email("boss");
  await osm.step("Руководитель входит", () => osm.login(boss, page), { page, shot: false });
  const org = await newCenter(name);
  await addMember(org, boss, "manager");
  await must("баланс", db().from("org_balance").upsert({ org_id: org, unit: "book", available: 4, held: 0 }));
  return org;
};
const skolko = async (t: string, org: string) => (await rows(t, db().from(t).select("id").eq("org_id", org))).length;

osmotr("Центр: формы без сети и дважды", { role: "руководитель центра", timeoutMin: 12 }, async ({ page, osm }) => {
  const org = await tsentr(osm, page, `Б3-2 Дом культуры ${osm.device}`);
  const forma = async (chto: string, open: () => Promise<void>, knopka: () => ReturnType<Page["locator"]>, tab: string) => {
    const n = await skolko(tab, org);
    await osm.check(`11-12 ${chto}: без сети понятно, что не прошло`, async () => {
      await open();
      await setiNet(page);
      await knopka().click();
      await page.waitForTimeout(4_000);
      osm.note(`адрес: ${page.url().startsWith("http") ? new URL(page.url()).pathname : page.url()}`);
      await slova(page, osm);
      expect(await vidno(page, ANGL)).toEqual([]);
      expect((await vidno(page, /связ|интернет|не получилось/i)).length, "сказано, что не прошло").toBeGreaterThan(0);
    });
    await setEst(page);
    await osm.check(`11-12 11-33 ${chto}: сеть вернулась, двойное нажатие — запись одна`, async () => {
      await open();
      await knopka().dblclick();
      await page.waitForTimeout(4_000);
      expect(await skolko(tab, org)).toBe(n + 1);
    });
  };
  await forma("Подарок", async () => {
    await page.goto("/center/links");
    await page.getByTestId("gift-form").locator("[name=name]").fill("Вымышленная Роза");
  }, () => page.getByTestId("gift-form").locator("button[type=submit]"), "org_links");
  await forma("Старейшина", async () => {
    await page.goto("/center/elders");
    await page.getByTestId("elder-form").locator("[name=name]").fill("Вымышленный Старейшина");
    await page.getByTestId("elder-form").locator("[name=agreed]").check();
  }, () => page.getByTestId("elder-form").locator("button[type=submit]"), "org_elders");
  await forma("Счёт", async () => {
    await page.goto("/center/balance/buy");
    await settle(page); // набранное до загрузки скриптов — отдельный сценарий в n1-novoe
    await page.locator("[data-item=book] input").fill("3");
    await expect(page.getByTestId("buy-go")).toBeEnabled();
  }, () => page.getByTestId("buy-go"), "org_invoices");
  await osm.check("11-48 Подарок: пустое и очень длинное имя", async () => {
    await page.goto("/center/links");
    const n = await skolko("org_links", org);
    const f = page.getByTestId("gift-form").locator("[name=name]");
    await page.getByTestId("gift-form").locator("button[type=submit]").click();
    await page.waitForTimeout(1_500);
    expect(await skolko("org_links", org)).toBe(n);
    await f.fill("Вымышленная Роза-Мария Константиновна ".repeat(8));
    osm.note(`в поле имени осталось ${(await f.inputValue()).length} знаков`);
    await page.getByTestId("gift-form").locator("button[type=submit]").click();
    await page.waitForTimeout(3_000);
  });
});

osmotr("Центр: пустая заявка, длинное название, логотип", { role: "руководитель центра", timeoutMin: 12 }, async ({ page, osm }) => {
  await osm.step("11-48 Заявка: страна", async () => {
    await page.goto("/centers/start");
    await osm.login(osm.email("zayavka"), page, "/centers/start");
    await page.getByTestId("center-start-country").locator("select[name=country]").selectOption("KZ");
    await page.getByTestId("center-start-country").getByRole("button").click();
    const sure = page.getByTestId("center-start-sure");
    await expect(sure.or(page.getByTestId("center-apply"))).toBeVisible();
    if (await sure.isVisible()) await sure.getByRole("button").click();
  });
  const f = page.getByTestId("center-apply");
  await osm.check("11-48 Заявка без полей: понятный отказ", async () => {
    await f.evaluate((e) => e.setAttribute("novalidate", ""));
    await f.locator("button[type=submit]").click();
    await expect(page.getByTestId("center-apply-error")).toBeVisible();
    osm.note(await page.getByTestId("center-apply-error").innerText());
  });
  const dlinnoe = `Б3-2 Областной ордена Дружбы народов историко-краеведческий музей и дом культуры города ${osm.device}`.padEnd(100, "ы").slice(0, 100);
  await osm.step("11-48 Название в сто знаков", async () => {
    await f.locator("[name=name]").fill(dlinnoe);
    osm.note(`в поле ${(await f.locator("[name=name]").inputValue()).length} знаков`);
    await f.locator("[name=city]").fill("Алматы");
    await f.locator("[name=contact]").fill("Вымышленная Айгуль");
    await f.locator("[name=phone]").fill("+7 700 000 00 00");
    await f.locator("button[type=submit]").click();
    await page.waitForTimeout(2_500);
    await slova(page, osm);
  });
  const p = await osm.person();
  const org = await tsentr(osm, p, dlinnoe.slice(0, 80));
  await osm.check("11-48 Логотип не картинка: понятный отказ", async () => {
    await p.goto("/center/settings/brand");
    await p.getByTestId("center-logo-form").locator("input[type=file]").setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from("это не картинка") });
    await p.getByTestId("center-logo-form").locator("button[type=submit]").click();
    await expect(p.getByTestId("center-logo-error")).toBeVisible();
    osm.note(await p.getByTestId("center-logo-error").innerText());
  }, { page: p });
  await osm.check("11-48 Приветствие с переносами сохранилось", async () => {
    await p.goto("/center/settings/brand");
    await p.getByTestId("center-brand-form").locator("[name=greeting_ru]").fill("Добро пожаловать!\nЗдесь записывают истории семей.\nРады вам.");
    await p.getByTestId("center-brand-save").click();
    await p.waitForTimeout(3_000);
    await slova(p, osm);
  }, { page: p });
  await osm.check("11-48 Длинное название в шапке кабинета", async () => {
    await p.goto("/center");
  }, { page: p });
  const k = await osm.person();
  await osm.check("11-48 Длинное название и приветствие на планшете", async () => {
    await pairTablet(k.context(), test.info().project.use.baseURL!, org);
    await k.goto("/kiosk");
    await expect(k.getByTestId("kiosk-home")).toBeVisible();
  }, { page: k });
  await osm.check("11-48 Карточка А6 с длинным названием", async () => {
    const id = await bookFromTablet(k.request, "Вымышленная Константиновна Роза-Мария Анастасия-Виктория", { plan: "later", staff: false, screen: false });
    await p.goto(`/center/books/${id}/handover`);
    await p.getByTestId("hand-make-card").click();
    await expect(p.getByTestId("hand-live")).toBeVisible();
    await osm.pdf((await p.getByTestId("hand-print").getAttribute("href"))!, p);
  }, { page: p });
});

osmotr("Центр: старые и отозванные ссылки", { role: "ссылка", timeoutMin: 12 }, async ({ page, osm }) => {
  const kab = await osm.person();
  const org = await tsentr(osm, kab, `Б3-2 Архив ${osm.device}`);
  const T = E2E_ENV.TOKEN_PEPPER;
  const smotret = async (chto: string, path: string) =>
    osm.check(`11-52 ${chto}: понятно, что ссылка не работает`, async () => {
      osm.secret(path.split("/").pop()!);
      await page.goto(path);
      await page.waitForTimeout(1_000);
      await slova(page, osm);
      expect((await vidno(page, /не работает|не действует|не найдена|неверная|устарела|закрыта|отозва|больше не|срок кода вышел/i)).length).toBeGreaterThan(0);
      expect(await page.getByRole("button", { name: /Создать книгу|Принять|Забрать/ }).count()).toBe(0);
    });
  await osm.step("Подарок, община, сотрудник, книга на передаче", async () => {
    await kab.goto("/center/links");
    await kab.getByTestId("gift-form").locator("[name=name]").fill("Вымышленная Роза");
    await kab.getByTestId("gift-form").locator("button[type=submit]").click();
    await expect(kab.getByTestId("gift-list").locator("li")).toHaveCount(1);
    await kab.goto("/center/links?tab=community");
    await kab.getByTestId("community-form").locator("button[type=submit]").click();
    await expect(kab.getByTestId("community-url")).toBeVisible();
    await kab.goto("/center/settings/people");
    const f = kab.getByTestId("people-invite");
    if (await f.count()) {
      await f.locator("[name=email]").fill(osm.email("sotrudnik"));
      await f.locator("button[type=submit]").click();
      await kab.waitForTimeout(2_000);
    }
  }, { page: kab, shot: false });
  await must("ссылки погашены", db().from("org_links").update({ revoked_at: proshlo() }).eq("org_id", org));
  await must("приглашение старое", db().from("org_invites").update({ expires_at: proshlo() }).eq("org_id", org));
  for (const l of await rows<{ id: string; kind: "gift" | "community" }>("ссылки", db().from("org_links").select("id,kind").eq("org_id", org))) {
    await smotret(l.kind === "gift" ? "Подарок отозван" : "Ссылка общины отозвана", `/${l.kind}/${centerLinkToken(T, l.kind === "gift" ? "center-gift" : "center-community", l.id)}`);
  }
  const inv = await rows<{ id: string }>("приглашения", db().from("org_invites").select("id").eq("org_id", org));
  if (inv[0]) await smotret("Приглашение сотрудника истекло", `/center/join/${centerLinkToken(T, "center-invite", inv[0].id)}`);
  else osm.note("приглашение сотрудника не создалось");
  await pairTablet(kab.context(), test.info().project.use.baseURL!, org);
  const id = await bookFromTablet(kab.request, "Вымышленная Вера", { plan: "later", staff: false, screen: false });
  const peredacha = () => rows<{ id: string; status: string }>("передачи", db().from("org_handovers").select("id,status").eq("org_id", org).order("created_at", { ascending: false }));
  await osm.step("11-52 Карточка «забрать книгу», потом новая", async () => {
    await kab.goto(`/center/books/${id}/handover`);
    await kab.getByTestId("hand-make-card").click();
    await expect(kab.getByTestId("hand-live")).toBeVisible();
  }, { page: kab });
  const staraya = (await peredacha())[0]!.id;
  await osm.check("11-52 Старый QR гаснет после нового", async () => {
    await kab.getByTestId("hand-revoke").locator("summary").click();
    await kab.getByTestId("hand-revoke").getByRole("button").click();
    await expect(kab.getByTestId("hand-note")).toHaveAttribute("data-note", "revoked");
    await kab.getByTestId("hand-make-card").click();
    await expect(kab.getByTestId("hand-live")).toBeVisible();
  }, { page: kab, shot: false });
  await smotret("Старая карточка «забрать книгу»", `/take/${centerLinkToken(T, "center-take", staraya)}`);
  const novaya = (await peredacha())[0]!.id;
  await must("срок вышел", db().from("org_handovers").update({ expires_at: proshlo() }).eq("id", novaya));
  await smotret("Срок карточки вышел", `/take/${centerLinkToken(T, "center-take", novaya)}`);
  await smotret("Проверка текстов: чужая ссылка", `/review/${"a".repeat(64)}`);
});

osmotr("Двое берут одну книгу и один подарок", { role: "семьи", timeoutMin: 12 }, async ({ page, osm }) => {
  const kab = await osm.person();
  const org = await tsentr(osm, kab, `Б3-2 Музей ${osm.device}`);
  const vtoroy = await osm.person();
  await pairTablet(kab.context(), test.info().project.use.baseURL!, org);
  await must("платный", db().from("orgs").update({ billing: "balance" }).eq("id", org));
  const id = await bookFromTablet(kab.request, "Вымышленный Марк", { plan: "later", staff: false, screen: false });
  await kab.goto(`/center/books/${id}/handover`);
  await kab.getByTestId("hand-make-card").click();
  await expect(kab.getByTestId("hand-live")).toBeVisible();
  const [h] = await rows<{ id: string }>("передача", db().from("org_handovers").select("id").eq("org_id", org));
  const take = `/take/${centerLinkToken(E2E_ENV.TOKEN_PEPPER, "center-take", h!.id)}`;
  osm.secret(take.split("/").pop()!);
  await osm.step("11-57 Двое открыли одну карточку", async () => {
    for (const [p, who, name] of [[page, "pervyy", "Вымышленный Внук"], [vtoroy, "vtoroy", "Вымышленная Внучка"]] as const) {
      await osm.login(osm.email(who), p, take);
      await p.goto(take);
      await p.getByTestId("take-name").fill(name);
    }
  });
  await osm.check("11-57 Нажали одновременно: забирает один", async () => {
    await Promise.all([page.getByTestId("take-go").click(), vtoroy.getByTestId("take-go").click()]);
    await page.waitForTimeout(4_000);
    const a = await page.getByTestId("take-waiting").count();
    const b = await vtoroy.getByTestId("take-waiting").count();
    osm.note(`ждут ответа: первый ${a}, второй ${b}`);
    await slova(a ? vtoroy : page, osm);
    expect(a + b).toBe(1);
  });
  await osm.check("11-57 Второму: «Книгу уже забирают»", async () => {
    const p = (await page.getByTestId("take-waiting").count()) ? vtoroy : page;
    await p.goto(take);
    await expect(p.getByTestId("take-busy")).toBeVisible();
  }, { page: vtoroy });
  await osm.step("Подарок", async () => {
    await kab.goto("/center/links");
    await kab.getByTestId("gift-form").locator("[name=name]").fill("Вымышленная Роза");
    await kab.getByTestId("gift-form").locator("button[type=submit]").click();
    await expect(kab.getByTestId("gift-list").locator("li")).toHaveCount(1);
  }, { page: kab, shot: false });
  const [bal0] = await rows<{ available: number; held: number }>("баланс", db().from("org_balance").select("available,held").eq("org_id", org).eq("unit", "book"));
  const path = new URL((await kab.getByTestId("gift-url").first().innerText()).trim()).pathname;
  osm.secret(path.split("/").pop()!);
  const start = async (p: Page) => {
    await p.goto(path);
    await p.getByTestId("link-start").click();
    await p.waitForTimeout(1_500);
    const c = p.getByTestId("start-country-next");
    if (await c.isVisible().catch(() => false)) await c.click();
    await p.getByLabel(/Имя, как зовут в семье/).fill("Вымышленный Рассказчик");
    await p.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  };
  await osm.check("11-57 Один подарок двоим сразу: книга одна, баланс сошёлся", async () => {
    await start(page);
    await start(vtoroy);
    const go = (p: Page) => p.getByRole("button", { name: "Создать книгу" }).click();
    await Promise.all([go(page), go(vtoroy)]);
    await page.waitForTimeout(6_000);
    await slova(page, osm);
    await slova(vtoroy, osm);
    const n = await rows("книги", db().from("org_books").select("id").eq("org_id", org));
    const [bal] = await rows<{ available: number; held: number }>("баланс", db().from("org_balance").select("available,held").eq("org_id", org).eq("unit", "book"));
    osm.note(`книг центра ${n.length}; баланс до ${JSON.stringify(bal0)}, после ${JSON.stringify(bal)}`);
    expect(n).toHaveLength(2);
    expect(bal).toEqual(bal0);
  });
  await osm.check("11-57 Экран второго", async () => slova(vtoroy, osm), { page: vtoroy });
});

osmotr("Счёт центра: количество набрано, пока страница ещё грузится", { role: "руководитель центра" }, async ({ page, osm }) => {
  await tsentr(osm, page, `Б3-2 Медленный центр ${osm.device}`);
  const release = await holdScripts(page);
  await osm.step("Медленная сеть: количество набрано до загрузки скриптов", async () => {
    await page.goto("/center/balance/buy", { waitUntil: "commit" });
    await page.locator("[data-item=book] input").fill("3");
    await release();
  });
  await osm.check("На экране 3 книги: сумма посчитана, «Получить счёт» работает", async () => {
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await expect(page.locator("[data-item=book] input")).toHaveValue("3");
    await expect(page.getByTestId("buy-go")).toBeEnabled({ timeout: 20_000 });
    await expect(page.getByTestId("buy-total")).not.toHaveText(/^0/);
  });
});
