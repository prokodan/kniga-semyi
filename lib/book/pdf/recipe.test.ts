// #452 (подфлаг family_recipe): «Рецепт семьи» в PDF — карточка на той же странице, что рассказ о блюде; перевод — на
// странице второго языка; A5 и A4, RU | KR и RU | KZ; без рецептов книга не меняется.
import { mkdirSync, writeFileSync } from "node:fs";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { familyRecipes, type RecipeCard } from "../level/recipe";
import { DEMO_KIOSK_BOOK } from "./demo";
import { composeBook, type BookInput } from "./model";
import { renderBook } from "./render";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-11-27T00:00:00Z");
const base: BookInput = { ...DEMO_KIOSK_BOOK, voiceUrl, builtAt };

/** Рецепт — тем же кодом, что в продукте, из историй книги киоска («День чимчи»). */
const found = familyRecipes(base.stories.map((s) => ({ id: s.id, block: s.block, questionId: null, title: s.title, text: s.text_ru ?? "" })));
const KO = { dish: "김치", cook: null, ingredients: ["배추", "무", "마늘"], steps: ["어머니는 큰 통에 배추를 절이셨고, 우리 아이들은 손가락이 따끔거릴 때까지 무를 갈고 마늘을 깠다."] };
const KK = { dish: "Чимчи", cook: null, ingredients: ["қырыққабат", "шалғам", "сарымсақ"], steps: ["Анам үлкен бөшкеде қырыққабат тұздайтын, ал біз, балалар, саусағымыз ашығанша шалғам үгіп, сарымсақ аршитынбыз."] };
const card = (tr: RecipeCard["tr"]): RecipeCard => ({ ...found[0]!, tr });

function pagesText(pdf: Buffer): string[] {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) out.push(
      doc
        .loadPage(i)
        .toStructuredText("preserve-whitespace")
        .asText()
        // переносы слов по слогам («чес-\nнок») склеиваем: ищем фразы, а не строки
        .replace(/[-\u00ad]\n/g, "")
        .replace(/\s+/g, " "),
    );
  return out;
}

function savePages(name: string, pdf: Buffer, pages: number[]): void {
  const dir = process.env.PDF_OUT;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/${name}.pdf`, pdf);
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  for (const p of pages) {
    const pix = doc.loadPage(p).toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
    writeFileSync(`${dir}/${name}-p${p + 1}.png`, pix.asPNG());
  }
}

/** Подпись карточки (заголовок набран вразрядку — в тексте PDF он «Р Е Ц Е П Т…», ищем по строке продуктов). */
const RU_CARD = "Что нужно: капуста, редька, чеснок";
const KO_CARD = "재료: 배추, 무, 마늘";
const KK_CARD = "Не керек: қырыққабат, шалғам, сарымсақ";
const STEP = "тёрли редьку и чистили чеснок";
const first = (pages: string[], needle: string) => pages.findIndex((t) => t.includes(needle));
const count = (pages: string[], needle: string) => pages.reduce((n, t) => n + t.split(needle).length - 1, 0);

describe("PDF: «Рецепт семьи» (#452)", () => {
  it("рецепт находится в историях книги киоска: чимчи — капуста, редька, чеснок, шаг дословно", () => {
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ dish: "Чимчи", cook: "мама", ingredients: ["капуста", "редька", "чеснок"] });
    expect(found[0]!.steps[0]).toContain(STEP);
  });

  it("без рецептов — модель как раньше; рецепт истории, которой нет в книге, не печатается", () => {
    const plain = composeBook(base);
    expect(plain.inserts).not.toHaveProperty("recipes");
    expect(composeBook({ ...base, inserts: { recipes: [] } })).toEqual(plain);
    expect(composeBook({ ...base, inserts: { recipes: [{ ...card({}), storyId: "нет-такой" }] } })).toEqual(plain);
    expect(composeBook({ ...base, inserts: { recipes: [card({ ko: KO })] } }).inserts.recipes).toHaveLength(1);
  });

  for (const size of ["A5", "A4"] as const) {
    it(`${size}, RU | KR: карточка — в главе о блюде (та же страница или разворот), перевод — на корейской странице главы`, async () => {
      const plain = await renderBook(base, { size });
      const book = await renderBook({ ...base, inserts: { recipes: [card({ ko: KO })] } }, { size });
      expect(book.missingKorean).toEqual([]);
      const pages = pagesText(book.pdf);
      const told = first(pages, STEP); // страница, где рассказано о блюде
      const ru = first(pages, RU_CARD);
      const koText = first(pages, "무를 갈고 마늘을 깠다"); // корейская страница главы
      const ko = first(pages, KO_CARD);
      // карточка — на странице рассказа о блюде или на соседней (разворот), и раньше корейской страницы главы
      expect(ru - told).toBeGreaterThanOrEqual(0);
      expect(ru - told).toBeLessThanOrEqual(1);
      expect(ru).toBeLessThanOrEqual(koText);
      // по одной карточке на язык; шаг стоит дословно: в рассказе и в карточке
      expect(count(pages, RU_CARD)).toBe(1);
      expect(count(pages, STEP)).toBe(2);
      // перевод — на странице второго языка (или соседней), после корейского текста главы
      expect(ko - koText).toBeGreaterThanOrEqual(0);
      expect(ko - koText).toBeLessThanOrEqual(1);
      expect(count(pages, "무를 갈고 마늘을 깠다")).toBe(2);
      // две карточки добавили книге не больше двух страниц (на A4 — ни одной)
      expect(book.pageCount - plain.pageCount).toBeLessThanOrEqual(size === "A5" ? 2 : 0);
      savePages(`recipe-${size}-ru-ko`, book.pdf, [...new Set([told, ru, koText, ko])]);
    }, 60_000);

    it(`${size}, RU | KZ: карточка и казахский перевод — на своих страницах главы`, async () => {
      // книга киоска на RU + KZ: казахские тексты историй — строками story_texts (здесь — только у главы с рецептом)
      const story = base.stories.find((s) => s.id === found[0]!.storyId)!;
      const texts = [{ story_id: story.id, lang: "kk" as const, title: "Чимчи күні", text: "Жыл сайын күзде, қарашада, бізде чимчи күні болатын. Анам үлкен бөшкеде қырыққабат тұздайтын, ал біз, балалар, саусағымыз ашығанша шалғам үгіп, сарымсақ аршитынбыз.\nКешке анам дәмін татып: «Биылғысы былтырғыдан дәмдірек», — дейтін.", quote: null, origin: "ai" as const, status: "ready" as const }];
      const input = { ...base, langs: ["ru", "kk"] as const, texts: texts as unknown as BookInput["texts"] };
      const book = await renderBook({ ...input, inserts: { recipes: [card({ kk: KK })] } }, { size });
      const pages = pagesText(book.pdf);
      const told = first(pages, STEP);
      const ru = first(pages, RU_CARD);
      const kkText = first(pages, "сарымсақ аршитынбыз");
      const kk = first(pages, KK_CARD);
      expect(ru - told).toBeGreaterThanOrEqual(0);
      expect(ru - told).toBeLessThanOrEqual(1);
      expect(kk - kkText).toBeGreaterThanOrEqual(0);
      expect(kk - kkText).toBeLessThanOrEqual(1);
      expect(count(pages, "сарымсақ аршитынбыз")).toBe(2);
      // #641: заголовки карточек — все буквы на месте, казахский тоже прописными вразрядку (перед этим тестом в том же
      // процессе уже собраны книги с прописной «Ы» — раньше после них «БІЗДІҢ» печаталось как «ІЗДІҢ»)
      expect(pages[kk]!.replace(/\s+/g, "")).toContain("БІЗДІҢОТБАСЫМЫЗДЫҢРЕЦЕПТІ");
      expect(pages[ru]!.replace(/\s+/g, "")).toContain("РЕЦЕПТНАШЕЙСЕМЬИ");
      savePages(`recipe-${size}-ru-kk`, book.pdf, [...new Set([told, ru, kkText, kk])]);
    }, 60_000);
  }

  it("годного перевода нет — рецепт только на русской странице, корейская страница без карточки", async () => {
    const book = await renderBook({ ...base, inserts: { recipes: [card({})] } });
    const pages = pagesText(book.pdf);
    expect(count(pages, RU_CARD)).toBe(1);
    expect(count(pages, "재료:")).toBe(0);
  }, 60_000);

  it("глава-раздел сборщика: карточка стоит за абзацем о блюде, а не в конце главы", async () => {
    const story = base.stories.find((s) => s.id === found[0]!.storyId)!;
    const others = base.stories.filter((s) => s.block === "traditions" && s.id !== story.id);
    const paras = [...(story.text_ru ?? "").split("\n"), ...others.flatMap((s) => (s.text_ru ?? "").split("\n"))];
    const sections = [{ block: "traditions" as const, storyOrder: [story.id, ...others.map((s) => s.id)], voiceUrl: "https://kniga.example/listen/chapter/x", texts: { ru: { lang: "ru" as const, title: "День чимчи", epigraph: null, pieces: paras.map((text) => ({ kind: "para" as const, text })) } } }];
    const book = await renderBook({ ...base, langs: ["ru"], sections, inserts: { recipes: [card({})] } });
    const pages = pagesText(book.pdf);
    const all = pages.join(" ");
    // карточка — между первым абзацем (о блюде) и вторым абзацем главы
    expect(all.indexOf(RU_CARD)).toBeGreaterThan(all.indexOf("пока пальцы не начинало щипать"));
    expect(all.indexOf(RU_CARD)).toBeLessThan(all.indexOf("Вечером мама пробовала"));
    expect(first(pages, RU_CARD) - first(pages, STEP)).toBeLessThanOrEqual(1);
    savePages("recipe-A5-section-ru", book.pdf, [first(pages, RU_CARD)]);
  }, 60_000);
});
