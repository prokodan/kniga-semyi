// #518: путь семьи «как в проде» — сайт БЕЗ флагов (FLAGS_ON=none; /api/health → flags_on = []).
// Обычный прогон e2e идёт со всеми флагами, поэтому экран, который флаг меняет, в браузере проверяется только в новом
// виде. Здесь — то, что сейчас видят все живые семьи: прежняя форма /start, голосовое согласие, интервью, глава = история
// RU | KR, голос по QR, книга PDF, оплата (демо) и сказка 1.0. И выкатка флага одной семье через families.labs
// (как в /admin/families): interview_ux → «Посмотреть первую главу» в режиме «глава = история».
// Запуск: E2E_MODE=prod npm run e2e (job e2e-prod в .github/workflows/ci.yml). Имя *.prod.spec.ts — только проект prod.
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import editFixture from "@/fixtures/ai/edit.json";
import taleFixture from "@/fixtures/ai/tale.json";
import translateFixture from "@/fixtures/ai/translate.json";
import { DEMO_FAMILY, DEMO_TALE } from "@/fixtures/demo/family";
import { audioFile, firstStoryLink, reloadUntil } from "./support";

const T = DEMO_FAMILY.access_token;

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: падаем сразу, а не «зелёным по ошибке».
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual([]);
});

/** /start без флагов → книга создана. Возвращает токен семьи. */
async function createFamily(page: Page, book: string, storyteller: string): Promise<string> {
  await page.goto("/start");
  // прежняя форма: без «Кто ваша семья?» (culture_packs), без галочки согласия (consent_v2), без пола (storyteller_gender)
  await expect(page.getByRole("heading", { level: 1, name: "Создадим книгу" })).toBeVisible();
  await expect(page.getByText("Кто ваша семья?")).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: /Рассказчи.* знает/ })).toHaveCount(0);
  await expect(page.getByText("Укажите пол рассказчика")).toHaveCount(0);
  await page.getByLabel("Как назовём книгу?").fill(book);
  await page.getByLabel("Имя, как зовут в семье").fill(storyteller);
  await page.getByLabel("Год рождения").fill("1941");
  await page.getByLabel("Где родились").fill("Уштобе");
  await page.getByLabel(/Имя по-корейски/).fill("김마리아"); // без пакетов семья — RU + KR, как всегда
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await expect(page.getByRole("heading", { name: book })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;
  expect(token).toMatch(/^[0-9a-f]{64}$/);
  return token;
}

/** Голосовое согласие (файлом) → экран записи с первым вопросом. */
async function voiceConsent(page: Page) {
  await page.getByRole("link", { name: "Начать: согласие на запись" }).click();
  await expect(page.getByRole("heading", { name: "Согласие на запись" })).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles(audioFile("soglasie.wav", 4));
  await expect(page.getByText(/Файл выбран/)).toBeVisible();
  await page.getByRole("button", { name: "Сохранить согласие" }).click();
  await expect(page.getByText("Согласие записано ✓ Спасибо!")).toBeVisible();
  await page.getByRole("link", { name: "Записать первый рассказ" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
}

/** Короткий ответ → уточнение. Возвращает вопрос и уточнение. */
async function shortAnswer(page: Page): Promise<{ question: string; followup: string }> {
  const h1 = page.getByRole("heading", { level: 1 });
  const question = (await h1.textContent())!.trim();
  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText("Спасибо! Рассказ сохранён.")).toBeVisible();
  await expect(page.getByText(/· уточнение/)).toBeVisible({ timeout: 60_000 });
  await expect(h1).not.toHaveText(question);
  return { question, followup: (await h1.textContent())!.trim() };
}

async function answerFollowup(page: Page) {
  await page.locator('input[type="file"]').setInputFiles(audioFile("utochnenie.wav", 8));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText("Спасибо! Дополнение сохранено.")).toBeVisible();
}

test("без флагов: старт → голосовое согласие → ответ → уточнение → следующий вопрос → глава RU | KR → голос по QR", async ({ page }) => {
  const token = await createFamily(page, `Книга семьи E2E prod ${Date.now().toString(36)}`, "Бабушка Мария");

  await test.step("голосовое согласие — отдельным шагом перед первым рассказом", async () => {
    await expect(page.getByRole("link", { name: "Записать первый рассказ" })).toHaveCount(0);
    await voiceConsent(page);
  });

  let asked = { question: "", followup: "" };
  await test.step("ответ: короткая запись → уточнение", async () => {
    asked = await shortAnswer(page);
  });

  await test.step("ответ на уточнение → сразу следующий вопрос (без «Посмотреть главу» — это флаг interview_ux)", async () => {
    await answerFollowup(page);
    const h1 = page.getByRole("heading", { level: 1 });
    await expect(h1).not.toHaveText(asked.followup, { timeout: 60_000 });
    await expect(h1).not.toHaveText(asked.question);
    await expect(page.getByText(/· уточнение/)).toBeHidden();
    await expect(page.getByRole("link", { name: /^Посмотреть/ })).toHaveCount(0);
  });

  await test.step("страница семьи: глава = история, без древа и без глав-разделов", async () => {
    await page.goto(`/f/${token}`);
    const chapter = firstStoryLink(page);
    await reloadUntil(page, () => expect(chapter).toContainText("читать →", { timeout: 2000 }));
    await expect(page.locator(`a[href="/f/${token}/tree"]`)).toHaveCount(0); // family_tree
    await expect(page.locator('[id^="chapter-"]')).toHaveCount(0); // book_assembler: якоря глав-разделов
    await expect(page.getByText("Языки книги")).toHaveCount(0); // lang_kk
    await chapter.click();
  });

  await test.step("глава RU | KR", async () => {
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

test("флаг одной семье (labs: interview_ux): «Посмотреть первую главу» — глава = история, как в проде", async ({ page }) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const token = await createFamily(page, `Книга семьи E2E labs ${Date.now().toString(36)}`, "Дедушка Борис");

  await test.step("включить interview_ux этой семье — как переключатель в /admin/families", async () => {
    const db = createClient(url!, key!, { auth: { persistSession: false } });
    const { data, error } = await db.from("families").update({ labs: ["interview_ux"] }).eq("access_token", token).select("id");
    expect(error?.message).toBeUndefined();
    expect(data).toHaveLength(1);
  });

  await voiceConsent(page);
  await shortAnswer(page);

  await test.step("ответ на уточнение → «Посмотреть первую главу» вместо следующего вопроса → глава с ответом", async () => {
    await answerFollowup(page);
    const view = page.getByRole("link", { name: "Посмотреть первую главу" });
    await expect(view).toBeVisible({ timeout: 60_000 });
    await expect(page.getByRole("button", { name: "Следующий вопрос" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
    const href = (await view.getAttribute("href"))!;
    expect(href).toMatch(/^\/chapter\/[0-9a-f-]{36}\?token=/); // история, а не якорь раздела #chapter-…
    await view.click();
    await page.waitForURL(/\/chapter\//);
    await reloadUntil(page, () => expect(page.getByRole("heading", { name: editFixture.title })).toBeVisible({ timeout: 2000 }));
  });

  await test.step("назад к записи → «Следующий вопрос» ведёт дальше", async () => {
    await page.goto(`/record/${token}`);
    const h1 = page.getByRole("heading", { level: 1 });
    const next = page.getByRole("button", { name: "Следующий вопрос" });
    await expect(next.or(h1).first()).toBeVisible({ timeout: 60_000 });
    if (await next.isVisible()) await next.click();
    await expect(h1).toBeVisible({ timeout: 60_000 });
  });
});

test("без флагов, демо: книга PDF — открыть и пересобрать", async ({ page }) => {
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

test("без флагов, демо: оплата (демо) → допы → сказка 1.0", async ({ page }) => {
  await test.step("выбор книги и допа, «Оплатить (демо)»", async () => {
    await page.goto(`/f/${T}`);
    await page.getByRole("link", { name: /Выбрать книгу/ }).click();
    await page.waitForURL(/\/checkout\//);
    const total = page.getByText("Итого").locator("..");
    await expect(page.getByRole("radio", { checked: true })).toHaveValue("digital-2");
    await expect(total).toContainText("14 900 ₸");
    await expect(page.getByRole("checkbox")).toHaveCount(1);
    await page.getByRole("checkbox").check();
    await expect(total).toContainText("21 800 ₸");
    await page.getByRole("button", { name: "Оплатить (демо)" }).click();
    await page.waitForURL(new RegExp(`/extras/${T}\\?paid=1`));
  });

  await test.step("допы: одна «Сказка для внуков» — без «Сказки 2.0» и подарка", async () => {
    await expect(page.getByRole("heading", { name: "Спасибо! Книга заказана" })).toBeVisible();
    await expect(page.getByText(/Цифровая · Стандарт · 21\s800/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Подробнее о сказке" })).toHaveCount(0); // tales_v2
    await expect(page.getByRole("link", { name: "Открыть подарок" })).toHaveCount(0); // little_story
    await page.getByRole("link", { name: "Открыть сказку" }).click();
    await page.waitForURL(new RegExp(`/extras/${T}/tale$`)); // без перехода на /little-story
  });

  await test.step("сказка 1.0: листается, картинки на месте, «Написать заново» в mock", async () => {
    await expect(page.getByRole("heading", { level: 1, name: "Сказка для внуков" })).toBeVisible();
    const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // повтор теста (retries) видит сказку уже «написанной заново»
    const title = new RegExp(`^(${esc(DEMO_TALE.title)}|${esc(taleFixture.title)})$`);
    await expect(page.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await page.getByRole("button", { name: "Следующая страница" }).click();
    await expect(page.getByAltText("Картинка к странице 1")).toBeVisible();
    await expect(page.getByText(`1 / ${DEMO_TALE.pages.length}`)).toBeVisible();

    await page.getByRole("button", { name: "Написать сказку заново" }).click();
    await expect(page.getByRole("heading", { level: 2, name: taleFixture.title })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/^для /)).toHaveCount(0);
  });
});
