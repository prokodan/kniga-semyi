// #235: древо семьи (флаг family_tree; в e2e FLAGS_ON не задан → все флаги включены). Демо-семья Ким: древо из её
// 7 глав без ИИ, правка (годы, имя отцу, новый человек), «Записать историю жены» → /start с предзаполнением.
// Имя файла *.family.spec.ts — его берут проекты iphone и pixel (playwright.config.ts). Снимки — e2e-screens/tree/.
import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";

const T = FIXTURE_FAMILY.access_token;

async function shot(page: Page, project: string, name: string) {
  await page.screenshot({ path: `e2e-screens/tree/${project}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка страницы (${scroll} > ${width})`).toBeLessThanOrEqual(width);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("button, a")]
      .map((b) => ({ t: (b.textContent ?? "").trim().slice(0, 30), r: b.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 47.5)
      .map(({ t, r }) => `«${t}» ${Math.round(r.height)} px`),
  );
  expect.soft(small, `${name}: кнопки и ссылки ниже 48 px`).toEqual([]);
}

test("демо: древо семьи — само из глав, правка, «Записать историю жены»", async ({ page }, info) => {
  const p = info.project.name;
  await page.goto(`/f/${T}`);
  await page.getByTestId("tile-tree").click(); // чат 2C-7: хаб книги — плитка «Древо»
  await expect(page.getByRole("heading", { name: /Древо семьи/ })).toBeVisible();

  const people = page.getByTestId("tree-person");
  await expect(people.first()).toBeVisible();
  expect(await people.count()).toBeGreaterThanOrEqual(5); // Ким, жена, папа, мама, брат
  await expect(people.filter({ hasText: "Ким Чер Су" })).toBeVisible(); // карточка древа, а не полоска «Книга: …» (Р2б)
  const wife = page.getByRole("button", { name: /Валентина, жена/ });
  await expect(wife).toBeVisible();
  await expect(page.getByRole("button", { name: /, папа/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /, мама/ })).toBeVisible();
  await expect(page.getByText("Анна Петровна").first()).toBeVisible(); // «Ещё в рассказах»: учительница — не родня
  await shot(page, p, "01-tree");

  // карточка жены: «Записать историю жены» → /start с её именем
  await wife.click();
  const sheet = page.getByRole("dialog");
  const record = sheet.getByTestId("record-story");
  await expect(record).toHaveText(/Записать историю жены/);
  await shot(page, p, "02-sheet");
  const href = (await record.getAttribute("href"))!;
  expect(href).toContain("/start?");
  expect(href).toContain("storyteller=");
  // #341: пакеты и языки этой семьи (демо Ким — корё-сарам, ru + корё мар, RU + KR)
  const q = new URL(href, "http://x").searchParams;
  expect(q.getAll("pack")).toEqual(["koryo"]);
  expect(q.get("spoken")).toBe("ru,koryo");
  expect(q.get("langs")).toBe("ru,ko");

  // годы жены
  await sheet.getByRole("button", { name: "✎ Исправить" }).click();
  await sheet.getByLabel("Год рождения").fill("1943");
  // #457: место рождения человека древа — поле «Где родились» на листе
  await sheet.getByLabel("Где родились").fill("Уштобе");
  await shot(page, p, "03-edit");
  // #1926: отказ и обрыв связи — в самом листе, над «Сохранить»; введённое на месте
  await sheet.getByLabel("Год смерти").fill("1900");
  await sheet.getByRole("button", { name: "Сохранить" }).click();
  const refusal = sheet.getByTestId("tree-refusal");
  await expect(refusal).toHaveText("Год смерти раньше года рождения");
  await expect(refusal).toBeInViewport();
  await sheet.getByLabel("Год смерти").fill("");
  const cut = (url: URL) => url.pathname.endsWith("/tree");
  await page.route(cut, (r) => (r.request().method() === "POST" ? r.abort("internetdisconnected") : r.fallback()));
  await sheet.getByRole("button", { name: "Сохранить" }).click();
  await expect(refusal).toHaveText("Нет связи. Проверьте интернет и попробуйте ещё раз.");
  await expect(sheet.getByLabel("Год рождения")).toHaveValue("1943");
  await page.unroute(cut);
  await sheet.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByRole("status")).toContainText("Сохранили");
  await expect(page.getByRole("button", { name: /Валентина, жена, 1943/ })).toBeVisible();
  if (await page.getByRole("dialog").isVisible()) await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Валентина, жена, 1943/ }).click();
  await expect(page.getByRole("dialog").getByText("родилась Уштобе")).toBeVisible();
  const withPlace = new URL((await page.getByRole("dialog").getByTestId("record-story").getAttribute("href"))!, "http://x").searchParams;
  expect(withPlace.get("birthPlace")).toBe("Уштобе");
  expect(withPlace.get("birthYear")).toBe("1943");
  await page.keyboard.press("Escape");

  // имя отцу: на древе — имя, подпись «папа» остаётся
  const papa = page.getByRole("button", { name: /, папа/ });
  await papa.click();
  await page.getByRole("dialog").getByRole("button", { name: "✎ Исправить" }).click();
  await page.getByRole("dialog").getByLabel("Имя").fill("Ким Ён Хо");
  await page.getByRole("dialog").getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByRole("button", { name: /Ким Ён Хо, папа/ })).toBeVisible();

  // добавить человека
  const son = `Ким Олег ${p} ${Date.now().toString(36)}`;
  await page.getByLabel("Имя", { exact: true }).last().fill(son);
  await page.getByLabel("Кем приходится").last().selectOption("son");
  await page.getByLabel("Для кого").last().selectOption({ label: "Ким Чер Су" });
  await page.getByRole("button", { name: "Добавить", exact: true }).click();
  await expect(page.getByRole("button", { name: new RegExp(`${son}, сын`) })).toBeVisible();
  await shot(page, p, "04-after-edit");

  // И2 (books_nav): демо-семью тем временем могли оплатить соседние тесты — обещание на /start такое же, как на странице книги:
  // оплачена ровно одна — «со скидкой», иначе — ничего
  await page.goto(`/f/${T}`);
  await expect(page.getByTestId("tile-tree")).toBeVisible();
  const promised = await page.locator('[data-testid="second-book"][data-offer="discount"]').count();

  // вторая книга: /start с предзаполнением
  await page.goto(`${href}&country=KZ`); // С1: шаг страны проверяет start-region.family.spec.ts
  await expect(page.locator('input[name="storytellerName"]')).toHaveValue("Валентина");
  // #415 / #416: пол с древа — «Женщина» отмечено заранее (флаг storyteller_gender; в e2e все флаги включены)
  await expect(page.locator('input[name="storytellerGender"][value="f"]')).toBeChecked();
  await expect(page.getByText(/Вторая книга в семье/)).toHaveCount(promised);
  // #341: анкета не пустая — корё-сарам, корё мар и RU + KR отмечены, поле «Имя по-корейски» на месте
  await expect(page.locator('input[name="packs"][value="koryo"]')).toBeChecked();
  await expect(page.locator('input[name="spoken"][value="ru,koryo"]')).toBeChecked();
  await expect(page.locator('input[name="book"][value="ru,ko"]')).toBeChecked();
  await expect(page.getByLabel(/Имя по-корейски/)).toBeVisible();
  await shot(page, p, "05-start");
});

test("#341: /start со ссылки древа казахской семьи — пакет, язык рассказа и RU + KZ отмечены", async ({ page }) => {
  await page.goto("/start?country=KZ&from=x&book=Книга%20семьи&storyteller=Сәуле&pack=kz&spoken=ru%2Ckk&langs=ru%2Ckk");
  await expect(page.locator('input[name="packs"][value="kz"]')).toBeChecked();
  await expect(page.locator('input[name="packs"][value="koryo"]')).not.toBeChecked();
  await expect(page.locator('input[name="spoken"][value="ru,kk"]')).toBeChecked();
  await expect(page.locator('input[name="book"][value="ru,kk"]')).toBeChecked();
  // чужое значение — как без него: умолчание по пакетам
  await page.goto("/start?country=KZ&pack=kz&spoken=ru%2Ckoryo&langs=xx");
  await expect(page.locator('input[name="spoken"][value="ru"]')).toBeChecked();
  await expect(page.locator('input[name="book"][value="ru,kk"]')).toBeChecked();
});
