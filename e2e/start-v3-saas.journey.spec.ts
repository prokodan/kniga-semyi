// Л1c (флаг start_v3, вместе с design_v3): новый /start — карточка «Как будет устроена книга» вместо трёх вопросов.
// Идёт на втором сайте e2e (проект saas-supabase-js: E2E_FLAGS_ON_SQL_OFF — все флаги, start_v3 тоже); на основном сайте
// start_v3 выключен (e2e/env.ts), спек себя пропускает. Снимки 390 / 768 — e2e-screens/start-v3/.
// Проверяем: умолчания общей ссылки (KZ + русский) и ссылки АКНЦ, листы «Изменить» (варианты, «Что изменится», превью
// «Корни», «Ещё язык — 4 900 ₸»), карточка ≤ трети экрана на 390 px, кнопки ≥ 48 px, без анимаций при reduced-motion,
// контракт формы (скрытые packs / spoken / book) и что кнопки описи /start на месте; книга создаётся.
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, openStartCard } from "./support";

const PHONE = { width: 390, height: 844 } as const;
const TABLET = { width: 768, height: 1024 } as const;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/start-v3/${name}.jpg`, type: "jpeg", quality: 70, fullPage: false });
}

async function startV3On(page: Page): Promise<boolean> {
  const h = (await (await page.request.get("/api/health")).json()) as { flags_on?: string[] };
  return Boolean(h.flags_on?.includes("start_v3") && h.flags_on.includes("design_v3"));
}

const hidden = (page: Page, name: string) => page.locator(`form input[type=hidden][name="${name}"]`);

test("Л1c: общая ссылка — карточка, листы, контракт формы, книга создаётся", async ({ page }) => {
  test.skip(!(await startV3On(page)), "start_v3 выключен на этом сайте (e2e/env.ts) — новый путь гоняет второй сайт");
  await page.setViewportSize(PHONE);
  await page.goto("/start?country=KZ");
  await openStartCard(page);

  const card = page.getByTestId("start-card");
  await expect(card).toBeVisible();
  await expect(page.getByTestId("start-picked")).toHaveText("Подобрали по вашей ссылке — проверьте");
  // прежних трёх вопросов нет
  await expect(page.getByRole("checkbox", { name: "Казахская" })).toHaveCount(0);
  await expect(page.getByTestId("start-summary")).toHaveCount(0);

  // общая ссылка, страна по умолчанию KZ, сайт по-русски: по-русски · только русский · без особых + подсказка
  await expect(page.getByTestId("start-row-spoken-value")).toHaveText("по-русски");
  await expect(page.getByTestId("start-row-book-value")).toHaveText("только русский");
  await expect(page.getByTestId("start-row-packs-value")).toHaveText("без особых");
  await expect(page.getByTestId("start-kz-hint")).toHaveText("Казахская семья? Добавьте традиции");
  // образец голоса: готовый клип — ▶, нет — «голос скоро» (в e2e библиотека может быть пустой)
  await expect(page.getByTestId("start-voice-play").or(page.getByTestId("start-voice-soon"))).toBeVisible();

  // кнопки ≥ 48 px. П1 (start_short): карточка раскрыта по «Изменить» внутри шага и чуть уже, поэтому до 40 % экрана;
  // «компактно» на виду теперь отвечает строка «Подобрали так — верно?» (≤ четверти — start-short-saas)
  expect((await card.boundingBox())!.height).toBeLessThanOrEqual(PHONE.height * 0.4);
  for (const id of ["start-row-spoken-change", "start-row-book-change", "start-row-packs-change", "start-kz-hint"]) {
    expect((await page.getByTestId(id).boundingBox())!.height, id).toBeGreaterThanOrEqual(47.5);
  }
  await card.scrollIntoViewIfNeeded();
  await shot(page, "390-card");

  // ── язык рассказа: варианты и «Что изменится»
  await page.getByTestId("start-row-spoken-change").click();
  const spoken = page.getByTestId("sheet-spoken");
  await expect(spoken).toHaveAttribute("data-open", "true");
  await expect(spoken.getByRole("dialog", { name: "На каком языке рассказывает?" })).toBeVisible();
  await expect(page.getByTestId("sheet-spoken-changes")).toContainText("Вопросы звучат и показываются по-русски.");
  await spoken.getByRole("radio", { name: "По-русски, с казахскими словами" }).check();
  await expect(page.getByTestId("sheet-spoken-changes")).toContainText("казахскими буквами");
  await shot(page, "390-sheet-spoken");
  await page.getByTestId("sheet-spoken-done").click();
  await expect(spoken).toHaveAttribute("data-open", "false");
  await expect(page.getByTestId("start-row-spoken-value")).toHaveText("по-русски, с казахскими словами");
  // язык назван отдельно от традиций: традиции не поменялись
  await expect(page.getByTestId("start-row-packs-value")).toHaveText("без особых");

  // ── книга: 1–2 языка, превью «Корни», «Ещё язык можно добавить позже — 4 900 ₸»
  await page.getByTestId("start-row-book-change").click();
  const book = page.getByTestId("sheet-book");
  await expect(book).toHaveAttribute("data-open", "true");
  // Л2c (флаг book_any_lang — в e2e включён): лист «Книга для внуков» — касания 1 / 2 вместо трёх вариантов
  // (свой сценарий — e2e/book-any-lang.family.spec.ts); без флага — прежние радио
  if (await book.getByTestId("sheet-book-any").count()) {
    await expect(book.getByTestId("book-lang-ru")).toHaveAttribute("data-order", "1");
    await expect(page.getByTestId("sheet-book-later")).toHaveText(/Ещё язык позже — 4\s900\s₸/);
    await book.getByTestId("book-lang-kk").click();
    await expect(book.getByTestId("book-preview-title")).toHaveText("Корни | Тамырлар");
  } else {
    await expect(page.getByTestId("sheet-roots-ru,kk")).toHaveText("Корни · Тамырлар");
    await expect(page.getByTestId("sheet-roots-ru,ko")).toHaveText("Корни · 뿌리");
    await expect(page.getByTestId("sheet-book-later")).toHaveText(/Ещё язык можно добавить позже — 4\s900\s₸/);
    await book.getByRole("radio", { name: /^Русский и казахский/ }).check();
  }
  await shot(page, "390-sheet-book");
  await page.keyboard.press("Escape"); // Esc тоже закрывает
  await expect(book).toHaveAttribute("data-open", "false");
  await expect(page.getByTestId("start-row-book-value")).toHaveText("русский и казахский");

  // ── традиции: general / koryo / kz / ua / tr (Л2d: ua — с флагом spoken_uk, А5: tr — со spoken_tr, в e2e включены)
  await page.getByTestId("start-kz-hint").click();
  const packs = page.getByTestId("sheet-packs");
  await expect(packs).toHaveAttribute("data-open", "true");
  await expect(packs.getByRole("radio")).toHaveCount(5);
  await packs.getByRole("radio", { name: "Казахская" }).check();
  await shot(page, "390-sheet-packs");
  await page.getByTestId("sheet-packs-done").click();
  await expect(page.getByTestId("start-row-packs-value")).toHaveText("Казахская");
  await expect(page.getByTestId("start-kz-hint")).toHaveCount(0);

  // контракт формы — те же поля, радио листов в запрос не идут
  await expect(hidden(page, "spoken")).toHaveValue("ru,kk");
  await expect(hidden(page, "book")).toHaveValue("ru,kk");
  await expect(hidden(page, "packs")).toHaveValue("kz");
  const sent = await page.locator("form[data-start]").evaluate((f) => [...new FormData(f as HTMLFormElement).keys()]);
  expect(sent.filter((k) => k.startsWith("sheet-"))).toEqual([]);

  // опись: кнопки и ссылки /start на месте (e2e/ui-inventory.baseline.json → start@390)
  await expect(page.getByRole("button", { name: "Создать книгу" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Политика конфиденциальности" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Политикой конфиденциальности" })).toBeVisible();
  await expect(page.getByRole("link", { name: "обработкой данных" })).toBeVisible();
  await expect(page.getByTestId("start-email-later")).toBeVisible();

  await page.setViewportSize(TABLET);
  await card.scrollIntoViewIfNeeded();
  await shot(page, "768-card");

  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Карточка");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
});

test("Л1c: ссылка АКНЦ — корё-сарам, рассказ по-русски, книга RU + KR, имя по-корейски", async ({ page }) => {
  test.skip(!(await startV3On(page)), "start_v3 выключен на этом сайте");
  await page.setViewportSize(PHONE);
  await page.goto("/start?country=KZ&pack=koryo");
  await openStartCard(page);
  await expect(page.getByTestId("start-row-spoken-value")).toHaveText("по-русски, иногда на корё мар");
  await expect(page.getByTestId("start-row-book-value")).toHaveText("русский и корейский");
  await expect(page.getByTestId("start-row-packs-value")).toHaveText("Корё-сарам");
  await expect(page.getByTestId("start-kz-hint")).toHaveCount(0);
  await expect(page.getByLabel(/Имя по-корейски/)).toBeVisible();
  expect((await page.getByTestId("start-card").boundingBox())!.height).toBeLessThanOrEqual(PHONE.height * 0.4);
  await page.getByTestId("start-card").scrollIntoViewIfNeeded();
  await shot(page, "390-aknc");
});

test("Л1c: prefers-reduced-motion — лист без анимации", async ({ page }) => {
  test.skip(!(await startV3On(page)), "start_v3 выключен на этом сайте");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(PHONE);
  await page.goto("/start?country=KZ");
  await openStartCard(page);
  await page.getByTestId("start-row-book-change").click();
  const dialog = page.getByTestId("sheet-book").getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("none");
});
