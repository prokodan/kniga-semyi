// З1 (решение Данила 20.12; флаги interview_lang_full + spoken_tr + lang_live + design_v3 — в обычном e2e включены все):
// экраны рассказчика — на языке рассказа, остальные экраны семьи — на языке интерфейса. iPhone 390×844, mock ИИ.
//  1) рассказ по-турецки, интерфейс ru (cookie ui_locale): приветствие и экран записи — по-турецки, хаб книги — по-русски;
//  2) «Записали» (tr — «Kaydettik.») — плашка поверх экрана, исчезает сама; кнопка записи видна без прокрутки;
//  3) чип «Вопросы» — в одной строке с «← К книге», справа, касание ≥ 48 px;
//  4) над уточнением нет служебной строки «… sorusuna bir ek sorudur.»;
//  5) стена оплаты после «Корней» (#1677) — на языке интерфейса (ru): платит тот, кто завёл книгу; шапка экрана — по-турецки.
// Снимки — e2e-screens/story-lang/.
import { expect, test, type Page } from "@playwright/test";
import { audioFile } from "./support";

const SIZE = { width: 390, height: 844 } as const;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/story-lang/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60 });
}

/** Кнопка записи видна без прокрутки: страница наверху, кнопка целиком в окне. */
async function recordButtonVisibleWithoutScroll(page: Page) {
  const start = page.getByTestId("record-start");
  await expect(start).toBeVisible({ timeout: 30_000 });
  expect(await page.evaluate(() => window.scrollY), "страница не прокручена").toBe(0);
  const box = (await start.boundingBox())!;
  expect(box.y, "кнопка записи сверху в окне").toBeGreaterThanOrEqual(0);
  expect(box.y + box.height, "кнопка записи целиком в окне 390×844").toBeLessThanOrEqual(SIZE.height);
}

test("рассказ по-турецки, интерфейс ru: приветствие и запись — tr; «Записали» исчезает; кнопка видна; чип в строке «К книге»", async ({ page, baseURL }) => {
  await page.setViewportSize(SIZE);
  await page.context().addCookies([{ name: "ui_locale", value: "ru", url: baseURL ?? "http://localhost:3000" }]);

  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E З1 ${Date.now().toString(36)}`, storytellerName: "Ayşe Hanım", spoken: "tr", book: "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const { url } = (await res.json()) as { url: string };

  await test.step("хаб книги — на языке интерфейса (ru)", async () => {
    await page.goto(url);
    // до приветствия хаб ведёт на запись кнопкой; её подпись — на языке интерфейса (ru), а не рассказа (tr)
    await expect(page.getByText("Записать первый рассказ").first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Kitaba|İlk soruya/)).toHaveCount(0);
  });

  await test.step("приветствие — по-турецки", async () => {
    await page.goto(url.replace("/f/", "/record/"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Merhaba, Ayşe Hanım!", { timeout: 30_000 });
    await expect(page.getByText(/Kayda başlayın/)).toBeVisible();
    await expect(page.getByTestId("welcome-go")).toHaveText("İlk soruya geçin");
    await expect(page.getByText("К первому вопросу")).toHaveCount(0);
    await shot(page, "01-welcome");
    await page.getByTestId("welcome-go").click();
    await page.waitForURL(/welcome=done/);
  });

  await test.step("запись — по-турецки; кнопка записи видна без прокрутки; чип в строке «К книге»", async () => {
    await recordButtonVisibleWithoutScroll(page);
    await expect(page.getByTestId("record-start")).toContainText("Kayda başlayın");
    const back = page.getByRole("link", { name: "← Kitaba" });
    await expect(back).toBeVisible();
    await expect(page.getByRole("button", { name: "Atlayın" })).toBeVisible();
    await expect(page.getByText("Начать запись")).toHaveCount(0);

    const chip = page.getByTestId("record-lang-chip");
    await expect(chip).toBeVisible();
    await expect(page.getByTestId("record-lang-chip-value")).toHaveText("Sorular: Türkçe");
    const c = (await chip.boundingBox())!;
    const b = (await back.boundingBox())!;
    expect(c.height, "чип ≥ 48 px").toBeGreaterThanOrEqual(47.5);
    expect(Math.abs(c.y + c.height / 2 - (b.y + b.height / 2)), "чип в одной строке с «← К книге»").toBeLessThan(12);
    expect(c.x, "чип справа").toBeGreaterThan(b.x + b.width);
    await shot(page, "02-record");
  });

  await test.step("ответ → уточнение: «Kaydettik.» поверх экрана и исчезает; служебной строки над уточнением нет", async () => {
    const h1 = page.getByRole("heading", { level: 1 });
    await page.locator('input[type="file"]').setInputFiles(audioFile("cevap.wav", 1));
    await page.getByRole("button", { name: "Hikâyeyi gönderin" }).click();
    const saved = page.getByTestId("record-saved");
    await expect(saved).toBeVisible({ timeout: 60_000 });
    await expect(saved).toHaveCSS("position", "fixed"); // поверх содержимого — вёрстку не сдвигает
    await expect(h1).toBeVisible();
    await expect(page.getByText(/sorusuna bir ek sorudur|Это уточнение к вопросу/)).toHaveCount(0);
    await expect(saved).toBeHidden({ timeout: 6_000 }); // 2,5 с + запас
    await recordButtonVisibleWithoutScroll(page);
    await shot(page, "03-followup");
  });

  await test.step("стена оплаты — на языке интерфейса (ru), экран вокруг неё — по-турецки (#1677)", async () => {
    // не проходим «Корни» целиком: сессия «ждёт оплату» — ответ ручки, как у движка (текст — на языке рассказа)
    await page.route("**/api/sessions", (r) =>
      r.fulfill({ json: { sessionId: "e2e-paywall", question: null, paywall: { kind: "book", message: "Bu bölüm hediyemiz, sizde kalacak. Diğer bölümleri kaydetmek için bir kitap seçin." } } }),
    );
    await page.goto(`${url.replace("/f/", "/record/")}?welcome=done`);
    const wall = page.locator('section[aria-labelledby="paywall-title"]');
    await expect(wall.getByRole("heading", { name: "Глава «Корни» записана" })).toBeVisible({ timeout: 30_000 });
    await expect(wall.getByText("Чтобы записать остальные главы, выберите книгу.")).toBeVisible();
    await expect(wall.getByRole("link", { name: "Выбрать книгу", exact: true })).toBeVisible();
    await expect(wall.getByRole("link", { name: "Посмотреть главу «Корни»" })).toBeVisible();
    await expect(wall.getByText(/Kökler|Kitap seçin|hediyemiz/)).toHaveCount(0);
    await expect(page.getByRole("link", { name: "← Kitaba" })).toBeVisible(); // остальной экран — на языке рассказа
    await shot(page, "04-paywall");
    await page.unroute("**/api/sessions");
  });
});
