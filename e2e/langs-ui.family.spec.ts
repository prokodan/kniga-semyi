// #299 (+ #293 #294, часть #245): тексты интерфейса по языкам книги. Книга RU + KZ и «Только русский» — нигде нет
// корейского (согласие, книга, словарь имён, ожидание, глава, QR, /listen, черновик); RU + KR (демо Ким) — как было.
// Флаги в e2e включены все (FLAGS_ON не задан). Снимки 390×844 — e2e-screens/langs/ (артефакт CI).
// Имя *.family.spec.ts — проекты iphone и pixel.
import { expect, test, type Page } from "@playwright/test";
import editFixture from "@/fixtures/ai/edit.json";
import kkFixture from "@/fixtures/ai/translate.kk.json";
import { FIXTURE_FAMILY, FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { audioFile, reloadUntil, continueAfterChapter, firstStoryLink, agreeConsent, SAVED_ADD, SAVED_WAIT, SAVED, startFirstStory, openFirstSection } from "./support";

const SIZE = { width: 390, height: 844 } as const;
const HANGUL = /[가-힣]/;

async function shot(page: Page, name: string) {
  await page.setViewportSize(SIZE);
  await page.screenshot({ path: `e2e-screens/langs/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

/**
 * На странице нет корейского: ни слова «корейский», ни хангыля, ни элементов lang="ko".
 * `except` — блок, где язык — вариант выбора («Языки книги»: «Русский и корейский», «Добавить корейский»), не подпись.
 */
async function noKorean(page: Page, where: string, except?: string) {
  // except: смотрим детей <main>, кроме блока выбора языков
  const scope = except ? `main > :not(${except})` : "body";
  const text = (await page.locator(scope).allInnerTexts()).join("\n");
  expect.soft(text, `${where}: «корейск…»`).not.toMatch(/корейск/i);
  expect.soft(text, `${where}: хангыль`).not.toMatch(HANGUL);
  const ko = except ? page.locator(`main > :not(${except})[lang="ko"], main > :not(${except}) [lang="ko"]`) : page.locator('[lang="ko"]');
  await expect.soft(ko, `${where}: lang="ko"`).toHaveCount(0);
}

const CASES = [
  { id: "kz", choice: /^Русский и казахский/, langs: ["ru", "kk"], phrase: "казахский перевод" },
  { id: "ru", choice: /^Только русский/, langs: ["ru"], phrase: null },
] as const;

for (const c of CASES) {
  test(`книга ${c.id === "kz" ? "RU + KZ" : "только RU"}: без корейского в интерфейсе`, async ({ page }) => {
    await page.setViewportSize(SIZE);
    const familyName = `Книга семьи E2E langs ${c.id} ${Date.now().toString(36)}`;

    await test.step("старт: казахская семья, языки книги", async () => {
      await page.goto("/start?country=KZ");
      await page.getByLabel("Как назовём книгу?").fill(familyName);
      await page.getByLabel("Имя, как зовут в семье").fill("Әжем Гүлнар");
      await page.getByRole("checkbox", { name: "Корё-сарам" }).uncheck();
      await page.getByRole("checkbox", { name: "Казахская" }).check();
      await page.getByRole("radio", { name: c.choice }).check();
      await agreeConsent(page);
      await page.getByRole("button", { name: "Создать книгу" }).click();
      await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    });
    const token = new URL(page.url()).pathname.split("/").pop()!;
    expect(token).toMatch(/^[0-9a-f]{64}$/);

    await test.step("согласие: галочкой на /start (#577), экран согласия без корейского", async () => {
      await page.goto(`/consent/${token}`);
      await expect(page.getByText("Согласие есть ✓ Спасибо!")).toBeVisible();
      await noKorean(page, "согласие");
      await shot(page, `${c.id}-01-consent`);
      await page.goto(`/f/${token}`);
    });

    await test.step("ответ → уточнение (как в chapter-kk.family.spec)", async () => {
      await startFirstStory(page);
      const h1 = page.getByRole("heading", { level: 1 });
      await expect(h1).toBeVisible({ timeout: 30_000 });
      const question = (await h1.textContent())!.trim();
      await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
      await page.getByRole("button", { name: "Отправить рассказ" }).click();
      await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
      await expect(h1).not.toHaveText(question, { timeout: 60_000 });
      if (await page.getByText(/· уточнение/).isVisible()) {
        const followup = (await h1.textContent())!.trim();
        await page.locator('input[type="file"]').setInputFiles(audioFile("utochnenie.wav", 8));
        await page.getByRole("button", { name: "Отправить рассказ" }).click();
        await expect(page.getByText(SAVED_ADD)).toBeVisible(SAVED_WAIT);
        await continueAfterChapter(page); // #414 п. 5: «Посмотреть главу» → «Следующий вопрос»
        await expect(h1).not.toHaveText(followup, { timeout: 60_000 });
        await expect(page.getByText(/· уточнение/)).toBeHidden();
      }
    });

    let storyId = "";
    await test.step("глава готова; GET /api/stories — языки книги", async () => {
      await page.goto(`/f/${token}`);
      await openFirstSection(page); // чат 2C-7: рассказы — на странице раздела
      const chapter = firstStoryLink(page);
      storyId = (await chapter.getAttribute("href"))!.match(/\/chapter\/([0-9a-f-]{36})/)![1]!;
      await reloadUntil(page, async () => expect(chapter).toContainText("читать →", { timeout: 2000 }), 90_000);
      await page.goto(`/f/${token}`); // назад на хаб: «Языки книги» — внизу хаба
      await noKorean(page, "страница семьи", '[aria-labelledby="book-langs"]'); // #304: «우리 이야기», имя по-корейски, подписи разделов
      await shot(page, `${c.id}-00-family`);
      const view = await (await page.request.get(`/api/stories/${storyId}?token=${token}`)).json();
      expect(view.done).toBe(true);
      expect(view.book_langs).toEqual(c.langs);
      if (c.id === "kz") expect(view.kk?.title).toBe(kkFixture.title);
      else expect(view.kk).toBeUndefined();
    });

    await test.step("страница главы: QR без корейской строки", async () => {
      await page.goto(`/chapter/${storyId}?token=${token}`);
      await expect(page.getByRole("heading", { name: editFixture.title })).toBeVisible();
      await expect(page.getByText("Наведите камеру — и услышите голос")).toBeVisible();
      await noKorean(page, "глава");
      await shot(page, `${c.id}-02-chapter`);
    });

    await test.step("страница голоса /listen: второй язык — по книге", async () => {
      const href = (await page.getByRole("link", { name: "Открыть страницу голоса" }).getAttribute("href"))!;
      await page.goto(href);
      await expect(page.getByText("Голос записан семьёй для книги внукам.")).toBeVisible();
      if (c.id === "kz") await expect(page.locator('[lang="kk"]').filter({ hasText: kkFixture.title })).toBeVisible();
      else await expect(page.locator('[lang="kk"]')).toHaveCount(0);
      await noKorean(page, "/listen");
      await shot(page, `${c.id}-03-listen`);
    });

    await test.step("черновик, словарь имён, книга — без корейского", async () => {
      await page.goto(`/draft/${storyId}?token=${token}`);
      await expect(page.getByRole("heading", { name: "Исправить главу" })).toBeVisible();
      if (c.phrase) await expect(page.getByText(`${c.phrase} обновится сам`)).toBeVisible();
      else await expect(page.getByText("Поправьте их здесь.")).toBeVisible();
      await noKorean(page, "черновик");
      await shot(page, `${c.id}-04-draft`);

      await page.goto(`/f/${token}/names`);
      await expect(page.getByRole("heading", { name: "Словарь имён" })).toBeVisible();
      await expect(page.getByText("По-корейски")).toHaveCount(0);
      await expect(page.getByPlaceholder("По-корейски (если знаете)")).toHaveCount(0);
      // #311: RU + KZ — казахское написание человека / места; только RU — поля нет
      await expect(page.getByPlaceholder("По-казахски (если знаете)")).toHaveCount(c.phrase ? 1 : 0);
      await noKorean(page, "словарь");
      await shot(page, `${c.id}-05-names`);

      await page.goto(`/book/${token}`);
      await expect(page.getByText(/Готово для книги/)).toBeVisible();
      await noKorean(page, "книга");
      await shot(page, `${c.id}-06-book`);
    });

    if (c.id === "kz") {
      await test.step("#411: докупили корейский (RU + KZ + KO) — подписи интерфейса остаются казахской пары", async () => {
        await page.goto(`/f/${token}`);
        // #414 п. 4 (флаг family_review): после первой главы — только «Добавить язык», без неактивного выбора
        await expect(page.getByRole("radio")).toHaveCount(0);
        // Л2d (флаг book_any_lang): «+ Добавить язык» → лист → «한국어 · можно добавить»
        await page.getByTestId("lang-add-open").click();
        await page.getByTestId("lang-add-ko").click();
        await page.waitForURL(/\/checkout\/[0-9a-f]{64}\/lang\?add=ko/);
        await page.getByRole("checkbox", { name: "Согласен" }).check();
        await page.getByRole("button", { name: /^Оплатить .*\(демо\)$/ }).click();
        await expect(page.getByText("Язык добавлен: корейский")).toBeVisible();

        await page.goto(`/f/${token}`);
        // #1414: после докупки страница семьи могла прийти до записи языка (flaky на iphone) — ждём перезагрузкой
        await reloadUntil(page, async () => expect(page.getByTestId("lang-chips")).toContainText("한국어", { timeout: 5_000 }), 30_000);
        await noKorean(page, "страница семьи RU + KZ + KO", '[aria-labelledby="book-langs"]');
        await shot(page, "kz-07-family-plus-ko");

        await page.goto(`/f/${token}/names`);
        await expect(page.getByRole("heading", { name: "Словарь имён" })).toBeVisible();
        await expect(page.getByText("우리 이야기")).toHaveCount(0);
        await expect(page.getByText("이름 사전", { exact: false })).toHaveCount(0);
        await expect(page.getByText("사람", { exact: false })).toHaveCount(0);
        await shot(page, "kz-08-names-plus-ko");

        await page.goto(`/book/${token}`);
        await expect(page.getByText(/Готово для книги/)).toBeVisible();
        await expect(page.getByText("우리 이야기")).toHaveCount(0);
      });
    }
  });
}

test("демо RU + KR: корейские подписи на месте", async ({ page }) => {
  await page.setViewportSize(SIZE);
  const story = FIXTURE_STORY_SEEDS.at(0)!;
  const token = FIXTURE_FAMILY.access_token;

  await page.goto(`/chapter/${story.id}?token=${token}`);
  await expect(page.getByText("카메라를 대면 목소리를 들을 수 있어요")).toBeVisible();
  await shot(page, "kr-02-chapter");
  const href = (await page.getByRole("link", { name: "Открыть страницу голоса" }).getAttribute("href"))!;
  const view = await (await page.request.get(`/api/stories/${story.id}?token=${token}`)).json();
  expect(view.book_langs, "RU + KR — ответ без новых полей").toBeUndefined();
  expect(view.kk).toBeUndefined();

  await page.goto(href);
  await expect(page.getByText("손주들을 위한 가족의 이야기")).toBeVisible();
  await expect(page.getByText("우리 이야기", { exact: true })).toBeVisible();
  await shot(page, "kr-03-listen");

  await page.goto(`/draft/${story.id}?token=${token}`);
  await expect(page.getByText("корейский перевод обновится сам")).toBeVisible();

  await page.goto(`/f/${token}/names`);
  await expect(page.getByText("а корейский перевод этих глав обновится сам")).toBeVisible();
  await expect(page.getByText("· 이름 사전")).toBeVisible();
  await expect(page.getByPlaceholder("По-казахски (если знаете)")).toHaveCount(0); // #311: RU + KR — как было

  await page.goto(`/book/${token}`);
  await expect(page.getByText("우리 이야기", { exact: true })).toBeVisible();
  await shot(page, "kr-06-book");
});
