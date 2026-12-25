// Б3-2, область 3 (3-16…3-32): древо одной книги — вид, правки, фото, родство, PDF.
import { bigFamily } from "@/lib/tree/fixtures/big-family";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { continueAfterChapter, reloadUntil, SAVED_ANY, SAVED_WAIT, startFirstStory } from "../../support";
import { db, flagi, glava, karta, list, rows, uchastnik, vidno, vladelec } from "../b32-support";
import { expect, osmotr } from "../stand";

const lyudi = async (id: string) => (await rows<{ name_ru: string }>("люди", db().from("family_entities").select("name_ru").eq("family_id", id).is("same_as", null))).map((r) => r.name_ru);
const foto = async (page: import("@playwright/test").Page, color: string) =>
  Buffer.from(
    await page.evaluate((c) => {
      const k = document.createElement("canvas");
      k.width = k.height = 400;
      const g = k.getContext("2d")!;
      g.fillStyle = c;
      g.fillRect(0, 0, 400, 400);
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(200, 170, 80, 0, 7);
      g.fill();
      return k.toDataURL("image/jpeg", 0.8).split(",")[1]!;
    }, color),
    "base64",
  );

osmotr("Древо: пустое и первая глава", { role: "рассказчик", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.step("Новая книга", () => osm.start({ what: "древо" }), { shot: false });
  await osm.step("3-17 Древо без глав", async () => {
    await page.goto(`/f/${b.token}/tree`);
    const pusto = page.getByText(/Древо появится, когда соберётся первая глава\. А пока можно добавить/);
    await expect(pusto.or(page.getByTestId("tree-person").first()).first()).toBeVisible();
    osm.note(`сказано про первую главу: ${await pusto.count()}; карточек на древе: ${await page.getByTestId("tree-person").count()}`);
  });
  await osm.check("3-16 Записать первую главу", async () => {
    await page.goto(`/f/${b.token}`);
    await startFirstStory(page);
    await page.locator('input[type="file"]').setInputFiles(osm.voice(8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    await continueAfterChapter(page);
  });
  await osm.check("3-16 Люди из главы на древе", async () => {
    await page.goto(`/f/${b.token}/tree`);
    await reloadUntil(page, () => expect(page.getByTestId("tree-person").nth(1)).toBeVisible({ timeout: 2_000 }), 90_000);
    osm.note(`на древе: ${(await page.getByTestId("tree-person").allInnerTexts()).join(" · ").replace(/\s+/g, " ")}`);
  });
});

osmotr("Древо: смотреть и двигать", { role: "владелец", timeoutMin: 10 }, async ({ page, osm }) => {
  const b = await osm.step("Большая семья, 40 человек", () => vladelec(osm, { what: "большая", page, src: bigFamily(), narrator: "Цой Вымышленный" }), { shot: false });
  await osm.step("3-18 Древо открылось", async () => {
    await page.goto(`/f/${b.token}/tree`);
    await expect(page.getByTestId("tree-person").first()).toBeVisible();
  });
  await osm.check("3-18 «Всё древо»", () => page.getByRole("button", { name: "Всё древо" }).click());
  await osm.check("3-18 «Крупнее» дважды", async () => {
    await page.getByRole("button", { name: "Крупнее" }).click();
    await page.getByRole("button", { name: "Крупнее" }).click();
  });
  await osm.check("3-18 Двигать пальцем", async () => {
    const box = (await page.getByTestId("tree").boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + Math.min(box.height, 400) / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 120, y - 60, { steps: 6 });
    await page.mouse.up();
  });
  await osm.check("3-18 «Мельче»", () => page.getByRole("button", { name: "Мельче" }).click());
  await osm.check("3-18 «К рассказчику»: рассказчик в окне", async () => {
    await page.getByRole("button", { name: "К рассказчику" }).click();
    await page.waitForTimeout(600);
    expect((await vidno(page, /книга/)).length, "карточка рассказчика видна").toBeGreaterThan(0);
  });
  await osm.check("3-19 «+ ещё N» раскрывает ветку", async () => {
    const more = page.getByTestId("tree-more");
    const n = await more.count();
    const was = await page.getByTestId("tree-person").count();
    osm.note(`свёрнутых веток: ${n}, карточек: ${was}`);
    expect(n).toBeGreaterThan(0);
    // ветка может лежать за краем окна древа: человек бы его подвинул
    await more.first().dispatchEvent("click");
    await expect.poll(() => page.getByTestId("tree-person").count()).toBeGreaterThan(was);
    expect(await more.count()).toBe(n - 1);
  });
  await osm.check("3-19 «покажите всех»: столько же, сколько в списке", async () => {
    await page.getByText("покажите всех").click();
    await expect(page.getByTestId("tree-more")).toHaveCount(0);
    const tree = await page.getByTestId("tree-person").count();
    await page.getByRole("tab", { name: "Списком" }).click();
    const spisok = await page.getByTestId("tree-list").getByRole("button").count();
    osm.note(`на древе ${tree}, в списке ${spisok}, людей в базе ${(await lyudi(b.id)).length}`);
    expect(spisok).toBe(tree);
  });
  await osm.check("3-18 Карточка открывается из списка", async () => {
    await page.getByTestId("tree-list").getByRole("button").nth(3).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(400);
  });
  await osm.check("3-32 PDF: страницы древа большой семьи", async () => {
    await glava(b.id);
    expect((await page.request.post(`/api/books/${b.id}/build?token=${b.token}`)).status()).toBe(200);
    await osm.pdf(`/api/books/${b.id}/pdf?token=${b.token}`);
  }, { shot: true });
});

osmotr("Древо: правки людей", { role: "владелец", timeoutMin: 14 }, async ({ page, osm }) => {
  const b = await osm.step("Книга бабушки с людьми", () => vladelec(osm, { what: "правки", page, src: ownBook("mother-side") }), { shot: false });
  const tree = async () => {
    await page.goto(`/f/${b.token}/tree`);
    await expect(page.getByTestId("tree-person").first()).toBeVisible();
  };
  const dlg = page.getByRole("dialog");
  await osm.step("3-20 Карточка человека", async () => {
    await tree();
    await list(page, /Тарас/);
  });
  await osm.check("3-20 «Исправить»: поля, «Отмена» ничего не меняет", async () => {
    await dlg.getByRole("button", { name: "✎ Исправить" }).click();
    await dlg.getByLabel("Имя", { exact: true }).fill("Не Тот");
    await page.waitForTimeout(300);
    await dlg.getByRole("button", { name: "Отмена" }).click();
    await expect(dlg).toContainText("Тарас");
    expect(await lyudi(b.id)).toContain("Мельник Тарас");
  });
  await osm.check("3-20 Заполнить все поля", async () => {
    await dlg.getByRole("button", { name: "✎ Исправить" }).click();
    await dlg.getByLabel("Имя", { exact: true }).fill("Мельник Тарас Остапович");
    const ko = dlg.getByLabel("По-корейски");
    if (await ko.count()) await ko.fill("타라스");
    else osm.note("поля «По-корейски» нет: в книге не выбран корейский");
    await dlg.getByLabel("Год рождения").fill("1950");
    await dlg.getByLabel("Год смерти").fill("2010");
    await dlg.getByLabel("Где родились").fill("село Вымышленное");
  });
  await osm.check("3-20 «Сохранить»: видно на карточке и древе", async () => {
    await dlg.getByRole("button", { name: "Сохранить" }).click();
    await expect(page.getByRole("status")).toContainText("Сохранили");
    await page.getByRole("tab", { name: "Древом" }).click();
    await expect(karta(page, "Тарас")).toContainText("1950");
  });
  const otkaz = async (title: string, fill: () => Promise<void>, re: RegExp) =>
    osm.check(title, async () => {
      await tree();
      await list(page, /Тарас/);
      await dlg.getByRole("button", { name: "✎ Исправить" }).click();
      await fill();
      await dlg.getByRole("button", { name: "Сохранить" }).click();
      await page.waitForTimeout(2_000);
      osm.note(`на экране: ${(await page.getByRole("status").allInnerTexts()).join(" / ")}; лист открыт: ${await dlg.isVisible()}`);
      expect((await vidno(page, re)).length, "отказ виден, лист не мешает").toBeGreaterThan(0);
    });
  await otkaz("3-21 Год 1700", () => dlg.getByLabel("Год рождения").fill("1700"), /1800/);
  await otkaz("3-21 Умер раньше, чем родился", () => dlg.getByLabel("Год смерти").fill("1900"), /раньше/i);
  await otkaz("3-21 Пустое имя", () => dlg.getByLabel("Имя", { exact: true }).fill(""), /Напишите имя/i);
  await osm.check("3-21 Место длиннее 80 знаков", async () => {
    await tree();
    await list(page, /Тарас/);
    await dlg.getByRole("button", { name: "✎ Исправить" }).click();
    await dlg.getByLabel("Где родились").fill("Очень длинное село ".repeat(8));
    osm.note(`в поле знаков: ${(await dlg.getByLabel("Где родились").inputValue()).length}`);
    await dlg.getByRole("button", { name: "Сохранить" }).click();
    await page.waitForTimeout(2_000);
    osm.note(`на экране: ${(await page.getByRole("status").allInnerTexts()).join(" / ")}`);
  });
  await osm.check("3-24 «Добавить» спит, пока нет имени, роли и «для кого»", async () => {
    await tree();
    const add = page.getByRole("button", { name: "Добавить", exact: true });
    await add.scrollIntoViewIfNeeded();
    await expect(add).toBeDisabled();
  });
  const dobavit = async (name: string) => {
    await page.getByPlaceholder("Имя, например: Ли Мария").fill(name);
    await page.getByLabel("Кем приходится").last().selectOption("son");
    await page.getByLabel("Для кого").last().selectOption({ label: "Зоя Мельник" });
    await page.getByRole("button", { name: "Добавить", exact: true }).click();
  };
  await osm.check("3-24 Добавить сына: на древе, поля пусты", async () => {
    await dobavit("Мельник Остап");
    await expect(page.getByRole("status")).toContainText("Добавили на древо");
    await expect(page.getByPlaceholder("Имя, например: Ли Мария")).toHaveValue("");
    await expect(karta(page, "Мельник Остап")).toHaveCount(1); // не «Остап»: так зовут и по отчеству
  });
  await osm.check("3-24 Такой уже есть: отказ", async () => {
    await dobavit("Мельник Остап");
    await page.waitForTimeout(2_000);
    const otvet = await vidno(page, /уже есть/);
    osm.note(`на экране: ${otvet.join(" / ")}`);
    expect(otvet.length, "отказ виден рядом с кнопкой").toBeGreaterThan(0);
    expect((await lyudi(b.id)).filter((n) => n === "Мельник Остап")).toHaveLength(1);
  });
  await osm.check("3-22 «Это тот же человек…»: выбрать второго", async () => {
    await tree();
    await list(page, /Остап(?!ович)/);
    await dlg.getByRole("button", { name: /Это тот же человек/ }).click();
    const kto = dlg.locator("select").first();
    await kto.selectOption((await kto.locator("option").filter({ hasText: "Мельник Тарас Остапович" }).first().getAttribute("value"))!);
  });
  await osm.check("3-22 «Объединить» → «Да, это один человек»", async () => {
    await dlg.getByRole("button", { name: "Объединить" }).click();
    await page.waitForTimeout(300);
    await dlg.getByRole("button", { name: "Да, это один человек" }).click();
    await expect(page.getByRole("status")).toContainText("Объединили");
    expect(await lyudi(b.id)).not.toContain("Мельник Остап");
  });
  await osm.check("3-25 Добавить фото", async () => {
    await tree();
    await list(page, /Тарас/);
    await dlg.getByTestId("photo-input").setInputFiles({ name: "a.jpg", mimeType: "image/jpeg", buffer: await foto(page, "#7a4a2a") });
    await expect(page.getByRole("status")).toContainText("Фото сохранили");
  });
  await osm.check("3-25 «Другое фото» и «Убрать фото» на карточке", async () => {
    if (!(await dlg.isVisible())) await list(page, /Тарас/);
    await expect(dlg.getByText("Другое фото")).toBeVisible();
    await expect(dlg.getByRole("button", { name: "Убрать фото" })).toBeVisible();
    await page.waitForTimeout(800);
  });
  await osm.check("3-25 Файл не картинка: понятный отказ", async () => {
    await dlg.getByTestId("photo-input").setInputFiles({ name: "note.txt", mimeType: "text/plain", buffer: Buffer.from("не фото") });
    await page.waitForTimeout(2_000);
    expect((await vidno(page, /фото не открылось/i)).length, "отказ виден").toBeGreaterThan(0);
  });
  await osm.check("3-25 «Убрать фото»", async () => {
    if (!(await dlg.isVisible())) await list(page, /Тарас/);
    await dlg.getByRole("button", { name: "Убрать фото" }).click();
    await expect(page.getByRole("status")).toContainText("Фото убрали");
  });
  const p = await osm.person();
  await osm.step("3-27 Читатель открывает карточку на древе", async () => {
    const mail = osm.email("chitatel");
    await osm.login(mail, p);
    await uchastnik(mail, b.id, "viewer");
    await p.goto(`/f/${b.token}/tree`);
    await list(p, /Тарас/);
  }, { page: p });
  await osm.check("3-27 Только смотреть", async () => {
    const d = p.getByRole("dialog");
    for (const t of [/Исправить/, /тот же человек/, /Добавить фото/, /Записать историю/]) await expect(d.getByText(t), String(t)).toHaveCount(0);
    await p.keyboard.press("Escape");
    await expect(p.getByRole("button", { name: "Добавить", exact: true })).toHaveCount(0);
  }, { page: p });
  await osm.check("3-17 Читатель у пустого древа: без «вручную»", async () => {
    const e = await osm.start({ what: "пустая", page: await osm.person() });
    const mail = osm.email("chitatel");
    await uchastnik(mail, e.id, "viewer");
    await p.goto(`/f/${e.token}/tree`);
    await expect(p.getByText("Древо появится, когда соберётся первая глава.", { exact: true })).toBeVisible();
  }, { page: p });
});

osmotr("Древо: из рассказов — главы, «Ещё в рассказах», родство", { role: "владелец", timeoutMin: 12 }, async ({ page, osm }) => {
  const b = await osm.step("Книга с людьми", () => vladelec(osm, { what: "родство", page, src: ownBook("father-side") }), { shot: false });
  const kto = (value: string, relation: string | null) => ({ type: "person", value, relation });
  await glava(b.id, { title: "Брат Семён", text: "Дочь брата Айша приезжала летом. Внук брата Рустам служил на море. Брат жены Эдуард чинил лодки.", facts: [kto("Семён", "брат"), kto("Айша", "дочь брата"), kto("Рустам", "внук брата"), kto("Эдуард", "брат жены"), kto("Архип", "крёстный соседа"), kto("Василиса", null)] });
  await glava(b.id, { block: "childhood", question: "childhood-01", title: "Вечера во дворе", text: "Муж соседки Зинаиды, Серафим, играл на баяне. Пришла соседка Полина с мужем, его звали Аркадий.", facts: [kto("Зинаида", "соседка"), kto("Серафим", "муж"), kto("Полина", "соседка"), kto("Аркадий", "муж")] });
  await glava(b.id, { block: "love", question: "love-01", title: "Сосед Матвей", text: "Жена соседа Матвея, Клавдия, пекла хлеб на всю улицу.", facts: [kto("Матвей", "сосед"), kto("Клавдия", "жена")] });
  await osm.check("3-N01 Чужие муж и жена: не на древе, ждут в «Ещё в рассказах»", async () => {
    await page.goto(`/f/${b.token}/tree`);
    await expect(page.getByTestId("tree-person").first()).toBeVisible();
    for (const n of ["Серафим", "Аркадий", "Клавдия"]) {
      await expect(karta(page, n)).toHaveCount(0);
      await expect(page.getByRole("button", { name: new RegExp(`${n}.*поставить на древо`, "i") })).toHaveCount(1);
    }
  });
  await osm.step("3-29 Составное родство на древе", async () => {
    await page.goto(`/f/${b.token}/tree`);
    await expect(page.getByTestId("tree-person").first()).toBeVisible();
    const t = async (n: string) => (await karta(page, n).allInnerTexts()).join("/").replace(/\s+/g, " ") || "нет на древе";
    osm.note(`Айша: ${await t("Айша")}; Рустам: ${await t("Рустам")}; Эдуард: ${await t("Эдуард")}`);
    osm.note(`ниже: ${(await page.locator("main").innerText()).split("Ещё в рассказах")[1]?.replace(/\s+/g, " ").slice(0, 200) ?? "раздела «Ещё в рассказах» нет"}`);
  });
  await osm.check("3-29 Списком: кто кем приходится", async () => {
    await page.getByRole("tab", { name: "Списком" }).click();
    const s = (await page.getByTestId("tree-list").innerText()).replace(/\s+/g, " ");
    osm.note(s.slice(0, 700));
    expect(s).toMatch(/Айша[^А-Я]*племянниц/i);
    expect(s).toMatch(/Рустам[^А-Я]*внучатый племянник/i);
  });
  await osm.check("3-23 Человек из «Ещё в рассказах»: «Поставить на древо»", async () => {
    await page.getByRole("tab", { name: "Древом" }).click();
    await page.getByRole("button", { name: /Архип.*поставить на древо/i }).click();
    const d = page.getByRole("dialog");
    await expect(d).toBeVisible();
    if (await d.getByRole("button", { name: "Поставить на древо" }).isVisible()) await d.getByRole("button", { name: "Поставить на древо" }).click();
    await d.getByLabel("Кем приходится").selectOption({ index: 1 });
    const komu = d.getByLabel("Для кого"); // у имени в списке в скобках ещё и родство
    await komu.selectOption((await komu.locator("option").filter({ hasText: "Орлов Пётр Назарович" }).first().getAttribute("value"))!);
    osm.note(`роль: ${await d.getByLabel("Кем приходится").evaluate((e: HTMLSelectElement) => e.selectedOptions[0]!.text)}`);
  });
  await osm.check("3-23 «Поставить»", async () => {
    await page.getByRole("dialog").getByRole("button", { name: "Поставить", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Поставили на место");
    await expect(karta(page, "Архип")).toHaveCount(1);
  });
  await osm.check("3-23 «Поставить на место» у стоящего", async () => {
    const d = await list(page, /Архип/);
    await d.getByRole("button", { name: "Поставить на место" }).click();
    await d.getByLabel("Кем приходится").selectOption({ index: 5 });
    const komu = d.getByLabel("Для кого");
    await komu.selectOption((await komu.locator("option").filter({ hasText: "Орлов Пётр Назарович" }).first().getAttribute("value"))!);
    await page.waitForTimeout(300);
    await d.getByRole("button", { name: "Поставить", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Поставили на место");
    await page.getByRole("tab", { name: "Древом" }).click();
    await expect(karta(page, "Архип")).toHaveCount(1);
  });
  await osm.check("3-28 «Вспоминают в главах»: глава и человек в ней", async () => {
    await page.goto(`/f/${b.token}/tree`);
    const d = await list(page, /Айша/);
    await d.locator('a[href*="/chapter/"]').first().click();
    await expect(page.getByText(/Айша/).first()).toBeVisible();
  });
  await osm.check("3-28 «Записать историю …»: старт с именем", async () => {
    await page.goto(`/f/${b.token}/tree`);
    const d = await list(page, /Тамара/);
    osm.note(`кнопка: ${await d.getByTestId("record-story").innerText()}`);
    await d.getByTestId("record-story").click();
    await expect(page).toHaveURL(/\/start/);
    await page.waitForTimeout(1_000);
    osm.note(`имя в старте: ${await page.getByLabel("Имя, как зовут в семье").inputValue().catch(() => "поле ещё не показано")}`);
  });
  await osm.check("3-31 Порядок в ряду постоянный", async () => {
    const order = async () => {
      await page.goto(`/f/${b.token}/tree`);
      await expect(page.getByTestId("tree-person").first()).toBeVisible();
      return page.getByTestId("tree-person").evaluateAll((e) => e.map((x) => [x.textContent, Math.round(x.getBoundingClientRect().left - e[0]!.getBoundingClientRect().left)].join("@")));
    };
    const one = await order();
    expect(await order()).toEqual(one);
    expect(await order()).toEqual(one);
  });
  await osm.check("3-31 3-32 PDF с древом", async () => {
    expect((await page.request.post(`/api/books/${b.id}/build?token=${b.token}`)).status()).toBe(200);
    await osm.pdf(`/api/books/${b.id}/pdf?token=${b.token}`);
  }, { shot: false });
  await flagi(b.id, ["!kin_phrases", "!tree_order"]);
  await osm.check("3-30 kin_phrases и tree_order выключены", async () => {
    await page.goto(`/f/${b.token}/tree`);
    await page.getByRole("tab", { name: "Списком" }).click();
    const s = (await page.getByTestId("tree-list").innerText()).replace(/\s+/g, " ");
    osm.note(s.slice(0, 700));
    for (const n of ["Айша", "Рустам", "Архип", "Тамара"]) expect(await page.locator("main").innerText(), n).toContain(n);
  });
});

osmotr("Фото рассказчика: страница книги и древо", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const b = await osm.step("Книга с людьми", () => vladelec(osm, { what: "фото", page, src: ownBook("father-side") }), { shot: false });
  const knopka = page.getByRole("button", { name: /фото рассказчика/i }).first();
  // постоянного поля файла на странице нет: выбор открывается нажатием на фото
  const vybrat = async (f: { name: string; mimeType: string; buffer: Buffer }) => {
    const [ch] = await Promise.all([page.waitForEvent("filechooser"), knopka.click()]);
    await ch.setFiles(f);
  };
  await osm.check("3-26 Фото рассказчика на странице книги", async () => {
    await page.goto(`/f/${b.token}`);
    await vybrat({ name: "b.jpg", mimeType: "image/jpeg", buffer: await foto(page, "#2a5a7a") });
    await expect(page.getByRole("button", { name: "Другое фото рассказчика" })).toBeVisible({ timeout: 30_000 });
    await page.evaluate(() => scrollTo(0, 0));
  });
  await osm.check("3-26 То же фото у рассказчика на древе", async () => {
    await page.goto(`/f/${b.token}/tree`);
    await expect(page.getByTestId("tree-person").locator("img").first()).toBeVisible();
    await page.getByTestId("tree-person").locator("img").first().scrollIntoViewIfNeeded();
  });
  await osm.check("3-26 Файл не картинка: понятный отказ на странице книги", async () => {
    await page.goto(`/f/${b.token}`);
    await vybrat({ name: "note.txt", mimeType: "text/plain", buffer: Buffer.from("не фото") });
    await expect(page.getByText(/фото не открылось/i)).toBeVisible();
  });
});
