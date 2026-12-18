// Л4b (флаг book_any_lang): тексты книги на всех языках — обложка (название на основном языке, #1348), «Слова нашей
// семьи» en / uk (#1347), «Рецепты нашей семьи» en / uk (#1353). Рендер PDF: kk, en, uk, ko, kk | en, uk | ru, ru | ko.
// SHOTS=dir — сохранить обложку, страницу слов и страницу рецепта картинками (для PR).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import type { BookLang } from "@/lib/types";
import { chapterPieces, type ChapterText } from "../chapters";
import { WORDS_TITLE } from "../level/words";
import { RECIPES_TITLE } from "../level/recipe";
import { familyWords } from "../level/words";
import { DEMO_BOOK } from "./demo";
import type { BookInserts } from "./model";
import { renderBook } from "./render";
import { tree } from "./v3.fixture";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-12-17T00:00:00Z");
const BODY: Record<BookLang, string> = {
  ru: "Мама пекла бауырсақ, а на праздник ставили бесбармак.",
  kk: "Анам бауырсақ пісіретін, ал мерекеде бесбармақ тартатын.",
  en: "Mother baked baursak, and on holidays there was beshbarmak.",
  uk: "Мама пекла бауирсак, а на свято подавали бешбармак.",
  ko: "어머니는 바우르삭을 구우셨고 명절에는 베시바르마크를 차리셨다.",
  tr: "Annem bauırsak pişirirdi, bayramlarda da beşbarmak yapılırdı.",
};
const text = (lang: BookLang): ChapterText => ({ lang, title: null, epigraph: null, pieces: chapterPieces({ text: BODY[lang], captions: [] }) });

// слова — по-настоящему из глоссариев пакетов kz и koryo (значения kk / ko из глоссария, en / uk — таблица Л4b)
const words = familyWords({ texts: ["Мама пекла бауырсақ, а на праздник ставили бесбармак и кукси. Аппади сидел во главе дастарқана."], packs: ["kz", "koryo"], entities: [] }).words;
const RECIPE = {
  storyId: "r1",
  block: "traditions" as const,
  storyTitle: null,
  dish: "Бауырсақ",
  cook: "апам",
  ingredients: ["ұн", "сүт", "ашытқы"],
  steps: ["Қамырды илеп, бір сағат қойдық.", "Майға қуырдық."],
  tr: {
    ko: { dish: "바우르삭", cook: "어머니", ingredients: ["밀가루", "우유", "효모"], steps: ["반죽을 치대어 한 시간 두었어요.", "기름에 튀겼어요."] },
    en: { dish: "Baursak", cook: "my mother", ingredients: ["flour", "milk", "yeast"], steps: ["We kneaded the dough and left it for an hour.", "We fried it in oil."] },
    uk: { dish: "Бауирсак", cook: "мама", ingredients: ["борошно", "молоко", "дріжджі"], steps: ["Замісили тісто й залишили на годину.", "Посмажили в олії."] },
    ru: { dish: "Баурсак", cook: "мама", ingredients: ["мука", "молоко", "дрожжи"], steps: ["Замесили тесто и оставили на час.", "Обжарили в масле."] },
    tr: { dish: "Bauırsak", cook: "annem", ingredients: ["un", "süt", "maya"], steps: ["Hamuru yoğurup bir saat beklettik.", "Yağda kızarttık."] },
  },
  lang: "kk" as const,
  voiceUrl: voiceUrl("r1"),
};
const INSERTS: BookInserts = { words, familyRecipes: [RECIPE] as unknown as NonNullable<BookInserts["familyRecipes"]> };

const input = (langs: BookLang[]) => ({
  ...DEMO_BOOK,
  title: "Книга семьи: Ким",
  voiceUrl,
  builtAt,
  design: "v3" as const,
  inserts: INSERTS,
  tree: tree(5, ["ru", ...langs.filter((l) => l === "ko")]),
  any: {
    langs,
    sections: [{ block: "traditions" as const, texts: Object.fromEntries(langs.map((l) => [l, text(l)])), storyOrder: [], voiceUrl: voiceUrl("traditions") }],
    names: [{ name_ru: "Ким", name_ko: "김", name_kk: "Ким" }, { name_ru: "Ким Чер Су", name_ko: "김철수", name_kk: "Ким Чер Су" }],
  },
});

const pages = (pdf: Buffer): string[] => {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  return Array.from({ length: doc.countPages() }, (_, i) => doc.loadPage(i).toStructuredText("preserve-whitespace").asText().replace(/\s+/g, ""));
};
const squash = (s: string) => s.replace(/\s+/g, "");

function shot(pdf: Buffer, name: string, at: number[]) {
  const dir = process.env.SHOTS;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  for (const [k, p] of at.entries()) {
    if (p < 0) continue;
    const pix = doc.loadPage(p).toPixmap(mupdf.Matrix.scale(1.4, 1.4), mupdf.ColorSpace.DeviceRGB, false, true);
    writeFileSync(path.join(dir, `${name}-${["cover", "words", "recipe"][k]}.png`), pix.asPNG());
  }
}

const CASES: { name: string; langs: BookLang[]; title: string; must: string[] }[] = [
  { name: "kk", langs: ["kk"], title: "Отбасы кітабы: Ким", must: ["Майға қуырдық.", "майға пісірілген"] },
  { name: "en", langs: ["en"], title: "Family Book: Ким", must: ["beshbarmak — boiled meat", "We fried it in oil."] },
  { name: "uk", langs: ["uk"], title: "Книга родини: Ким", must: ["варене м’ясо", "Посмажили в олії."] },
  { name: "ko", langs: ["ko"], title: "가족의 책: 김", must: ["김철수", "기름에 튀겼어요.", "아버지"] },
  { name: "kk-en", langs: ["kk", "en"], title: "Отбасы кітабы: Ким", must: ["beshbarmak — boiled meat", "We fried it in oil."] },
  { name: "uk-ru", langs: ["uk", "ru"], title: "Книга родини: Ким", must: ["варене м’ясо", "Обжарили в масле."] },
  // ТР3: турецкий — моно и пары tr | ru, kk | tr, tr | en (ç ğ ı İ ö ş ü в шрифте книги)
  { name: "tr", langs: ["tr"], title: "Aile Kitabı: Ким", must: ["Yağda kızarttık.", "Hamuru yoğurup bir saat beklettik."] },
  { name: "tr-ru", langs: ["tr", "ru"], title: "Aile Kitabı: Ким", must: ["Yağda kızarttık.", "Обжарили в масле."] },
  { name: "kk-tr", langs: ["kk", "tr"], title: "Отбасы кітабы: Ким", must: ["Майға қуырдық.", "Yağda kızarttık."] },
  { name: "tr-en", langs: ["tr", "en"], title: "Aile Kitabı: Ким", must: ["Yağda kızarttık.", "We fried it in oil."] },
];

describe("Л4b: тексты книги на языках книги — обложка, «Слова семьи», рецепт", () => {
  it.each(CASES)("$name: название на основном языке, слова и рецепт на языках книги", async ({ name, langs, title, must }) => {
    const r = await renderBook(input(langs));
    const p = pages(r.pdf);
    const all = p.join("");
    expect(p[0]).toContain(squash(title));
    expect(all).not.toContain(squash("Книга семьи: Ким"));
    for (const m of must) expect(all).toContain(squash(m));
    const wordsAt = p.findIndex((x, i) => i > 1 && x.includes(squash(WORDS_TITLE[langs[0]!])));
    const recipeAt = p.findLastIndex((x) => x.includes(squash(RECIPES_TITLE[langs[0]!])));
    expect(wordsAt).toBeGreaterThan(0);
    expect(recipeAt).toBeGreaterThan(0);
    expect(r.missingKorean).toEqual([]);
    shot(r.pdf, name, [0, wordsAt, recipeAt]);
  }, 60_000);

  it("ru | ko — прежним документом: название по-русски, как было", async () => {
    const r = await renderBook({ ...input(["ru", "ko"]), any: undefined });
    const p = pages(r.pdf);
    expect(p.join("")).toContain(squash("Книга семьи: Ким"));
    const wordsAt = p.findIndex((x, i) => i > 1 && x.includes(squash(WORDS_TITLE.ru)));
    shot(r.pdf, "ru-ko", [0, wordsAt, p.findLastIndex((x) => x.includes(squash("Рецепт")))]);
  }, 60_000);
});
