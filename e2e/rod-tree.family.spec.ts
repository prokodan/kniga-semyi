// Р5г (docs/v3/ROD.md §4, §6, §7, §8.5, §8.7; флаг rod_v1, в e2e включены все флаги): древо Рода глазами двух и трёх семей. Телефон
// 390 px, без ИИ, семьи вымышленные (lib/tree/fixtures/rod-books), каждая — в своём браузере и со своим аккаунтом.
//  1) «это один человек» → слой «Род», раскрыть ветвь, подсказка туда и обратно, «Скрыть от Рода», дети; читатель и ссылка — ничего;
//  2) исключение и выход: число «что исчезнет» равно тому, что исчезло, у обеих сторон; древо снова только своей книги;
//  3) второй Род: число сбывается, родня двух Родов друг друга не видит.
// В описании и месте рождения каждого — метка книги: в страницах чужой семьи её быть не должно.
// Выключенный флаг — rod-tree.prod.spec.ts. Снимки — e2e-screens/rod-tree/.
import { expect, test, type Browser, type Page } from "@playwright/test";
import type { TreeSource } from "@/lib/tree/build";
import { coupleBook, inlawBook, uncleBook } from "@/lib/tree/fixtures/rod-books";
import { createBook, db, family, fill, invite, must, newEmail, other, shots, VIEW, type Host } from "./rod-support";

test.use({ viewport: VIEW });
// свои адреса x-forwarded-for: лимит «20 кодов на IP в час» общий у всех спеков (сайт за localhost видит один IP)
const WHO = { host: 91, guest: 93, third: 95 } as const;
const IP = (who: keyof typeof WHO) => `198.51.100.${WHO[who] + (test.info().project.name === "pixel" ? 1 : 0)}`;
test.beforeEach(async ({ page }) => page.context().setExtraHTTPHeaders({ "x-forwarded-for": IP("host") }));

const shot = shots("rod-tree");
/** Полотно древа выше экрана: снимок без проверки кнопок (их проверяют экраны кабинета и сами шаги) */
const look = (page: Page, name: string) => page.screenshot({ path: `e2e-screens/rod-tree/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
const mark = (who: string) => `Метка-${who}-${crypto.randomUUID().slice(0, 8)}`;
type Book = Host & { mark: string };

const notice = (page: Page, r: string) => expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", r);
const num = async (page: Page, id: string) => Number(await page.getByTestId(id).getAttribute("data-count"));
const tree = (page: Page, b: Host, query = "") => page.goto(`/f/${b.token}/tree${query}`);
const OPEN = "?layer=rod&open=all";

/** Вид «Списком»: на полотне карточка может стоять за краем экрана. Нажатие до оживления страницы пропадает — повторяем. */
const asList = (page: Page) =>
  expect(async () => {
    await page.getByRole("tab", { name: "Списком" }).click();
    await expect(page.getByTestId("tree-list")).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
async function names(page: Page): Promise<string[]> {
  await asList(page);
  return page.getByTestId("tree-list").getByRole("button").evaluateAll((all) => all.map((b) => b.getAttribute("aria-label") ?? ""));
}
async function openPerson(page: Page, name: RegExp) {
  await asList(page);
  await page.getByTestId("tree-list").getByRole("button", { name }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  return page.getByRole("dialog");
}

async function hostBook(page: Page, title: string, src: TreeSource, who: string): Promise<Book> {
  const m = mark(who);
  return { ...(await family(page, title, src, m)), mark: m };
}

/** Новая семья приходит по ссылке, пригласивший говорит «Да, это наши», новая семья называет общего предка. */
async function join(browser: Browser, page: Page, h: Host, through: string, o: { title: string; src: TreeSource; own: string; who: string }): Promise<{ guest: Page; g: Book }> {
  const link = await invite(page, h, through);
  const guest = await other(browser, IP("guest"));
  const email = newEmail();
  await guest.goto(`/start?country=KZ&rod=${link.split("/").pop()}`);
  await createBook(guest, o.title, o.src.storytellers[0]!.name, email);
  await expect(guest.getByTestId("rod-request")).toBeVisible();
  await guest.getByTestId("rod-ok").check();
  await guest.getByTestId("rod-send").click();
  await notice(guest, "sent");
  const id = (await guest.getByTestId("rod-book").getAttribute("data-family"))!;
  const m = mark(o.who);
  const person = await fill(id, o.src, m);

  await page.goto("/account/rod");
  await page.getByTestId("rod-yes").click();
  await notice(page, "confirmed");

  await guest.goto("/account/rod");
  await expect(guest.getByTestId("rod-anchor-ask")).toBeVisible();
  await shot(guest, `${o.who}-01-ask`);
  await guest.getByTestId("rod-anchor-go").click();
  await expect(guest.getByTestId("rod-anchor")).toBeVisible();
  await shot(guest, `${o.who}-02-anchor`);
  await guest.getByTestId("rod-same-own").selectOption(person(o.own));
  await guest.getByTestId("rod-same-do").click();
  await notice(guest, "linked");
  await expect(guest.getByTestId("rod-anchor-ask")).toHaveCount(0);
  await guest.getByTestId("rod-open").click();
  await expect(guest).toHaveURL(/\/f\/[0-9a-f]+\/tree\?layer=rod/);
  const token = new URL(guest.url()).pathname.split("/")[2]!;
  return { guest, g: { email, id, token, person, mark: m } };
}

const couple = (page: Page) => hostBook(page, "Книга Лаванда", coupleBook().src, "host");
const uncle = { title: "Книга Можжевельник", src: uncleBook().src, own: "Югай Степан", who: "guest" };
/** Ничего закрытого из книги h: ни описания и места, ни названия, ни ссылки на книгу, ни почты */
async function closed(page: Page, h: Book, title: string) {
  const sent = await page.content();
  for (const secret of [h.mark, title, h.token, h.email]) expect(sent, "закрытых полей чужой книги на странице нет").not.toContain(secret);
}

test("слой «Род»: ветвь, подсказка, скрыть, дети; читателю и по ссылке — ничего", async ({ page, browser }) => {
  test.setTimeout(300_000);
  const h = await couple(page);
  const { guest, g } = await join(browser, page, h, "Степан Югай", uncle);

  await test.step("свёрнутые ветви — числом; раскрыл — людей стало ровно на столько больше", async () => {
    await expect(guest.getByTestId("tree-layers")).toBeVisible();
    await expect(guest.getByTestId("layer-rod")).toHaveAttribute("aria-current", "page");
    await expect(guest.getByTestId("rod-watchers")).toHaveAttribute("data-count", "2");
    const branches = guest.getByTestId("family-branch");
    await expect(branches.first()).toBeVisible();
    await look(guest, "03-tree");
    const folded = await names(guest);
    const counts = await branches.evaluateAll((all) => all.map((b) => Number(b.getAttribute("data-count"))));
    expect(folded.join("\n")).not.toContain("Леонид");
    const first = branches.filter({ hasText: "Роман" });
    const n = Number(await first.getAttribute("data-count"));
    await first.getByTestId("branch-open").click();
    await expect(guest.getByTestId("family-branch-opened")).toHaveCount(1);
    expect(await names(guest)).toHaveLength(folded.length + n);
    await tree(guest, g, OPEN);
    expect(await names(guest)).toHaveLength(folded.length + counts.reduce((a, b) => a + b, 0));
    await look(guest, "04-list");
    await closed(guest, h, "Лаванда");
    expect(await guest.locator("main").innerText(), "год рождения ребёнка чужой семьи не назван").not.toContain("2016");
    // своя книга — без чужих, и в коде страницы тоже
    await tree(guest, g);
    await expect(guest.getByTestId("tree-layers")).toBeVisible();
    expect(await guest.content()).not.toMatch(/Цай|Омарова/);
  });

  await test.step("«Что уточнить?» → в кабинете у владельца той книги → «Принять» открывает карточку с текстом → «Готово, учли»", async () => {
    await tree(guest, g, OPEN);
    const sheet = await openPerson(guest, /Денис/);
    await expect(sheet.getByTestId("rod-foreign")).toBeVisible();
    await expect(sheet.getByRole("button", { name: "✎ Исправить", exact: true })).toHaveCount(0);
    await sheet.getByTestId("rod-refine").click();
    await sheet.getByTestId("rod-foreign").locator("textarea").fill("Кажется, он родился зимой.");
    await look(guest, "05-hint");
    await sheet.getByTestId("rod-hint-send").click();
    await expect(guest.getByText("Подсказку отправили.")).toBeVisible();

    await page.goto("/account/rod");
    const hint = page.getByTestId("rod-hint");
    await expect(hint).toContainText("Кажется, он родился зимой.");
    await expect(hint).toContainText("Цай Денис");
    await expect(hint).toContainText("семья: Югай Марат"); // от кого
    await shot(page, "06-hint-owner");
    await hint.getByTestId("rod-hint-accept").click();
    const own = page.getByRole("dialog");
    await expect(own).toContainText("Кажется, он родился зимой.");
    await look(page, "07-hint-card");
    await own.getByTestId("rod-hint-done").click();
    await expect(page.getByText("Спасибо, подсказку учли.")).toBeVisible();
    // древо ещё перечитывает себя: переход обрывает этот запрос, и Next в WebKit сам перезагружает страницу поверх нашего goto
    await expect(() => page.goto("/account/rod")).toPass({ timeout: 30_000 });
    await expect(page.getByTestId("rod-hint")).toHaveCount(0);
  });

  await test.step("«Скрыть от Рода»: у родни его нет ни именем, ни в коде страницы; дома на месте; вернуть — из списка скрытых", async () => {
    await tree(page, h, "?layer=rod");
    await (await openPerson(page, /Леонид/)).getByTestId("rod-hide").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect((await openPerson(page, /Леонид/)).getByTestId("rod-hidden-note")).toBeVisible();
    await look(page, "08-hidden-card");
    await tree(guest, g, OPEN);
    await expect(guest.getByTestId("tree")).toBeVisible();
    expect(await guest.content()).not.toContain("Леонид");
    expect(await guest.locator("main").innerText(), "о скрытых родне не говорим").not.toMatch(/скрыт/i);
    await look(guest, "09-kin-line");

    await page.goto("/account/rod");
    await page.getByTestId("rod-manage").click();
    await expect(page.getByTestId("rod-hidden")).toHaveCount(1);
    await expect(page.getByTestId("rod-hidden")).toContainText("Леонид");
    await shot(page, "10-manage");
    await page.getByTestId("rod-kids").click();
    await expect(page.getByTestId("rod-m-kids")).toHaveAttribute("data-hidden", "true");
    await tree(guest, g, OPEN);
    expect(await guest.content()).not.toMatch(/Эвелина|Мирон/);
    await page.getByTestId("rod-unhide").click();
    await expect(page.getByTestId("rod-hidden")).toHaveCount(0);
    await tree(guest, g, OPEN);
    expect((await names(guest)).join("\n")).toContain("Леонид");
  });

  await test.step("программа сама спрашивает «Это один человек?» (#1804): «да» одной семьи ждёт вторую, потом карточка одна", async () => {
    await page.goto("/account/rod");
    const ask = page.getByTestId("rod-same");
    await expect(ask).toHaveCount(1);
    await expect(ask).toContainText("Вера");
    await shot(page, "15-same");
    await tree(page, h, "?layer=rod");
    await expect(page.getByTestId("rod-same-ask")).toBeVisible();
    await look(page, "16-same-tree");
    await tree(page, h, OPEN);
    const veras = async () => (await names(page)).filter((n) => /Вера/.test(n)).length;
    expect(await veras(), "пока это две карточки").toBe(2);
    await page.getByTestId("rod-same-ask").getByRole("link").click();
    await page.getByTestId("rod-same-yes").click();
    await notice(page, "asked");
    await expect(page.getByTestId("rod-same").filter({ hasText: "Вера" })).toHaveCount(0);

    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-same"), "сначала вопрос родни").toHaveCount(0);
    await expect(guest.getByTestId("rod-pair")).toContainText("Вера");
    await shot(guest, "17-same-second");
    await guest.getByTestId("rod-pair-yes").click();
    await notice(guest, "linked");
    await tree(page, h, OPEN);
    expect(await veras(), "соединили — карточка одна").toBe(1);
  });

  await test.step("читатель и ссылка без входа: ни слоя, ни переключателя, ни чужих людей; чужой Род по прямому адресу — тоже", async () => {
    const reader = await other(browser, IP("third"));
    const quiet = async (p: Page, what: string) => {
      for (const query of ["", OPEN]) {
        await tree(p, h, query);
        await expect(p.getByTestId("tree")).toBeVisible();
        const sent = await p.content();
        expect(sent, what).not.toMatch(/Динара|Тимур|Арсен|layer-rod|data-testid="rod-/);
        expect(sent, what).not.toContain(g.id);
      }
    };
    await quiet(reader, "ссылка без входа");
    const own = await family(reader, "Своя книга", inlawBook().src);
    await quiet(reader, "посторонний со ссылкой");
    const { data, error } = await db().from("family_members").select("account_id").eq("family_id", own.id).single();
    expect(error).toBeNull();
    await must("читатель", db().from("family_members").insert({ family_id: h.id, account_id: (data as { account_id: string }).account_id, role: "viewer" }));
    await quiet(reader, "читатель");
    await page.goto("/account/rod");
    const rod = (await page.getByTestId("rod-one").getAttribute("data-rod"))!;
    for (const book of [own.id, h.id, g.id]) {
      await reader.goto(`/account/rod/manage?book=${book}&rod=${rod}`);
      await expect(reader.getByTestId("rod-manage-page"), "чужим Родом не управлять").toHaveCount(0);
      expect(await reader.content()).not.toMatch(/Динара|Тимур|Арсен/);
    }
    await tree(reader, own, `?layer=rod&rod=${rod}&open=all`);
    expect(await reader.content()).not.toMatch(/Динара|Тимур|Арсен|Цай Денис/);
    await reader.context().close();
  });
  await guest.context().close();
});

test("исключение и выход: сколько обещали, столько и исчезло; у обеих сторон — снова своя книга", async ({ page, browser }) => {
  test.setTimeout(300_000);
  const h = await couple(page);
  await tree(page, h);
  const homeH = await names(page);
  const { guest, g } = await join(browser, page, h, "Степан Югай", uncle);
  await tree(guest, g);
  const homeG = await names(guest);
  const both = async () => {
    await tree(page, h, OPEN);
    await tree(guest, g, OPEN);
    return { h: await names(page), g: await names(guest) };
  };
  const alone = async () => {
    const is = await both();
    expect([is.h, is.g], "древо снова только своей книги").toEqual([homeH, homeG]);
    expect(await page.content()).not.toMatch(/Динара|Тимур|Арсен/);
    expect(await guest.content()).not.toMatch(/Цай|Омарова/);
    for (const p of [page, guest]) {
      await expect(p.getByTestId("layer-rod")).toHaveCount(0);
      await p.goto("/account/rod");
      await expect(p.getByTestId("rod-book")).toBeVisible();
      await expect(p.getByTestId("rod-one")).toHaveCount(0);
    }
  };

  const was = await both();
  await test.step("пригласивший исключает", async () => {
    await page.goto("/account/rod");
    await page.getByTestId("rod-manage").click();
    await page.getByTestId("rod-exclude-go").click();
    await expect(page.getByTestId("rod-exclude")).toBeVisible();
    const said = [await num(page, "rod-loss-mine"), await num(page, "rod-loss-theirs")];
    expect(said).toEqual([was.h.length - homeH.length, was.g.length - homeG.length]);
    expect(Math.min(...said)).toBeGreaterThan(0);
    await shot(page, "11-exclude");
    await page.getByTestId("rod-exclude-yes").click();
    await notice(page, "excluded");
    await alone();
  });
  await guest.context().close();

  await test.step("другая семья входит и уходит сама", async () => {
    const again = await join(browser, page, h, "Степан Югай", { ...uncle, who: "leaver" });
    await tree(page, h, OPEN);
    await tree(again.guest, again.g, OPEN);
    const now = [(await names(again.guest)).length, (await names(page)).length];
    await tree(again.guest, again.g);
    const home = await names(again.guest);
    await again.guest.goto("/account/rod");
    await again.guest.getByTestId("rod-manage").click();
    await again.guest.getByTestId("rod-leave-go").click();
    await expect(again.guest.getByTestId("rod-leave")).toBeVisible();
    expect([await num(again.guest, "rod-loss-mine"), await num(again.guest, "rod-loss-theirs")]).toEqual([now[0]! - home.length, now[1]! - homeH.length]);
    await shot(again.guest, "12-leave");
    await again.guest.getByTestId("rod-leave-yes").click();
    await notice(again.guest, "left");
    await tree(again.guest, again.g, OPEN);
    expect(await names(again.guest)).toEqual(home);
    expect(await again.guest.content()).not.toMatch(/Цай|Омарова/);
    await tree(page, h, OPEN);
    expect(await names(page)).toEqual(homeH);
    expect(await page.content()).not.toMatch(/Динара|Тимур|Арсен/);
    await again.guest.context().close();
  });
});

test("второй Род: нынешний сужается на обещанное число, родня двух Родов друг друга не видит", async ({ page, browser }) => {
  test.setTimeout(300_000);
  const h = await couple(page);
  const { guest, g } = await join(browser, page, h, "Степан Югай", uncle);
  await tree(guest, g, OPEN);
  const was = (await names(guest)).length;

  const third = await other(browser, IP("third"));
  const c = await hostBook(third, "Книга Чабрец", inlawBook().src, "third");
  const link = await invite(third, c, "Борис Цай");

  await test.step("книга из первого Рода идёт по ссылке: сначала — что скроется от нынешней родни", async () => {
    await page.goto(link);
    await expect(page.getByTestId("rod-request")).toBeVisible();
    await page.getByTestId("rod-ok").check();
    await page.getByTestId("rod-send").click();
    await expect(page.getByTestId("rod-second-step")).toBeVisible();
    await closed(page, c, "Чабрец");
    await shot(page, "13-second");
  });
  const promised = await num(page, "rod-second-line");
  expect(promised).toBeGreaterThan(0);
  await page.getByTestId("rod-ok").check();
  await page.getByTestId("rod-send").click();
  await notice(page, "sent");
  await third.goto("/account/rod");
  await third.getByTestId("rod-yes").click();
  await notice(third, "confirmed");

  await test.step("первый Род потерял ровно столько людей", async () => {
    await tree(guest, g, OPEN);
    expect(await names(guest)).toHaveLength(was - promised);
    expect(await guest.content()).not.toMatch(/Борис|Галина|Леонид|Алла|Чабрец/);
  });

  await test.step("пока общий предок не назван, второй Род не видит никого; назвали — видит только свою линию", async () => {
    await tree(third, c, OPEN);
    expect(await third.content()).not.toMatch(/Оксана|Роман|Денис|Югай/);
    await page.goto("/account/rod");
    await expect(page.getByTestId("rod-one")).toHaveCount(2);
    await shot(page, "14-two-rods");
    await page.getByTestId("rod-anchor-go").click();
    await page.getByTestId("rod-same-own").selectOption(h.person("Цай Борис"));
    await page.getByTestId("rod-same-do").click();
    await notice(page, "linked");
    await tree(third, c, OPEN);
    expect((await names(third)).join("\n")).toContain("Роман");
    expect(await third.content()).not.toMatch(/Югай|Степан|Марат|Тимур|Динара/);
    await closed(third, h, "Лаванда");
    await look(third, "15-second-tree");
    await tree(guest, g, OPEN);
    expect(await guest.content()).not.toMatch(/Борис|Галина|Леонид|Алла/);
  });

  await test.step("у книги из двух Родов — выбор, и каждый Род показан отдельно", async () => {
    await tree(page, h, "?layer=rod");
    const rods = page.getByTestId("rod-choice").getByRole("link");
    await expect(rods).toHaveCount(2);
    await look(page, "16-choice");
    for (const href of await rods.evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) {
      await page.goto(`${href}&open=all`);
      const sent = (await names(page)).join("\n");
      expect([/Динара/.test(sent), /Алла Цай/.test(sent)].filter(Boolean), "за раз — родня одного Рода").toHaveLength(1);
    }
  });
  await third.context().close();
  await guest.context().close();
});
