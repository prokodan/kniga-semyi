// Путь семьи (I13): новая семья — старт (+ галочка согласия, #577) → ответ → уточнение → глава RU | KR → страница голоса по QR;
// демо-семья I12 — правка черновика → книга PDF → оплата (демо) и допы → сказка.
// Микрофон — загрузка файла (запись через MediaRecorder проверяется руками на телефоне).
import { expect, test } from "@playwright/test";
import editFixture from "@/fixtures/ai/edit.json";
import taleFixture from "@/fixtures/ai/tale.json";
import translateFixture from "@/fixtures/ai/translate.json";
import { FIXTURE_ENTITIES, FIXTURE_FAMILY, FIXTURE_STORY_SEEDS, FIXTURE_TALE } from "@/fixtures/sample/family";
import { audioFile, reloadUntil, continueAfterChapter, firstStoryLink, agreeConsent, openFirstSection, startFirstStory, SAVED_ADD, SAVED_WAIT, SAVED } from "./support";
import { openFold } from "./plan-shop";

const T = FIXTURE_FAMILY.access_token;
// Уточнение на короткий ответ: заглушки ИИ или (#105, флаг lang_kk — в e2e включены все флаги) шаблон без ИИ
const FOLLOWUP =
  /^А (сколько вам тогда было лет и где это было|где это было — какое это было место|примерно в каком году это было|кто был рядом с вами тогда|как звали этого человека|чем тогда занимались в вашей семье|что вам особенно запомнилось(?: о [^—?]+)? — может, какая-то мелочь)\?$/;

test("новая семья: старт → согласие → ответ → уточнение → глава RU | KR → голос по QR", async ({ page }) => {
  const familyName = `Книга семьи E2E ${Date.now().toString(36)}`;

  await test.step("старт: создать книгу", async () => {
    await page.goto("/start?country=KZ&pack=koryo"); // #301: ссылка АКНЦ — корё-сарам и RU + KR по умолчанию (как было)
    await page.getByLabel("Как назовём книгу?").fill(familyName);
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
    await page.getByLabel("Год рождения").fill("1941");
    await page.getByLabel("Где родились").fill("Уштобе");
    await page.getByLabel(/Имя по-корейски/).fill("김마리아");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await expect(page.getByRole("heading", { name: familyName })).toBeVisible();
  });
  const token = new URL(page.url()).pathname.split("/").pop()!;
  expect(token).toMatch(/^[0-9a-f]{64}$/);

  await test.step("#577: согласие — галочкой на /start, голосового шага нет", async () => {
    await expect(page.getByRole("link", { name: "Начать: согласие на запись" })).toHaveCount(0);
    await expect(page.getByTestId("book-hub")).toBeVisible(); // чат 2C-7: страница семьи — хаб книги
    await startFirstStory(page);
  });

  let question = "";
  await test.step("ответ: короткая запись → агент задаёт уточнение", async () => {
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).toBeVisible({ timeout: 30_000 });
    question = (await h1.textContent())!.trim();
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
    await expect(page.getByRole("heading", { level: 1, name: FOLLOWUP })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/· уточнение/)).toBeVisible();
  });

  await test.step("ответ на уточнение → следующий вопрос", async () => {
    await page.locator('input[type="file"]').setInputFiles(audioFile("utochnenie.wav", 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ADD)).toBeVisible(SAVED_WAIT);
    await continueAfterChapter(page); // #414 п. 5: «Посмотреть главу» → «Следующий вопрос»
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).not.toHaveText(FOLLOWUP, { timeout: 60_000 });
    await expect(h1).not.toHaveText(question);
    await expect(page.getByText(/· уточнение/)).toBeHidden();
  });

  await test.step("хаб → раздел → рассказ RU | KR", async () => {
    await page.goto(`/f/${token}`);
    await openFirstSection(page);
    const chapter = firstStoryLink(page);
    await reloadUntil(page, () => expect(chapter).toContainText("читать →", { timeout: 2000 }));
    await chapter.click();
    await expect(page.getByRole("heading", { name: editFixture.title })).toBeVisible();
    await page.getByRole("tab", { name: "한국어" }).click();
    await expect(page.getByRole("heading", { name: translateFixture.title_ko })).toBeVisible();
    await page.getByRole("tab", { name: "Русский" }).click();
    await expect(page.getByText("Наведите камеру — и услышите голос")).toBeVisible();
    await expect(page.locator("section svg").first()).toBeVisible();
  });

  await test.step("QR → страница голоса без токена", async () => {
    const href = await page.getByRole("link", { name: "Открыть страницу голоса" }).getAttribute("href");
    expect(href).toMatch(/\/listen\/[0-9a-f-]{36}\?s=/);
    expect(href).not.toContain(token);
    await page.goto(href!);
    await expect(page.getByRole("heading", { level: 1, name: "Бабушка Мария" })).toBeVisible();
    await expect(page.getByText("김마리아")).toBeVisible();
    await expect(page.locator("audio")).toHaveCount(1);
  });
});

test("демо: правка черновика → глава с новым заголовком", async ({ page }) => {
  const story = FIXTURE_STORY_SEEDS.at(-1)!;
  const title = `${story.edit.title} · ${test.info().project.name} ${Date.now().toString(36)}`;
  // В правку попадают кнопкой из главы, а не по адресу.
  await page.goto(`/chapter/${story.id}?token=${T}`);
  await page.getByRole("link", { name: /Исправить имена и даты/ }).click();
  await page.waitForURL(/\/draft\//);
  await expect(page.getByRole("heading", { name: "Исправить главу" })).toBeVisible();
  await expect(page.getByLabel("Заголовок главы")).toHaveValue(/\S/);
  await page.getByLabel("Заголовок главы").fill(title);
  await page.getByRole("button", { name: "Сохранить", exact: true }).click();
  await expect(page.getByText("Сохранить правки?")).toBeVisible();
  await page.getByRole("button", { name: "Да, сохранить" }).click();
  await page.waitForURL(/\/chapter\//, { timeout: 30_000 });
  await reloadUntil(page, () => expect(page.getByRole("heading", { name: title })).toBeVisible({ timeout: 2000 }));
});

test("демо: словарь имён заполнен (seed-fixture, #125)", async ({ page }) => {
  await page.goto(`/f/${T}/names`);
  await expect(page.getByRole("heading", { name: /Словарь имён/ })).toBeVisible();
  for (const e of FIXTURE_ENTITIES.filter((x) => x.kind !== "word").slice(0, 3)) {
    await expect(page.getByText(new RegExp(`^${e.name_ru}`)).first()).toBeVisible();
  }
  await expect(page.getByText("우슈토베").first()).toBeVisible();
});

test("демо: книга PDF — открыть, скачать, пересобрать", async ({ page }) => {
  await page.goto(`/book/${T}`);
  await expect(page.getByText(/Книга готова:/)).toBeVisible();
  const href = await page.getByRole("link", { name: "Открыть книгу (PDF)" }).getAttribute("href");
  const pdf = await page.request.get(href!);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");

  await page.getByRole("button", { name: "Пересобрать с новыми главами" }).click();
  await expect(page.getByText(/Книга готова: \d+ стр\./)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole("link", { name: "Скачать PDF" })).toBeVisible();
});

test("демо: оплата (демо) → допы → сказка", async ({ page }) => {
  await test.step("выбор книги и допа, «Оплатить (демо)»", async () => {
    // чат 2C-7: на хабе книги кнопки «Выбрать книгу» нет — оплата открывается своей страницей
    await page.goto(`/checkout/${T}`);
    const total = page.getByText("Итого").locator("..");
    // демо общее для iPhone и Android: у второго прогона «Стандарт» уже куплена (#1943) — её не продаём второй раз
    const again = (await page.getByTestId("edition-card-standard").getAttribute("data-state")) === "owned";
    if (again) {
      await expect(page.locator('input[name="plan"][value="digital-2"]')).not.toBeChecked();
      await page.goto(`/checkout/${T}?plan=digital-2`);
      await expect(page.getByTestId("checkout-owned")).toBeVisible();
      await expect(page.getByTestId("checkout-pay")).toHaveCount(0);
      await page.goto(`/f/${T}?paid=1`);
      return;
    }
    // По умолчанию — «Стандарт» цифровой книги (слайд питча), допы не отмечены
    await expect(page.getByRole("radio", { checked: true })).toHaveValue("digital-2");
    await expect(total).toContainText("14 900 ₸");
    // S1а (флаг payments_v2 — в e2e флаги включены): цены экономики 05.12. «Короткая» — 12 900 ₸
    await page.getByRole("radio").first().check();
    await expect(total).toContainText(/12\s900\s₸/);
    await page.getByRole("radio").nth(1).check();
    await expect(total).toContainText("14 900 ₸");
    // «История для самых маленьких» — подарок, без галочки; платных допов на этом экране нет; «Семья+» — «скоро»
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await openFold(page, "codes"); // П1 (pay_one_screen): коды, подарок и «скоро» свёрнуты
    await openFold(page, "more");
    await expect(page.getByText("в подарок")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Код общины (если есть)" })).toBeVisible();
    await expect(page.getByText("Пакет «Наследие»")).toBeVisible();
    await expect(page.getByText("9 900 ₸/год")).toBeVisible();
    await page.getByRole("button", { name: "Оплатить (демо)" }).click();
    await page.waitForURL(new RegExp(`/f/${T}\\?paid=1`));
  });

  await test.step("после оплаты — сразу в книгу: «Спасибо» и дополнения там", async () => {
    const card = page.getByTestId("hub-paid");
    await expect(card).toHaveAttribute("data-state", "paid");
    await expect(card).toContainText(/Цифровая · Стандарт · 14\s900/);
    await expect(page.getByTestId("hub-paid-more")).toHaveAttribute("href", `/checkout/${T}/plan`);
  });

  await test.step("допы после оплаты", async () => {
    await page.goto(`/extras/${T}?paid=1`);
    await expect(page.getByText("Оплачено (демо) · 결제 완료 (데모)")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Спасибо! Книга заказана" })).toBeVisible();
    await expect(page.getByText(/Цифровая · Стандарт · 14\s900/)).toBeVisible();
    // Ф2 (флаг payments_v2 — в e2e включён): «Дополнения» — только купленное и открытое; купить — «Тариф и покупки»
    await expect(page.getByRole("heading", { level: 1, name: "Дополнения" })).toBeVisible();
    await expect(page.getByTestId("additions-shop")).toHaveAttribute("href", `/checkout/${T}/plan`);
    // #532: «История для самых маленьких» — подарок (демо-семья сцены — открыт)
    await page.getByRole("link", { name: "Открыть подарок" }).click();
    await page.waitForURL(/\/little-story$/);
  });

  await test.step("сказка: листается, картинки на месте, «Написать заново» в mock", async () => {
    await expect(page.getByRole("heading", { level: 1, name: "История для самых маленьких" })).toBeVisible();
    // #327: демо общее для iPhone и Android — второй прогон видит сказку уже «написанной заново» первым
    const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const title = new RegExp(`^(${esc(FIXTURE_TALE.title)}|${esc(taleFixture.title)})$`);
    await expect(page.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await page.getByRole("button", { name: "Следующая страница" }).click();
    await expect(page.getByAltText("Картинка к странице 1")).toBeVisible();
    await expect(page.getByText(`1 / ${FIXTURE_TALE.pages.length}`)).toBeVisible();

    await page.getByRole("button", { name: "Написать сказку заново" }).click();
    await expect(page.getByRole("heading", { level: 2, name: taleFixture.title })).toBeVisible({ timeout: 60_000 });
    // Имени внука не задавали — в сказке не должно появиться выдуманное имя (#44)
    await expect(page.getByText(/^для /)).toHaveCount(0);
  });
});
