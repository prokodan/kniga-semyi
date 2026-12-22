// Прогон интервью целиком, как в пятницу команда надиктует книгу «дедушки» (RU + KR): /start → голосовое согласие →
// «Корни» бесплатно → стена оплаты перед «Детством» → демо-оплата → «Продолжить запись» (#488) → все разделы до «Слов
// внукам». iPhone 390×844. Флаги в e2e включены все (book_assembler — интервью по костяку, interview_ux).
// Ответы — записи 8 с (заглушка расшифровки даёт длинный рассказ), уточнения — тоже. Снимки и журнал вопросов —
// e2e-screens/interview-walk/ (артефакт CI): по журналу видно, где интервью спотыкается (повторы, тупики, ошибки).
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { audioFile, continueAfterChapter, agreeConsent, SAVED_ANY, SAVED_WAIT, startFirstStory } from "./support";

test.use({ viewport: { width: 390, height: 844 } });

const DIR = "e2e-screens/interview-walk";

type Turn = { n: number; block: string; kind: "question" | "followup"; text: string; ko: string | null; ms: number };

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

test("интервью «дедушки» от /start до «Слов внукам»: стена после «Корней» → демо-оплата → «Продолжить запись»", async ({ page }) => {
  // ~50 ответов — в CI только iPhone (WebKit), Android не удваивает время; локально — любой проект
  test.skip(Boolean(process.env.CI) && test.info().project.name !== "iphone", "прогон целиком — только на iPhone");
  test.setTimeout(12 * 60_000);
  mkdirSync(DIR, { recursive: true });
  const turns: Turn[] = [];
  const problems: string[] = [];

  await test.step("/start (корё-сарам, RU + KR) → голосовое согласие", async () => {
    await page.goto("/start?country=KZ&pack=koryo");
    await page.getByLabel("Имя, как зовут в семье").fill("Дедушка Ким Виктор");
    await page.locator("label", { hasText: "Мужчина" }).click();
    await page.getByPlaceholder("Например, 1950").fill("1940");
    await page.getByPlaceholder("Город или село").fill("Уштобе");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await startFirstStory(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
    await shot(page, "01-first-question");
  });

  const h1 = page.getByRole("heading", { level: 1 });
  const paywall = page.getByRole("heading", { name: "Глава «Корни» записана" });
  const finished = page.getByText(/^Спасибо, .+!$/);
  let paid = false;
  let lines = 0; // #553: сколько вопросов-формулировок получили свой перевод вместо «≈»
  let prev = "";
  let t0 = Date.now();

  for (let n = 1; n <= 90; n++) {
    // экран: вопрос / уточнение, стена оплаты или «Спасибо!»
    await expect(h1.or(paywall).or(finished).first()).toBeVisible({ timeout: 90_000 });
    if (await finished.isVisible()) break;

    if (await paywall.isVisible()) {
      expect(paid, "стена оплаты второй раз").toBe(false);
      await shot(page, "02-paywall");
      await test.step("стена перед «Детством» → демо-оплата → «Продолжить запись» сразу к следующему вопросу (#488)", async () => {
        await page.getByRole("link", { name: "Выбрать книгу" }).click();
        await page.waitForURL(/\/checkout\/[0-9a-f]+\?from=record/);
        await page.getByRole("button", { name: "Оплатить (демо)" }).click();
        await expect(page.getByRole("heading", { name: "Спасибо! Книга заказана (демо) ✓" })).toBeVisible();
        await shot(page, "03-paid-continue");
        await page.getByRole("link", { name: "Продолжить запись" }).click();
        await page.waitForURL(/\/record\//);
        await expect(h1).toBeVisible({ timeout: 30_000 });
        await expect(page.getByText(/Детство/).first()).toBeVisible();
        await shot(page, "04-after-payment");
      });
      paid = true;
      t0 = Date.now();
      continue;
    }

    const text = (await h1.textContent())!.trim();
    const followup = await page.getByText(/· уточнение/).isVisible();
    // Д3a (флаг design_v3): в v3 строка раздела — p[data-block-title] (крупнее, без text-sm)
    const block = ((await page.locator("section:has(h1) > p.text-sm, section:has(h1) > p[data-block-title]").first().textContent()) ?? "").split("·")[0]!.trim();
    const koLine = page.locator('h1 + p[lang="ko"]');
    // #553: вопрос звучит формулировкой («…с вашей женой?») — под ним сначала «≈» и вопрос банка, потом перевод самой
    // формулировки (заглушка перевода помечает его «모의 번역»). Ждём замену и снимаем экран RU + KR.
    // Заглушка отвечает за миллисекунды: строка может быть уже заменена — вопрос-формулировку узнаём и по «≈», и по пометке.
    const exact = page.locator('h1 + p[lang="ko"]:not([data-gist])', { hasText: "모의 번역" });
    if (!followup && (await koLine.count())) {
      if (await koLine.getAttribute("data-gist")) await expect(exact, `#${n}: перевод формулировки «${text}» не пришёл`).toBeVisible({ timeout: 20_000 });
      if (await exact.count()) {
        await expect(exact).not.toContainText("≈");
        lines += 1;
        if (lines === 1) await shot(page, "05-question-line-kr");
      }
    }
    const ko = (await koLine.count()) ? ((await koLine.textContent()) ?? "").trim() : null;
    turns.push({ n, block, kind: followup ? "followup" : "question", text, ko, ms: Date.now() - t0 });
    if (/называли (её|его) (\S+)/.test(text)) {
      const [, who, word] = text.match(/называли (её|его) (\S+),/) ?? [];
      if ((who === "её" && /аппади|көке/.test(word ?? "")) || (who === "его" && /омани|апа/.test(word ?? ""))) problems.push(`#${n}: обращение не того человека — «${text}»`);
    }
    if (text === prev) problems.push(`#${n}: тот же текст второй раз подряд — «${text}»`);
    const alert = page.locator("main").getByRole("alert"); // вне main — объявление маршрута Next.js
    if (await alert.count()) problems.push(`#${n}: ошибка на экране — «${(await alert.first().textContent())?.trim()}»`);
    if (n <= 2 || /Слова внукам|Наказ/.test(block)) await shot(page, `q${String(n).padStart(2, "0")}`);
    prev = text;

    t0 = Date.now();
    await page.locator('input[type="file"]').setInputFiles(audioFile(`otvet-${n}.wav`, 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    // последний ответ — экран «Спасибо, …!» без вопроса; иначе — следующий вопрос или экран главы
    await expect(finished.or(h1.filter({ hasNotText: text })).or(page.getByRole("button", { name: /^(Следующий вопрос|Дальше)$/ })).first()).toBeVisible({ timeout: 90_000 });
    if (!(await finished.isVisible())) await continueAfterChapter(page, { not: text, timeout: 90_000 });
  }

  // #554: на экране «Спасибо» полоса разделов — с ✓ у пройденных, а не пустая
  await expect(page.getByRole("list", { name: "Разделы книги" }).locator('li[aria-label$="пройден"]').first()).toBeVisible();
  await shot(page, "99-finished");
  writeFileSync(`${DIR}/${test.info().project.name}-turns.json`, JSON.stringify({ turns, problems }, null, 2));
  expect(paid, "стена оплаты перед «Детством» была").toBe(true);
  expect(turns.some((t) => /Слова внукам|Наказ/i.test(t.block)), "дошли до «Слов внукам»").toBe(true);
  expect(problems).toEqual([]);
  // #553: у мужчины «Как вы познакомились с вашей женой?» и «Слова деда…» — формулировки: строка под ними переведена
  expect(lines, "вопросы-формулировки с переводом вместо «≈»").toBeGreaterThanOrEqual(1);
});
