// Д3b (флаг design_v3 — в обычном e2e включены все флаги): книга и глава v3 — хаб /f/<токен>, глава раздела, рассказ
// /chapter/<id>, экран книги /book/<токен> на 390 / 768 / 1440 (проекты iphone — WebKit, iPhone Safari — и pixel).
// Шапка семьи (без разделов сайта), заголовки и текст главы Cormorant (текст главы ≥ 20 px), основная кнопка — медь, кнопки
// ≥ 48 px, без прокрутки вбок; переключатель языка главы сверху (подписи — из реестра языков), «Слова нашей семьи»
// (подчёркнутое слово → пояснение), плеер голоса прилипает к низу экрана. Действия и тексты экранов проверяют прежние спеки
// (book-nav, chapter-section, chapter-kk, name-spelling, family) и опись e2e/ui-inventory. Семья — своя и вымышленная,
// создаётся только в локальной базе e2e. Снимки — e2e-screens/book-v3/ (артефакт CI kiosk-screens).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { SupabaseObjectStore } from "@/lib/db/storage/supabase";
import { wav } from "./support";

const WIDTHS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
] as const;
const COPPER = "rgb(156, 85, 48)";
const WALNUT_DEEP = "rgb(33, 27, 24)";
const DIR = "e2e-screens/book-v3";

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x3b3000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return { FAMILY: id(1), TELLER: id(2), TOKEN: (pixel ? "3b3b" : "3b3a").repeat(16), S: { mama: id(11), place: id(12) } };
}

const RU_TEXT = [
  "Я родилась в сорок восьмом году в ауле под Талдықорғаном. Нас у родителей было пятеро, я — старшая.",
  "Апа вставала раньше всех. Пока мы спали, она успевала подоить корову и поставить самовар.",
  "Көке работал чабаном и уходил с отарой на всё лето. Мы ждали его у дороги.",
].join("\n\n");
const KK_TEXT = ["Мен қырық сегізінші жылы Талдықорған түбіндегі ауылда тудым.", "Апам бәрінен бұрын тұратын.", "Көкем шопан болып істеді."].join("\n\n");

async function seed() {
  const { FAMILY, TELLER, TOKEN, S } = keys();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  await must("удалить семью", db.from("families").delete().eq("id", FAMILY));
  await must("семья", db.from("families").insert({ id: FAMILY, name: `Книга v3 E2E · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru", "kk"], culture_packs: ["general", "kz"] }));
  await must("рассказчица", db.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Сәуле Ахметқызы", gender: "f", consent_at: "2026-11-20T10:00:00+05:00" }));
  const path = `${FAMILY}/${TELLER}/story-${S.mama}.wav`;
  await new SupabaseObjectStore(db).put("audio", path, wav(3), { contentType: "audio/wav", upsert: true });
  const story = (sid: string, qid: string, title: string, min: number) => ({
    id: sid,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block: "roots",
    question_id: qid,
    transcript: `${title}. Я родилась в ауле.`,
    text_ru: `${title}. Я родилась в ауле под Талдықорғаном. Апа пекла бауырсақи, а көке работал чабаном.`,
    title,
    quote: "Апа говорила: дом держится на хлебе.",
    status: "ready",
    duration_sec: 60,
    created_at: new Date(Date.now() - min * 60_000).toISOString(),
  });
  await must("истории", db.from("stories").insert([{ ...story(S.mama, "roots-02", "Апа и самовар", 30), audio_url: path, duration_sec: 3 }, story(S.place, "roots-01", "Аул под Талдықорғаном", 40)]));
  const chapter = { family_id: FAMILY, storyteller_id: TELLER, source_hash: "e2e-d3b", scores: {}, checks: [], gaps: [], attempts: 1, error: null, block: "roots", status: "ready", story_order: [S.mama, S.place] };
  await must(
    "главы",
    db.from("book_chapters").insert([
      { ...chapter, lang: "ru", title: "Дом держится на хлебе", epigraph: "Апа говорила: дом держится на хлебе.", text: RU_TEXT, captions: [{ paragraph: 1, text: "Апа", item: "R3" }] },
      { ...chapter, lang: "kk", title: "Үй нанмен тұрады", epigraph: "Апам айтатын: үй нанмен тұрады.", text: KK_TEXT, captions: [{ paragraph: 1, text: "Апа", item: "R3" }] },
    ]),
  );
}

async function shot(page: Page, name: string) {
  mkdirSync(DIR, { recursive: true });
  const w = page.viewportSize()?.width ?? 0;
  const file = `${DIR}/${test.info().project.name}-${w}-${name}.jpg`;
  await page.screenshot({ path: file, type: "jpeg", quality: 60, fullPage: true });
}

/** Общее у всех экранов книги v3: шапка семьи, Cormorant в заголовке, без прокрутки вбок, кнопки и поля ≥ 48 px. */
async function looksV3(page: Page, heading = "h1") {
  await expect(page.locator("html")).toHaveAttribute("data-design", "v3");
  await expect(page.getByTestId("book-v3")).toBeVisible();
  const header = page.getByTestId("site-header-v3");
  await expect(header).toHaveAttribute("data-variant", "family");
  await expect(header.getByRole("navigation")).toHaveCount(0);
  await expect(header).toHaveCSS("background-color", WALNUT_DEEP);
  expect(await page.locator(heading).first().evaluate((h) => getComputedStyle(h).fontFamily)).toContain("Cormorant v3");
  const m = await page.evaluate(() => {
    const main = document.querySelector("main")!;
    const low = [...main.querySelectorAll<HTMLElement>("button, [data-testid^='tile-'], [data-testid='continue-record'], [data-testid='listen-chapter'], [data-testid='back-to-toc'], [data-testid='next-chapter'], [data-testid='back-to-section'], [data-testid='toc'] a")]
      .filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden")
      .map((e) => ({ what: e.dataset.testid || (e.textContent ?? "").trim().slice(0, 30), h: e.getBoundingClientRect().height }))
      .filter((x) => x.h < 47.5);
    return { low, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  expect(m.low, "кнопки и ссылки ниже 48 px").toEqual([]);
  expect(m.overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
}

test.describe("Д3b: книга и глава v3", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("хаб, глава, рассказ и книга на 390 / 768 / 1440", async ({ page }) => {
    const { TOKEN, S } = keys();
    await page.goto(`/f/${TOKEN}`);
    test.skip((await page.locator("html").getAttribute("data-design")) !== "v3", "design_v3 выключен — экраны прежние");

    for (const size of WIDTHS) {
      await page.setViewportSize(size);

      await test.step(`${size.width}: хаб книги — оглавление, статусы, плитки, медная кнопка`, async () => {
        await page.goto(`/f/${TOKEN}`);
        await expect(page.getByTestId("book-hub")).toBeVisible();
        await looksV3(page);
        await expect(page.getByTestId("toc").locator('li[data-section="roots"]')).toHaveAttribute("data-status", "chapter");
        await expect(page.getByTestId("continue-record")).toHaveCSS("background-color", COPPER);
        for (const tile of ["names", "tree", "book", "voices"]) await expect(page.getByTestId(`tile-${tile}`), tile).toBeVisible();
        await shot(page, "hub");
      });

      await test.step(`${size.width}: глава — языки сверху, Cormorant ≥ 20 px, слова семьи, плеер внизу`, async () => {
        await page.goto(`/f/${TOKEN}/chapter/roots`);
        await looksV3(page);
        const tabs = page.getByRole("navigation", { name: "Глава" }).getByTestId("chapter-langs").getByRole("tab");
        await expect(tabs).toHaveText(["Русский", "Қазақша"]);
        const ru = page.getByTestId("chapter-text-ru");
        const body = ru.getByText(/Апа вставала раньше всех/);
        const font = await body.evaluate((p) => ({ family: getComputedStyle(p).fontFamily, size: parseFloat(getComputedStyle(p).fontSize) }));
        expect(font.family).toContain("Cormorant v3");
        expect(font.size, "текст главы").toBeGreaterThanOrEqual(20);
        // «Слова нашей семьи»: «апа» — из глоссария пакета kz; подчёркнуто первое вхождение, нажатие — пояснение под абзацем
        const word = ru.getByTestId("family-word").first();
        await expect(word).toBeVisible();
        await expect(ru.getByTestId("family-words")).toContainText("Слова нашей семьи");
        await word.click();
        await expect(ru.getByTestId("family-word-note")).toBeVisible();
        await expect(word).toHaveAttribute("aria-expanded", "true");
        const listen = page.getByTestId("listen-chapter");
        await expect(listen).toContainText("Послушайте эту главу её голосом");
        await expect(listen).toHaveCSS("position", "sticky");
        await expect(listen).toBeInViewport();
        await shot(page, "section-ru");
        await tabs.filter({ hasText: "Қазақша" }).click();
        await expect(page.getByTestId("chapter-text-kk")).toBeVisible();
        await expect(ru).toBeHidden();
        await shot(page, "section-kk");
      });

      // у рассказа семьи нет казахского текста (story_texts) — разворот одной страницей; вкладки RU | KZ проверяет chapter-kk
      await test.step(`${size.width}: рассказ — разворот, правка имён и дат на месте`, async () => {
        await page.goto(`/chapter/${S.mama}?token=${TOKEN}`);
        await looksV3(page, '[data-testid="chapter-page-ru"] h2'); // у рассказа нет h1 (как было) — заголовок страницы разворота
        await expect(page.getByTestId("back-to-section")).toHaveText("← Глава «Корни»");
        const ruPage = page.getByTestId("chapter-page-ru");
        await expect(ruPage).toBeVisible();
        expect(await ruPage.locator("p").last().evaluate((p) => parseFloat(getComputedStyle(p).fontSize))).toBeGreaterThanOrEqual(20);
        await expect(page.getByRole("link", { name: "✎ Исправить имена и даты" })).toBeVisible();
        await shot(page, "story");
      });

      await test.step(`${size.width}: экран книги — обложка тёмным орехом, PDF-кнопки прежние`, async () => {
        await page.goto(`/book/${TOKEN}`);
        await looksV3(page);
        await expect(page.locator("main section").first()).toHaveCSS("background-color", WALNUT_DEEP);
        await expect(page.getByText(/Готово для книги/)).toBeVisible();
        await shot(page, "book");
      });
    }
  });

  test("#1977: очень длинная фамилия на экране книги видна целиком", async ({ page }) => {
    const { TOKEN, TELLER } = keys();
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
    const { error } = await db.from("storytellers").update({ name: "Константинопольская-Преображенская-Рождественская Александра" }).eq("id", TELLER);
    expect(error).toBeNull();
    for (const size of WIDTHS) {
      await page.setViewportSize(size);
      await page.goto(`/book/${TOKEN}`);
      const out = await page.getByTestId("book-cover-name").evaluate((name) => {
        const card = name.closest("section")!.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(name);
        return [...range.getClientRects()].filter((r) => r.left < card.left || r.right > card.right).length;
      });
      expect(out, `${size.width}: имя за краем карточки`).toBe(0);
    }
    await shot(page, "book-long-name");
    // #2146: и на странице книги семьи: одно слово длиннее экрана переносится, вбок ничего не прокручивается
    expect((await db.from("storytellers").update({ name: "Константинопольскаяпреображенская Александра" }).eq("id", TELLER)).error).toBeNull();
    for (const size of WIDTHS) {
      await page.setViewportSize(size);
      await page.goto(`/f/${TOKEN}`);
      await expect(page.getByText("Константинопольскаяпреображенская Александра").first()).toBeVisible();
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${size.width}: прокрутка вбок на странице книги`).toBeLessThanOrEqual(0);
    }
  });
});
