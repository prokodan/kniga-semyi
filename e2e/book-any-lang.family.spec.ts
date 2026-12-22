// Л2c (#1336, флаг book_any_lang — в обычном e2e включены все флаги): книга на любом языке. Семья kk | en (оригинал главы —
// казахский, английский — перевод с казахского; служебной русской строки «через русский» нет на экране): глава
// «Тамырлар · Roots», вкладки «Қазақша | English», русского нигде нет; правка абзаца на английском — сохраняется как ручная
// правка и видна после перезагрузки. /start — лист «Книга для внуков»: 1 / 2 касания, превью «Тамырлар | Корни».
// Семья своя и вымышленная, только в локальной базе e2e. Снимки 390 / 768 — e2e-screens/book-any/ (артефакт CI).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

const WIDTHS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
] as const;
const DIR = "e2e-screens/book-any";

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x12c000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return { FAMILY: id(1), TELLER: id(2), STORY: id(11), TOKEN: (pixel ? "12cb" : "12ca").repeat(16) };
}

const KK = ["Мен қырық сегізінші жылы Талдықорған түбіндегі ауылда тудым.", "Апам бәрінен бұрын тұратын.", "Көкем шопан болып істеді."].join("\n\n");
const EN = ["I was born in forty-eight in a village near Taldykorgan.", "Mother got up before everyone.", "Father worked as a shepherd."].join("\n\n");

async function seed() {
  const { FAMILY, TELLER, STORY, TOKEN } = keys();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  await must("удалить семью", db.from("families").delete().eq("id", FAMILY));
  await must("семья", db.from("families").insert({ id: FAMILY, name: `Книга kk en E2E · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["kk", "en"], culture_packs: ["general", "kz"] }));
  await must("рассказчица", db.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Сәуле Ахметқызы", gender: "f", consent_at: "2026-12-16T10:00:00+05:00" }));
  // книга показывается, когда у рассказчицы есть свой рассказ (страница семьи читает главы только тогда)
  await must(
    "рассказ",
    db.from("stories").insert({ id: STORY, family_id: FAMILY, storyteller_id: TELLER, block: "roots", question_id: "roots-01", transcript: "Ауылда тудым.", text_ru: "Я родилась в ауле под Талдықорғаном.", title: "Ауыл", status: "ready", duration_sec: 60 }),
  );
  const chapter = { family_id: FAMILY, storyteller_id: TELLER, source_hash: "e2e-l2c", checks: [], gaps: [], attempts: 1, error: null, block: "roots", status: "ready", story_order: [STORY], captions: [] };
  await must(
    "главы",
    db.from("book_chapters").insert([
      { ...chapter, lang: "kk", title: "Үй нанмен тұрады", epigraph: "Апам айтатын: үй нанмен тұрады.", text: KK, scores: { origin: "kk" } },
      { ...chapter, lang: "en", title: "A house stands on bread", epigraph: "Mother used to say: a house stands on bread.", text: EN, scores: { from: "kk" } },
    ]),
  );
}

async function shot(page: Page, name: string) {
  mkdirSync(DIR, { recursive: true });
  const w = page.viewportSize()?.width ?? 0;
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${w}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

test.describe("Л2c: книга на любом языке", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("kk | en: глава на языках книги, без русского; правка абзаца — ручная правка", async ({ page }) => {
    const { TOKEN } = keys();
    for (const size of WIDTHS) {
      await page.setViewportSize(size);
      await test.step(`${size.width}: хаб — «Тамырлар · Roots»`, async () => {
        await page.goto(`/f/${TOKEN}`);
        await expect(page.getByText("Тамырлар").first()).toBeVisible();
        await expect(page.getByText("Roots").first()).toBeVisible();
        await shot(page, "hub");
      });
      await test.step(`${size.width}: глава — «Тамырлар», вкладки «Қазақша | English», русского нет`, async () => {
        await page.goto(`/f/${TOKEN}/chapter/roots`);
        await expect(page.getByRole("heading", { level: 1 })).toContainText("Тамырлар");
        await expect(page.getByRole("heading", { level: 1 })).toContainText("Roots");
        await expect(page.getByTestId("chapter-langs").first().getByRole("tab")).toHaveText(["Қазақша", "English"]);
        await expect(page.getByText("Корни")).toHaveCount(0);
        await expect(page.getByTestId("chapter-text-kk").or(page.locator('article[lang="kk"]')).first()).toContainText("Талдықорған");
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
        await shot(page, "chapter");
      });
    }

    await test.step("правка абзаца на английском — сохранена и видна после перезагрузки", async () => {
      await page.setViewportSize(WIDTHS[0]);
      await page.goto(`/f/${TOKEN}/chapter/roots`);
      const edit = page.getByTestId("chapter-edit");
      await edit.locator("summary").click();
      await edit.getByRole("tab", { name: "English" }).click();
      await edit.getByTestId("chapter-para-edit-1").click();
      await edit.getByTestId("chapter-edit-text").fill("Mother always got up before everyone else.");
      await edit.getByTestId("chapter-edit-save").click();
      await expect(edit.getByTestId("chapter-edit-result")).toBeVisible({ timeout: 15_000 });
      await shot(page, "edit");
      await page.reload();
      await page.getByTestId("chapter-langs").first().getByRole("tab", { name: "English" }).click();
      await expect(page.getByText("Mother always got up before everyone else.").first()).toBeVisible();
    });
  });

  test("/start: лист «Книга для внуков» — 1 / 2 касания и превью разворота", async ({ page }) => {
    for (const size of WIDTHS) {
      await page.setViewportSize(size);
      await page.goto("/start?country=KZ");
      const change = page.getByTestId("start-row-book-change");
      test.skip((await change.count()) === 0, "карточка /start v3 выключена — прежняя форма");
      await change.click();
      const sheet = page.getByTestId("sheet-book-any");
      await expect(sheet).toBeVisible();
      // снять всё выбранное по умолчанию, затем kk — основной, ru — второй
      for (const l of ["ru", "en", "kk", "ko", "uk"]) {
        const b = sheet.getByTestId(`book-lang-${l}`);
        if ((await b.getAttribute("aria-pressed")) === "true") await b.click();
      }
      await sheet.getByTestId("book-lang-kk").click();
      await expect(sheet.getByTestId("book-lang-kk")).toHaveAttribute("data-order", "1");
      await expect(sheet.getByTestId("book-preview")).toHaveAttribute("data-mode", "mono");
      await sheet.getByTestId("book-lang-ru").click();
      await expect(sheet.getByTestId("book-lang-ru")).toHaveAttribute("data-order", "2");
      await expect(sheet.getByTestId("book-preview")).toHaveAttribute("data-mode", "spread");
      await expect(sheet.getByTestId("book-preview-title")).toHaveText("Тамырлар | Корни");
      await shot(page, "start-sheet");
      // повторное касание — снять
      await sheet.getByTestId("book-lang-ru").click();
      await expect(sheet.getByTestId("book-lang-ru")).toHaveAttribute("aria-pressed", "false");
      await page.getByTestId("sheet-book-done").click();
      await expect(page.getByTestId("start-row-book-value")).toHaveText("Қазақша");
    }
  });
});
