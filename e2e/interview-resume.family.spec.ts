// #413 интервью на двух устройствах и ожидание уточнения, #414 п. 5 «Посмотреть главу», #329 п. 2 плашка дополнения.
// Имя *.family.spec.ts — проекты iphone (WebKit, обязательный) и pixel (Chromium). Флаги в e2e включены все (FLAGS_ON не задан):
// interview_ux («Собрать без ответа», «Посмотреть главу», подсказка про микрофон) и followup_addition (плашка).
// «Телефон» и «MacBook» — два контекста браузера: у второго пустой localStorage, как на другом устройстве.
// Снимки 390×844 — e2e-screens/interview/ (артефакт CI).
import { expect, test, type Browser, type Page } from "@playwright/test";
import editFixture from "@/fixtures/ai/edit.json";
import { audioFile, audioLog, firstStoryLink, iosAudio, agreeConsent, SAVED_ADD, SAVED_WAIT, SAVED, startFirstStory, openFirstSection } from "./support";

// Уточнение на короткий ответ — как в family.spec.ts
const FOLLOWUP =
  /^А (сколько вам тогда было лет и где это было|где это было — какое это было место|примерно в каком году это было|кто был рядом с вами тогда|как звали этого человека|чем тогда занимались в вашей семье|что вам особенно запомнилось(?: о [^—?]+)? — может, какая-то мелочь)\?$/;
const WAIT = /Ждём ответ на уточнение — соберём главу через ~\d+ (минуту|минуты|минут)/;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/interview/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

/**
 * Озвучка как в iPhone Safari (#413): без нажатия фраза не стартует (onstart не приходит), а `speaking` уже true.
 * Озвучка из обработчика нажатия звучит и «разблокирует» следующие — как настоящий WebKit.
 */
async function iosSpeech(page: Page) {
  await page.addInitScript(() => {
    let gesture = false;
    let unlocked = false;
    const mark = () => {
      gesture = true;
      setTimeout(() => (gesture = false), 0);
    };
    window.addEventListener("pointerdown", mark, true);
    window.addEventListener("click", mark, true);
    type U = { onstart?: () => void; onend?: () => void };
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      spoken: 0,
      getVoices: () => [],
      cancel() {
        this.speaking = false;
      },
      resume() {},
      pause() {},
      addEventListener() {},
      removeEventListener() {},
      speak(u: U) {
        this.speaking = true;
        if (gesture) unlocked = true;
        if (!unlocked) return; // заблокировано: тишина, событий нет
        setTimeout(() => {
          this.spoken += 1;
          u.onstart?.();
          setTimeout(() => {
            this.speaking = false;
            u.onend?.();
          }, 300);
        }, 10);
      },
    };
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: synth });
    if (!("SpeechSynthesisUtterance" in window)) {
      Object.defineProperty(window, "SpeechSynthesisUtterance", {
        configurable: true,
        value: class {
          constructor(public text: string) {}
        },
      });
    }
  });
}

/** Второе устройство того же типа, что проект (iPhone / Pixel), с пустым localStorage. */
async function otherDevice(browser: Browser, page: Page) {
  const use = test.info().project.use;
  const ctx = await browser.newContext({
    baseURL: new URL(page.url()).origin,
    viewport: use.viewport,
    userAgent: use.userAgent,
    deviceScaleFactor: use.deviceScaleFactor,
    isMobile: use.isMobile,
    hasTouch: use.hasTouch,
    locale: "ru-RU",
    timezoneId: "Asia/Almaty",
  });
  return ctx.newPage();
}

/** Новая семья → согласие → короткий ответ → висит уточнение. Возвращает токен и текст уточнения. */
async function familyOnFollowup(page: Page): Promise<{ token: string; followup: string }> {
  await page.goto("/start?country=KZ&pack=koryo");
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E 413 ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Дедушка Борис");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;
  expect(token).toMatch(/^[0-9a-f]{64}$/);
  await startFirstStory(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
  const h1 = page.getByRole("heading", { level: 1, name: FOLLOWUP });
  await expect(h1).toBeVisible({ timeout: 60_000 });
  return { token, followup: (await h1.textContent())!.trim() };
}

/** id основной истории — по ссылке «1. …» на странице семьи. */
async function firstChapterId(page: Page, token: string): Promise<string> {
  await page.goto(`/f/${token}`);
  await openFirstSection(page); // чат 2C-7: рассказы — на странице раздела
  const href = await firstStoryLink(page).getAttribute("href");
  return href!.match(/\/chapter\/([0-9a-f-]{36})/)![1]!;
}

test("#413: глава ждёт уточнения — объяснение и «Ответить»; другое устройство продолжает с уточнения; дальше — следующий вопрос", async ({ page, browser }) => {
  const iphone = test.info().project.name === "iphone";
  const { token, followup } = await familyOnFollowup(page); // «телефон» остаётся на уточнении

  const mac = await otherDevice(browser, page);
  await iosSpeech(mac);
  await iosAudio(mac); // #572 (флаг question_voice): вопрос звучит файлом — тот же запрет звука без жеста
  const id = await firstChapterId(mac, token);

  await test.step("экран главы: «Ждём ответ на уточнение», само уточнение, «Ответить» и «Собрать без ответа»", async () => {
    await mac.goto(`/chapter/${id}?token=${token}`);
    await expect(mac.getByText(WAIT)).toBeVisible({ timeout: 30_000 });
    await expect(mac.getByText(`«${followup}»`)).toBeVisible();
    await expect(mac.getByRole("button", { name: "Собрать без ответа" })).toBeVisible();
    await expect(mac.getByRole("button", { name: "Перезапустить сборку" })).toBeHidden();
    await shot(mac, "01-chapter-waiting");
  });

  await test.step("«Ответить» → запись на другом устройстве открывается на том же уточнении, а не на новом вопросе", async () => {
    await mac.getByRole("link", { name: "Ответить" }).click();
    await mac.waitForURL(new RegExp(`/record/${token}`));
    await expect(mac.getByRole("heading", { level: 1 })).toHaveText(followup, { timeout: 30_000 });
    await expect(mac.getByText(/· уточнение/)).toBeVisible();
    await expect(mac.getByText("Продолжим с того места, где остановились.", { exact: false })).toBeVisible();
    await shot(mac, "02-record-resumed");
  });

  if (iphone) {
    await test.step("iPhone: автоозвучку не пустили — заметная «▶ Прослушать вопрос», нажатие озвучивает", async () => {
      const play = mac.getByRole("button", { name: "▶ Прослушать вопрос" });
      await expect(play).toBeVisible({ timeout: 10_000 });
      await expect(mac.getByText("Нажмите — и вопрос прозвучит.")).toBeVisible();
      await shot(mac, "03-play-blocked");
      await play.click();
      // голосом браузера или, с флагом question_voice (#572), файлом хорошего голоса
      await expect
        .poll(async () => (await mac.evaluate(() => (window.speechSynthesis as unknown as { spoken: number }).spoken)) + (await audioLog(mac)).plays.length)
        .toBeGreaterThan(0);
      await expect(mac.getByText("Нажмите — и вопрос прозвучит.")).toBeHidden();
    });

    await test.step("iPhone: подсказка про микрофон «аА → Настройки веб-сайта», «Понятно» скрывает", async () => {
      const hint = mac.getByRole("note", { name: "Подсказка про микрофон" });
      await expect(hint).toContainText("«аА» в адресной строке → «Настройки веб-сайта» → «Микрофон» → «Разрешить»");
      await hint.getByRole("button", { name: "Понятно" }).click();
      await expect(hint).toBeHidden();
    });
  }

  // #436: со сборщиком книги (флаг book_assembler — в e2e включены все флаги) глава = раздел: после законченной истории
  // кнопки «Посмотреть первую главу» нет — сразу следующий вопрос; «Посмотреть главу «Корни»» — когда раздел пройден
  // (chapter-section.family.spec.ts). Режим «глава = история» (без флага, как в проде) — chapter-unit.test.ts.
  await test.step("ответ на уточнение → следующий вопрос (глава = раздел) → история с ответом на своей странице", async () => {
    await mac.locator('input[type="file"]').setInputFiles(audioFile("utochnenie.wav", 8));
    await mac.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(mac.getByText(SAVED_ADD)).toBeVisible(SAVED_WAIT);
    await expect(mac.getByRole("heading", { level: 1 })).not.toHaveText(followup, { timeout: 60_000 });
    await expect(mac.getByText(/· уточнение/)).toBeHidden();
    await expect(mac.getByRole("link", { name: /^Посмотреть/ })).toHaveCount(0);
    // #1998: открыли ссылку снова на обычном вопросе — видно, что это продолжение
    await expect(mac.getByTestId("record-back")).toHaveCount(0);
    const asked = (await mac.getByRole("heading", { level: 1 }).textContent())!;
    await mac.goto(`/record/${token}`);
    await expect(mac.getByRole("heading", { level: 1 })).toHaveText(asked, { timeout: 30_000 });
    await expect(mac.getByTestId("record-back")).toHaveText("С возвращением! Продолжаем с того места, где остановились.");
    await shot(mac, "04-chapter-done");
    await mac.goto(`/chapter/${id}?token=${token}`);
    await expect(mac.getByRole("heading", { name: editFixture.title })).toBeVisible({ timeout: 60_000 });
  });

  await mac.context().close();
});

test("#329 п. 2 по шагам: «Собрать без ответа» → правка главы → ответ на висящее уточнение → плашка «Есть новое дополнение»", async ({ page, browser }) => {
  const { token, followup } = await familyOnFollowup(page); // «телефон» остаётся на уточнении
  const mac = await otherDevice(browser, page);
  const id = await firstChapterId(mac, token);

  await test.step("«Собрать без ответа» (вместо ухода со страницы записи) → глава собрана без ответа", async () => {
    await mac.goto(`/chapter/${id}?token=${token}`);
    await expect(mac.getByText(WAIT)).toBeVisible({ timeout: 30_000 });
    await mac.getByRole("button", { name: "Собрать без ответа" }).click();
    await expect(mac.getByRole("heading", { name: editFixture.title })).toBeVisible({ timeout: 60_000 });
  });

  const title = `${editFixture.title} · правка ${Date.now().toString(36)}`;
  await test.step("«✎ Исправить имена и даты» → сохранить (глава «правлена семьёй»)", async () => {
    await mac.getByRole("link", { name: /Исправить имена и даты/ }).click();
    await mac.waitForURL(/\/draft\//);
    await mac.getByLabel("Заголовок главы").fill(title);
    await mac.getByRole("button", { name: "Сохранить", exact: true }).click();
    await mac.getByRole("button", { name: "Да, сохранить" }).click();
    await mac.waitForURL(/\/chapter\//, { timeout: 30_000 });
    await expect(async () => {
      await mac.reload();
      await expect(mac.getByRole("heading", { name: title })).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 60_000 });
  });

  await test.step("телефон: ответ на висящее уточнение → страница истории → плашка с ответом", async () => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(followup);
    await page.locator('input[type="file"]').setInputFiles(audioFile("utochnenie.wav", 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ADD)).toBeVisible(SAVED_WAIT);
    // #436: глава = раздел — кнопки «Посмотреть первую главу» нет, историю открываем по её адресу
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(followup, { timeout: 60_000 });
    await page.goto(`/chapter/${id}?token=${token}`);
    await page.waitForURL(new RegExp(`/chapter/${id}`));
    const banner = page.getByText("✦ Есть новое дополнение");
    await expect(async () => {
      await page.reload();
      await expect(banner).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 60_000 });
    // в плашке — ответ на уточнение (цитатой); вопрос над ним — из последней записи followups (её может дописать и конвейер, #328)
    await expect(page.getByRole("status").filter({ hasText: "Есть новое дополнение" }).locator("blockquote")).not.toBeEmpty();
    await expect(page.getByText("Вы уже правили эту главу.", { exact: false })).toBeVisible();
    await expect(page.getByRole("link", { name: "Вписать руками" })).toBeVisible();
    await shot(page, "05-addition-banner");
  });

  await test.step("«Пересобрать главу с дополнением» → «Всё равно пересобрать» → плашки нет", async () => {
    await page.getByRole("button", { name: "Пересобрать главу с дополнением" }).click();
    await page.getByRole("button", { name: "Всё равно пересобрать" }).click();
    await expect(page.getByRole("heading", { name: editFixture.title })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText("✦ Есть новое дополнение")).toBeHidden();
  });

  await mac.context().close();
});
