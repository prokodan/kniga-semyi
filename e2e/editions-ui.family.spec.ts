// В1d (флаг book_editions — в обычном e2e включены все флаги; e2e-prod гоняет только *.prod.spec.ts): версии книги глазами семьи.
// Своя свежая семья (у общей семьи фикстуры уже есть покупки): хаб до оплаты «Глава «Корни» — бесплатно. Дальше — 5 или 8
// глав» → «Корни» записаны → стена оплаты с тремя версиями (Стандарт — «Советуем») и примером разворота → выбор Короткой →
// демо-оплата → на записи и на хабе «Глава N из 5» → строка апгрейда «Хотите полнее? +2 000 ₸ — ещё 3 главы» → доплата →
// назад на хаб с «В главе «…» добавилось N вопросов» (В3a) → 8 глав и строка «Внуки спрашивают» к Полной. Ответы — записи 8 с (заглушка расшифровки), как в interview-walk.
import { expect, test, type Page } from "@playwright/test";
import { audioFile, continueAfterChapter, SAVED_ANY, SAVED_WAIT, skipWelcome } from "./support";

test.use({ viewport: { width: 390, height: 844 } });

const DIR = "e2e-screens/editions-ui";
const shot = (page: Page, name: string) => page.screenshot({ path: `${DIR}/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
/** Сумма в тенге: formatKzt ставит неразрывные пробелы. */
const KZT = (n: string) => new RegExp(`${n.replace("+", "\\+").replace(" ", "\\s")}\\s₸`);

/** Кнопки и ссылки экрана не ниже 48 px и без прокрутки вбок (мобильный первым). */
async function fits(page: Page, where: string) {
  const m = await page.evaluate(() => {
    const low = [...document.querySelectorAll<HTMLElement>("[data-testid=edition-compare] a, [data-testid=edition-compare] label, [data-testid=edition-upgrade], [data-testid=edition-compare-link]")]
      .filter((e) => e.getClientRects().length > 0)
      .map((e) => ({ what: e.dataset.testid ?? e.textContent?.trim().slice(0, 30), h: e.getBoundingClientRect().height }))
      .filter((x) => x.h < 47.5);
    return { low, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  expect(m.low, `${where}: ниже 48 px`).toEqual([]);
  expect(m.overflow, `${where}: прокрутка вбок`).toBeLessThanOrEqual(0);
}

test("версии книги: «Корни» → стена с тремя версиями → Короткая → «Глава N из 5» → апгрейд", async ({ page }) => {
  // ответы на «Корни» — в CI только на iPhone (WebKit), Android не удваивает время; локально — любой проект
  test.skip(Boolean(process.env.CI) && test.info().project.name !== "iphone", "прогон «Корней» — только на iPhone");
  test.setTimeout(8 * 60_000);

  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E версии ${Date.now().toString(36)}`, storytellerName: "Бабушка Версия", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const { token } = (await res.json()) as { token: string };
  await skipWelcome(page, token);

  await test.step("хаб до оплаты: «Корни» бесплатно, дальше — 5 или 8 глав", async () => {
    await page.goto(`/f/${token}`);
    const pre = page.getByTestId("edition-pre");
    const on = await pre.waitFor({ timeout: 20_000 }).then(
      () => true,
      () => false,
    );
    test.skip(!on, "book_editions выключен — хаб прежний");
    await expect(pre).toContainText("Глава «Корни» — бесплатно.");
    await expect(pre).toContainText("Дальше — 5 или 8 глав");
    await expect(page.getByTestId("edition-compare-link")).toHaveAttribute("href", `/checkout/${token}`);
    await fits(page, "хаб до оплаты");
  });

  await test.step("«Корни» → стена оплаты: три версии, Стандарт советуем, пример разворота", async () => {
    await page.goto(`/record/${token}`);
    const h1 = page.getByRole("heading", { level: 1 });
    const wall = page.getByTestId("edition-wall");
    for (let n = 1; n <= 30; n++) {
      await expect(h1.or(wall).first()).toBeVisible({ timeout: 90_000 });
      if (await wall.isVisible()) break;
      const text = (await h1.textContent())!.trim();
      await page.locator('input[type="file"]').setInputFiles(audioFile(`versii-${n}.wav`, 8));
      await page.getByRole("button", { name: "Отправить рассказ" }).click();
      await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
      await expect(wall.or(h1.filter({ hasNotText: text })).or(page.getByRole("button", { name: /^(Следующий вопрос|Дальше)$/ })).first()).toBeVisible({ timeout: 90_000 });
      if (!(await wall.isVisible())) await continueAfterChapter(page, { not: text, timeout: 90_000 });
    }
    await expect(wall).toBeVisible();
    await expect(page.getByRole("heading", { name: "Глава «Корни» записана" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Выберите версию книги" })).toBeVisible();
    // В3b (#1505, решение Данила 18.12): главы, вопросы, время записи без пересечений; страниц нет до #1515
    for (const [e, chapters, time] of [
      ["short", "5 глав", "до 1 ч записи"],
      ["standard", "8 глав", "1–2 ч записи"],
      ["full", "8 глав + 2 главы родных", "2–3,5 ч записи"],
    ] as const) {
      const card = page.getByTestId(`edition-card-${e}`);
      await expect(card).toHaveAttribute("data-state", "buy");
      await expect(card.getByTestId("edition-chapters")).toHaveText(chapters);
      await expect(card).toContainText(time);
      await expect(card).toContainText("вопрос");
      await expect(card).not.toContainText("стр. в книге");
    }
    await expect(page.getByTestId("edition-card-standard")).toContainText("Советуем");
    await expect(page.getByTestId("edition-card-short")).not.toContainText("Советуем");
    await expect(page.getByTestId("edition-card-full")).toContainText("Внуки спрашивают");
    await expect(page.getByTestId("edition-spread")).toBeVisible();
    // прежние кнопки стены на месте
    await expect(page.getByRole("link", { name: "Выбрать книгу" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Посмотреть главу «Корни»" })).toBeVisible();
    await fits(page, "стена оплаты");
    await shot(page, "01-wall");
  });

  await test.step("выбор Короткой → демо-оплата → на записи «Глава N из 5»", async () => {
    await page.getByTestId("edition-choose-short").click();
    await page.waitForURL(/\/checkout\/[^/?]+\?from=record&plan=digital-1/);
    await expect(page.getByTestId("edition-radio-short")).toBeChecked();
    await expect(page.getByTestId("edition-card-standard")).toContainText("Советуем");
    await fits(page, "оплата");
    await shot(page, "02-checkout");
    await page.getByTestId("checkout-pay").click();
    await expect(page.getByRole("heading", { name: "Спасибо! Книга заказана (демо) ✓" })).toBeVisible();
    await page.getByRole("link", { name: "Продолжить запись" }).click();
    await page.waitForURL(/\/record\//);
    await expect(page.getByTestId("record-chapter").first()).toHaveText(/^Глава [2-5] из 5 · .+/, { timeout: 30_000 });
    await shot(page, "03-record-chapter");
  });

  await test.step("хаб: «Глава N из 5» и строка апгрейда «+2 000 ₸ — ещё 3 главы»", async () => {
    await page.goto(`/f/${token}`);
    const progress = page.getByTestId("edition-progress");
    await expect(progress).toHaveAttribute("data-edition", "short");
    await expect(page.getByTestId("edition-chapter")).toHaveText(/^Глава [1-5] из 5$/);
    await expect(progress.getByRole("list", { name: "Главы книги" }).getByRole("listitem")).toHaveCount(5);
    const up = page.getByTestId("edition-upgrade");
    await expect(up).toHaveAttribute("data-to", "standard");
    await expect(up).toContainText("Хотите полнее?");
    await expect(up).toContainText(KZT("+2 000"));
    await expect(up).toContainText("ещё 3 главы");
    await fits(page, "хаб с версией");
    await shot(page, "04-hub-short");
  });

  await test.step("апгрейд до Стандарта: доплата разницей → 8 глав, строка к Полной", async () => {
    await page.getByTestId("edition-upgrade").click();
    await page.waitForURL(/\/checkout\/[^/?]+\?plan=digital-2/);
    await expect(page.getByTestId("edition-card-short")).toHaveAttribute("data-state", "owned");
    await expect(page.getByTestId("edition-card-standard")).toHaveAttribute("data-state", "upgrade");
    // В3a: крупно — доплата «+2 000 ₸», ниже — полная цена версии
    await expect(page.getByTestId("edition-card-standard")).toContainText(KZT("+2 000"));
    await expect(page.getByTestId("edition-card-standard")).toContainText("полная цена");
    await expect(page.getByTestId("edition-radio-standard")).toBeChecked();
    await page.getByTestId("checkout-pay").click();
    // после оплаты — сразу в книгу (решение 25.12), там «Спасибо» и дополнения
    await page.waitForURL(/\/f\/[^/?]+\?paid=1$/);
    await expect(page.getByTestId("hub-paid")).toHaveAttribute("data-state", "paid");
    // и «В главе «…» добавилось N вопросов» — и в новой сессии (перезагрузка), пока на них нет рассказов
    await expect(page.getByTestId("edition-added")).toContainText(/В главе «.+» добавил(ся|ось) \d+ вопрос/);
    await page.reload();
    await expect(page.getByTestId("edition-added")).toBeVisible();
    const progress = page.getByTestId("edition-progress");
    await expect(progress).toHaveAttribute("data-edition", "standard");
    await expect(page.getByTestId("edition-chapter")).toHaveText(/^Глава [1-8] из 8$/);
    await expect(progress.getByRole("list", { name: "Главы книги" }).getByRole("listitem")).toHaveCount(8);
    const up = page.getByTestId("edition-upgrade");
    await expect(up).toHaveAttribute("data-to", "full");
    await expect(up).toContainText("Внуки спрашивают");
    await shot(page, "05-hub-standard");
  });
});
