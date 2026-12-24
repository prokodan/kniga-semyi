// Б3-2, область 3 (3-33…3-53): древо «Семья», «Как связаны книги», «Писать так», PDF с древом семьи. По образцу family-tree.family,
// family-names.family и narrator-tree.family, но глазами: каждый шаг — снимок.
import type { Page } from "@playwright/test";
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { db, eshche, flagi, glava, karta, type Kniga, list, must, peredat, rows, uchastnik, vladelec } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";

const HERE = "Лоскутов Игорь Фёдорович";
const THERE = "Игорь Лоскутов";
const notice = (page: Page, r: string) => expect(page.getByTestId("links-notice")).toHaveAttribute("data-result", r);
const vybrat = async (page: Page, a: [Kniga, string], b: [Kniga, string]) => {
  await expect(page.getByTestId("links-pick-people")).toBeVisible();
  const [x, y] = [page.getByTestId("links-pick-a"), page.getByTestId("links-pick-b")];
  const pryamo = await x.locator(`option[value="${a[0].person(a[1])}"]`).count();
  await (pryamo ? x : y).selectOption(a[0].person(a[1]));
  await (pryamo ? y : x).selectOption(b[0].person(b[1]));
};
const imya = async (b: Kniga, name: string) => (await rows<{ name_ru: string }>("имя", db().from("family_entities").select("name_ru").eq("id", b.person(name))))[0]!.name_ru;
const babushka = (osm: Osm, page: Page) => vladelec(osm, { what: "бабушкина", page, src: ownBook("grandmother") });
const dedushka = (osm: Osm, page: Page, email: string) => eshche(osm, { what: "дедушкина", narrator: "Фёдор", page, email, src: ownBook("grandfather") });
/** Пока древо семьи перечитывается, прежний лист закрывается сам */
const semya = async (page: Page, b: Kniga, q = "") => {
  await page.goto(`/f/${b.token}/tree?layer=family${q}`);
  await expect(page.getByTestId("tree-person").first()).toBeVisible();
};

osmotr("Древо «Семья»: бабушка и дедушка", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const pustoy = await osm.person();
  await osm.check("3-35 «Как связаны» без своих книг", async () => {
    await osm.login(osm.email("pustoy"), pustoy);
    await pustoy.goto("/account/links");
    await expect(pustoy.getByText(/Своих книг у вас пока нет/)).toBeVisible();
  }, { page: pustoy });
  const g = await osm.step("Бабушкина книга", () => babushka(osm, page), { shot: false });
  await osm.check("3-35 Одна своя книга", async () => {
    await page.goto("/account/links");
    await expect(page.getByText(/Пока у вас одна своя книга/)).toBeVisible();
  });
  const d = await osm.step("Дедушкина книга", () => dedushka(osm, page, g.email), { shot: false });
  await osm.check("3-33 «Как связаны»: книги связались сами", async () => {
    await page.goto("/account/links");
    await expect(page.getByTestId("links-group")).toHaveCount(3);
  });
  await osm.check("3-33 Слой «Книга»: переключатель", async () => {
    await page.goto(`/f/${g.token}/tree`);
    await expect(page.getByTestId("layer-book")).toHaveAttribute("aria-current", "page");
  });
  await osm.check("3-33 Слой «Семья»: родня числом", async () => {
    await page.getByTestId("layer-family").click();
    await expect(page.getByTestId("layer-family")).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("family-branch")).toHaveAttribute("data-count", "3");
    await expect(karta(page, "Фёдор Кузьмич")).toHaveCount(1);
  });
  await osm.check("3-33 «Открыть ветвь»", async () => {
    await page.getByTestId("branch-open").click();
    await expect(karta(page, "Кузьма")).toHaveCount(1);
  });
  await osm.check("3-34 Человек из другой книги: «из книги …», править нельзя", async () => {
    const s = await list(page, /Кузьма/);
    await expect(s.getByTestId("family-from")).toBeVisible();
    await expect(s.getByRole("button", { name: "✎ Исправить", exact: true })).toHaveCount(0);
  });
  await osm.check("3-34 «Исправить в древе книги …» открывает то древо", async () => {
    await page.getByRole("dialog").getByTestId("family-fix").click();
    await expect(page).toHaveURL(new RegExp(d.token));
    await expect(page.getByRole("button", { name: "Добавить", exact: true })).toBeAttached();
  });
  await osm.check("3-34 Другие написания и годы", async () => {
    await semya(page, g);
    const s = await list(page, /Фёдор.*есть книга/);
    await expect(s.getByTestId("family-names")).toContainText("В других книгах");
  });
  await osm.check("3-33 «Свернуть ветвь»", async () => {
    await semya(page, g);
    await page.getByTestId("branch-open").click();
    await page.getByTestId("branch-close").click();
    await expect(karta(page, "Кузьма")).toHaveCount(0);
  });

  await osm.check("3-48 «Писать так во всех моих книгах»: вопрос", async () => {
    const s = await list(page, /Игорь/);
    await s.getByTestId("family-spell").click();
    await expect(s.getByTestId("family-spell-ask")).toContainText(HERE);
    await page.waitForTimeout(300);
  });
  await osm.check("3-48 «Отмена»: ничего не поменялось", async () => {
    await page.getByTestId("family-spell-ask").getByRole("button", { name: "Отмена" }).click();
    expect(await imya(d, THERE)).toBe(THERE);
  });
  const zanyal = crypto.randomUUID();
  await must("тёзка", db().from("family_entities").insert({ id: zanyal, family_id: d.id, kind: "person", name_ru: HERE, story_ids: [], source: "family", birth_year: 1990, gender: "m" }));
  await osm.check("3-49 Имя в другой книге занято: названа книга и причина", async () => {
    await semya(page, g);
    const s = await list(page, /Игорь.*1963/);
    await s.getByTestId("family-spell").click();
    await s.getByTestId("family-spell-yes").click();
    await expect(page.getByText(/Не поменяли в книгах/)).toBeVisible();
    expect(await imya(d, THERE)).toBe(THERE);
  });
  await must("тёзка убран", db().from("family_entities").delete().eq("id", zanyal));
  await osm.check("3-49 Книгу успели поправить: «обновите страницу»", async () => {
    await semya(page, g);
    const s = await list(page, /Игорь/);
    await s.getByTestId("family-spell").click();
    await must("правка рядом", db().from("family_entities").update({ name_ru: "Игорь Лоскутов-младший" }).eq("id", d.person(THERE)));
    await must("и здесь", db().from("family_entities").update({ name_ru: "Лоскутов Игорь Фёдорыч" }).eq("id", g.person(HERE)));
    await s.getByTestId("family-spell-yes").click();
    await page.waitForTimeout(2_000);
    osm.note(`на экране: ${(await page.getByRole("status").or(page.getByRole("alert")).allInnerTexts()).join(" / ").slice(0, 300)}`);
    await expect(page.getByText(/Имя в книгах уже изменилось/)).toBeVisible();
  });
  await must("имя вернули", db().from("family_entities").update({ name_ru: THERE }).eq("id", d.person(THERE)));
  await must("имя вернули", db().from("family_entities").update({ name_ru: HERE }).eq("id", g.person(HERE)));
  await osm.check("3-48 «Да, писать так»", async () => {
    await semya(page, g);
    const s = await list(page, /Игорь/);
    await s.getByTestId("family-spell").click();
    await s.getByTestId("family-spell-yes").click();
    await expect(page.getByText(/Готово: в ваших книгах теперь/)).toBeVisible();
    expect([await imya(d, THERE), await imya(d, "Глеб Лоскутов")]).toEqual([HERE, "Глеб Лоскутов"]);
  });

  await osm.check("3-39 «Как связаны»: «Разъединить» спрашивает", async () => {
    await page.goto("/account/links");
    await page.getByTestId("links-group").filter({ hasText: "Игорь" }).getByTestId("links-split").first().locator("summary").click();
    await expect(page.getByTestId("links-split-yes").first()).toBeVisible();
  });
  await osm.check("3-39 «Да, это разные люди» на «Как связаны»", async () => {
    await page.getByTestId("links-group").filter({ hasText: "Игорь" }).getByTestId("links-split-yes").first().click();
    await expect(page.getByTestId("links-notice")).toBeVisible();
    await page.goto("/account/links");
    await expect(page.getByTestId("links-group").filter({ hasText: "Игорь" })).toHaveCount(0);
  });
  await osm.check("3-39 Связать руками обратно", async () => {
    await page.getByTestId("links-pick").click();
    await vybrat(page, [g, HERE], [d, THERE]);
    await page.getByTestId("links-pick-do").click();
    await notice(page, "yes");
  });
  await osm.check("3-39 «Разъединить» на карточке древа", async () => {
    await semya(page, g);
    const s = await list(page, /Игорь/);
    await s.getByTestId("family-split").click();
    await expect(s.getByText("Это разные люди?")).toBeVisible();
    await page.waitForTimeout(300);
  });
  await osm.check("3-39 Снова два человека", async () => {
    await page.getByRole("dialog").getByTestId("family-split-yes").click();
    await expect(page.getByText("Разъединили. Теперь это разные люди.")).toBeVisible();
    await semya(page, g);
    await expect(karta(page, "Игорь")).toHaveCount(2);
  });
  const t = await osm.step("Третья книга", () => eshche(osm, { what: "третья", narrator: "Вера Степная", page, email: g.email, src: ownBook("stranger") }), { shot: false });
  await osm.check("3-38 Три книги: сначала «Какие две книги связать?»", async () => {
    await page.goto("/account/links?pick=1");
    await expect(page.getByTestId("links-pick-books")).toContainText("Какие две книги связать?");
  });
  await osm.check("3-38 Одна и та же книга дважды: просьба выбрать разные", async () => {
    await page.locator('select[name="a"]').selectOption(t.id);
    await page.locator('select[name="b"]').selectOption(t.id);
    await page.getByRole("button", { name: "Дальше" }).click();
    await expect(page.getByTestId("links-pick-books").getByRole("alert")).toBeVisible();
  });
  const svyazat = async (a: [Kniga, string], b: [Kniga, string]) => {
    await page.goto("/account/links?pick=1");
    await page.locator('select[name="a"]').selectOption(a[0].id);
    await page.locator('select[name="b"]').selectOption(b[0].id);
    await page.getByRole("button", { name: "Дальше" }).click();
    await vybrat(page, a, b);
    await page.getByTestId("links-pick-do").click();
  };
  await osm.check("3-38 Две разные книги и люди: связали", async () => {
    await svyazat([t, "Глеб"], [d, "Лоскутов Савва"]);
    await notice(page, "yes");
  });
  await osm.check("3-38 Два человека одной книги через третью: «Так связать нельзя…»", async () => {
    await svyazat([t, "Глеб"], [g, "Лоскутов Фёдор Кузьмич"]);
    await expect(page.getByText(/Так связать нельзя/)).toBeVisible();
  });
  await osm.check("3-38 Древо не испорчено", async () => {
    await semya(page, g, "&open=all");
    await expect(karta(page, /Фёдор Кузьмич/)).toHaveCount(1);
  });
  await osm.check("3-40 Больше двадцати книг: плашка называет не вошедшие", async () => {
    for (let i = 0; i < 18; i++) {
      const r = await page.request.post("/api/families", { multipart: { region: "KZ", name: osm.bookName(`лишняя ${i + 1}`), storytellerName: `Имя ${i + 1}`, spoken: "ru", book: "ru", consent: "1" } });
      if (r.status() !== 201) throw new Error(`книга ${i}: ${r.status()} ${(await r.text()).slice(0, 100)}`);
    }
    await semya(page, g);
    await expect(page.getByText(/не вошли в древо/)).toBeVisible();
  });
  await osm.check("3-40 «Как связаны» с не вошедшей книгой", async () => {
    await page.goto("/account/links");
    await expect(page.getByTestId("links-skipped")).toBeVisible();
    await page.getByTestId("links-skipped").scrollIntoViewIfNeeded();
  });
});

osmotr("PDF с древом семьи", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const g = await osm.step("Бабушкина книга", () => babushka(osm, page), { shot: false });
  const d = await osm.step("Дедушкина книга", () => dedushka(osm, page, g.email), { shot: false });
  const nesv = await osm.step("Книга чужой родни", () => eshche(osm, { what: "отдельная", narrator: "Вера", page, email: g.email, src: ownBook("stranger") }), { shot: false });
  for (const b of [g, nesv]) {
    await glava(b.id);
    expect((await page.request.post(`/api/books/${b.id}/build?token=${b.token}`)).status()).toBe(200);
  }
  const pdf = async (path = "pdf") => {
    const r = await page.request.get(`/api/books/${g.id}/${path}?token=${g.token}`);
    expect(r.status(), path).toBe(200);
    return r.body();
  };
  const byl = await pdf();
  await osm.step("3-50 Галочка «Добавить древо семьи»", async () => {
    await page.goto(`/book/${g.token}`);
    await page.getByTestId("family-tree-pdf").check();
    await expect(page.getByRole("button", { name: "Собрать PDF с древом семьи" })).toBeVisible();
  });
  await osm.check("3-50 «Собрать PDF с древом семьи»: файл с датой и страницами", async () => {
    await page.getByRole("button", { name: "Собрать PDF с древом семьи" }).click();
    await expect(page.getByTestId("family-tree-file")).toBeVisible({ timeout: 90_000 });
    osm.note((await page.getByTestId("family-tree-file").innerText()).replace(/\s+/g, " "));
    await page.getByTestId("family-tree-file").scrollIntoViewIfNeeded();
  });
  await osm.check("3-50 Обычный PDF прежний; файл с древом другой", async () => {
    expect((await pdf()).equals(byl)).toBe(true);
    const f = await pdf("family-pdf");
    expect(f.equals(byl)).toBe(false);
    expect((await page.request.post(`/api/books/${g.id}/build?token=${g.token}`)).status()).toBe(200);
    expect((await pdf("family-pdf")).equals(f), "после пересборки обычной книги").toBe(true);
    await osm.pdf(`/api/books/${g.id}/family-pdf?token=${g.token}`);
  }, { shot: false });
  await osm.check("3-51 Книги не связаны: файл не собирается, есть ссылка", async () => {
    await page.goto(`/book/${nesv.token}`);
    await page.getByTestId("family-tree-pdf").check();
    await page.getByRole("button", { name: "Собрать PDF с древом семьи" }).click();
    await expect(page.locator('main a[href^="/account/links"]')).toBeVisible({ timeout: 60_000 });
    await page.locator('main a[href^="/account/links"]').scrollIntoViewIfNeeded();
    osm.note((await page.locator('main a[href^="/account/links"]').locator("xpath=ancestor::*[self::p or self::div][1]").innerText()).replace(/\s+/g, " ").slice(0, 300));
    await expect(page.getByTestId("family-tree-file")).toHaveCount(0);
  });
  const nichego = async (p: Page) => {
    await p.goto(`/book/${g.token}`);
    await expect(p.getByRole("link", { name: /PDF/ }).first()).toBeVisible();
    for (const id of ["family-tree-pdf", "family-tree-file"]) await expect(p.getByTestId(id), id).toHaveCount(0);
    expect(await p.content()).not.toMatch(/Кузьма|Аким|Савва/);
    for (const r of [await p.request.get(`/api/books/${g.id}/family-pdf?token=${g.token}`), await p.request.post(`/api/books/${g.id}/family-pdf?token=${g.token}`, { data: { token: g.token } })]) expect([401, 403, 404]).toContain(r.status());
  };
  const net = async (p: Page) => {
    await semya(p, g, "&open=all");
    await expect((await list(p, /Игорь/)).getByTestId("family-spell")).toHaveCount(0);
  };
  const gost = await osm.person();
  await osm.check("3-52 По ссылке без входа: ни галочки, ни файла", () => nichego(gost), { page: gost });
  await osm.check("3-52 По ссылке без входа: нет «Писать так…»", () => net(gost), { page: gost });
  for (const role of ["editor", "viewer"] as const) {
    const p = await osm.person();
    const mail = osm.email(role);
    await osm.login(mail, p);
    await uchastnik(mail, g.id, role);
    const slovo = role === "editor" ? "Соавтор" : "Читатель";
    await osm.check(`3-52 ${slovo}: ни галочки, ни файла`, () => nichego(p), { page: p });
    await osm.check(`3-52 ${slovo}: нет «Писать так…»`, () => net(p), { page: p });
  }
  await flagi(g.id, ["!family_names"]);
  await osm.check("3-53 family_names выключен: галочки и файла нет, книга собирается", async () => {
    await page.goto(`/book/${g.token}`);
    await expect(page.getByTestId("family-tree-pdf")).toHaveCount(0);
    expect((await page.request.get(`/api/books/${g.id}/family-pdf?token=${g.token}`)).status()).not.toBe(200);
    expect((await page.request.post(`/api/books/${g.id}/build?token=${g.token}`)).status()).toBe(200);
  });
  await flagi(g.id, ["!family_tree"]);
  await osm.check("3-47 family_tree выключен: древо одной книги и по старому адресу", async () => {
    await semya(page, g);
    await expect(page.getByTestId("layer-family")).toHaveCount(0);
    expect(await page.content()).not.toMatch(/Кузьма|Аким|Савва/);
  });
  void d;
});

osmotr("Братья: вопросы, права, показ рассказчику, передача", { role: "владелец", timeoutMin: 16 }, async ({ page, osm }) => {
  const BRAT = /Станислав|Данияр|Родион|Огай/;
  const a = await osm.step("Книга Герасима", () => vladelec(osm, { what: "Герасим", page, src: brothersFamily("grandfather", "family") }), { shot: false });
  const b = await osm.step("Книга Платона", () => eshche(osm, { what: "Платон", narrator: "Платон", page, email: a.email, src: brothersFamily("brother", "family") }), { shot: false });
  const kniga = async (p: Page, kto: string) => {
    for (const q of ["", "?layer=family", "?layer=family&open=all"]) {
      await p.goto(`/f/${a.token}/tree${q}`);
      await expect(karta(p, "Тян Герасим")).toHaveCount(1);
      await expect(p.getByTestId("tree-layers")).toHaveCount(0);
      expect(await p.content(), `${kto} ${q}`).not.toMatch(BRAT);
    }
  };
  const gost = await osm.person();
  await osm.check("3-42 По ссылке без входа: только эта книга", () => kniga(gost, "гость"), { page: gost });
  await osm.check("3-42 /account/links без входа просит войти", async () => {
    await gost.goto("/account/links");
    await expect(gost).toHaveURL(/\/login/);
    await expect(gost.getByTestId("auth-email")).toBeVisible();
  }, { page: gost });
  await osm.check("3-36 Древо зовёт ответить на вопросы", async () => {
    await semya(page, a);
    await expect(page.getByTestId("family-questions")).toBeVisible();
  });
  await osm.check("3-36 Вопросы «Это один человек?»", async () => {
    await page.getByTestId("family-questions").getByRole("link").click();
    await expect(page.getByTestId("links-question")).toHaveCount(2);
  });
  await osm.check("3-36 «Нет, разные»", async () => {
    await page.getByTestId("links-no").first().click();
    await notice(page, "no");
    await expect(page.getByTestId("links-question")).toHaveCount(1);
  });
  await osm.check("3-36 «Да, один»", async () => {
    await page.getByTestId("links-yes").click();
    await notice(page, "yes");
  });
  await osm.check("3-36 Вопросы не возвращаются", async () => {
    await page.goto("/account/links");
    await expect(page.getByTestId("links-question")).toHaveCount(0);
  });
  await osm.check("3-37 Разъединили: «Эти книги пока не связаны»", async () => {
    await page.getByTestId("links-split").first().locator("summary").click();
    await page.getByTestId("links-split-yes").first().click();
    await page.goto("/account/links");
    await expect(page.getByRole("heading", { name: "Эти книги пока не связаны" })).toBeVisible();
  });
  await osm.check("3-37 «Указать, кто здесь один человек»", async () => {
    await page.getByTestId("links-pick").click();
    await expect(page.getByTestId("links-pick-people")).toBeVisible();
  });
  await osm.check("3-37 «Отмена» без изменений", async () => {
    await page.getByTestId("links-pick-cancel").click();
    await expect(page.getByRole("heading", { name: "Эти книги пока не связаны" })).toBeVisible();
  });
  await osm.check("3-37 Выбрали людей: связали", async () => {
    for (const n of ["Тян Платон", "Тян Герасим"]) {
      await page.goto("/account/links?pick=1");
      await vybrat(page, [a, n], [b, n]);
      await page.getByTestId("links-pick-do").click();
      await notice(page, "yes");
    }
  });
  await osm.check("3-37 Книги в одном древе", async () => {
    await semya(page, a);
    await expect(karta(page, "Станислав")).toHaveCount(1);
  });
  for (const role of ["editor", "viewer"] as const) {
    const p = await osm.person();
    const mail = osm.email(role);
    await osm.login(mail, p);
    await uchastnik(mail, a.id, role);
    const slovo = role === "editor" ? "Соавтор" : "Читатель";
    await osm.check(`3-41 ${slovo}: люди закрытой книги числом`, async () => {
      for (const q of ["&open=all", ""]) {
        await semya(p, a, q);
        await expect(p.getByTestId("family-elsewhere")).toBeVisible();
        expect(await p.content(), slovo).not.toMatch(BRAT);
      }
      osm.note(await p.getByTestId("family-elsewhere").innerText());
    }, { page: p });
    await osm.check(`3-41 ${slovo}: на карточке нет «Разъединить» и ссылок владельца`, async () => {
      const s = await list(p, /Тян Герасим/);
      await expect(s.getByTestId("family-split")).toHaveCount(0);
      await expect(p.locator('main a[href^="/account/links"]')).toHaveCount(0);
    }, { page: p });
    await osm.check(`3-41 ${slovo}: «Как связаны» без чужих имён`, async () => {
      await p.goto("/account/links");
      await expect(p.getByTestId("links-few")).toBeVisible();
    }, { page: p });
    await osm.check(`3-44 ${slovo}: раздела «Древо семьи для рассказчика» нет`, async () => {
      await p.goto(`/account/books/${a.id}`);
      await expect(p.getByTestId("cabinet-members")).toBeVisible();
      await expect(p.getByTestId("cabinet-narrator-tree")).toHaveCount(0);
    }, { page: p });
  }
  const pokaz = async (on: boolean) => {
    await page.goto(`/account/books/${a.id}`);
    await page.getByTestId("narrator-tree-toggle").click();
    await expect(page.getByTestId("cabinet-narrator-tree")).toHaveAttribute("data-on", String(on));
    await page.getByTestId("cabinet-narrator-tree").scrollIntoViewIfNeeded();
  };
  await osm.check("3-43 «Показывать рассказчику древо семьи»", () => pokaz(true));
  await osm.check("3-43 Рассказчик видит слой «Семья»", async () => {
    await gost.goto(`/f/${a.token}/tree`);
    await gost.getByTestId("layer-family").click();
    await expect(karta(gost, "Станислав")).toHaveCount(1);
    expect(await gost.content()).not.toContain(b.token);
  }, { page: gost });
  await osm.check("3-43 Карточка у рассказчика без кнопок владельца", async () => {
    const s = await list(gost, /Тян Платон/);
    for (const id of ["family-split", "family-open-book", "family-spell"]) await expect(s.getByTestId(id), id).toHaveCount(0);
  }, { page: gost });
  await osm.check("3-43 «Больше не показывать»", () => pokaz(false));
  await osm.check("3-43 Рассказчик снова видит только книгу", () => kniga(gost, "рассказчик"), { page: gost });
  await pokaz(true);
  const novy = await osm.person();
  const mail = osm.email("noviy");
  await osm.step("Новый владелец — соавтор", async () => {
    await osm.login(mail, novy);
    await must("соавторов по одному", db().from("family_members").delete().eq("family_id", a.id).neq("role", "owner"));
    await uchastnik(mail, a.id, "editor");
  }, { shot: false });
  await osm.check("3-45 Передать книгу соавтору", () => peredat(osm, page, a, novy, mail));
  await osm.check("3-45 У нового владельца показ выключен", async () => {
    await novy.goto(`/account/books/${a.id}`);
    await expect(novy.getByTestId("cabinet-narrator-tree")).toHaveAttribute("data-on", "false");
  }, { page: novy });
  await osm.check("3-45 Имён из книг прежнего владельца не видно", async () => {
    for (const p of [novy, gost]) {
      await p.goto(`/f/${a.token}/tree?layer=family&open=all`);
      await expect(karta(p, "Тян Герасим")).toHaveCount(1);
      expect(await p.content()).not.toMatch(BRAT);
    }
  }, { page: novy });
  await osm.check("3-45 Прежний владелец: связей с отданной книгой нет", async () => {
    await page.goto("/account/links");
    await expect(page.getByTestId("links-group")).toHaveCount(0);
  });
});

osmotr("Старая книга без владельца", { role: "рассказчик" }, async ({ page, osm }) => {
  const b = await osm.step("Книга без почты", () => osm.start({ what: "без владельца", narrator: "Анна Старая" }), { shot: false });
  await osm.step("3-46 Древо работает, переключателя нет", async () => {
    await page.goto(`/f/${b.token}/tree?layer=rod`);
    await expect(page.getByRole("button", { name: "Добавить", exact: true })).toBeAttached();
    await expect(page.getByTestId("tree-layers")).toHaveCount(0);
  });
  await osm.check("3-46 Правится как раньше: добавить человека", async () => {
    await page.getByPlaceholder("Имя, например: Ли Мария").fill("Борис Старый");
    await page.getByLabel("Кем приходится").last().selectOption("son");
    const dlya = page.getByLabel("Для кого").last();
    await dlya.selectOption({ index: (await dlya.locator("option").count()) > 1 ? 1 : 0 });
    await page.getByRole("button", { name: "Добавить", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Добавили на древо");
    await expect(karta(page, "Борис")).toHaveCount(1);
  });
});
