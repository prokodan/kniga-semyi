// Л2c (#1336, флаг book_any_lang): PDF книги на любом языке — kk моно, en моно, kk | en, uk | ru; ru | ko — прежним
// документом, байт в байт (any не задан). Шрифты — по письменности: казахские ә…і, украинские ґ є ї, хангыль — не теряются.
// SHOTS=dir — сохранить первые страницы главы картинками (скриншоты для PR).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import type { BookLang } from "@/lib/types";
import { chapterPieces, type ChapterText } from "../chapters";
import { DEMO_BOOK } from "./demo";
import { composeAnyBook, kinIn, rowTitleIn, type AnyBookInput, type AnySectionInput } from "./any";
import type { BookInserts } from "./model";
import { tree, v3RuKo } from "./v3.fixture";
import { renderBook } from "./render";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const chapterUrl = (block: string) => `https://kniga.example/listen/chapter/5f2194db-a5f5-4d2e-b3fa-09d14f903b71/${block}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-12-16T00:00:00Z");

const T: Record<BookLang, { title: string; epigraph: string; body: string }> = {
  ru: { title: "Дом у реки", epigraph: "Корень у нас там, а жить нам здесь.", body: "Мои родители родились на Дальнем Востоке.\n\nДед — Ким Ен Себ\nОтец — Ким Сан Хо\n\nМама пекла лепёшки в саманном доме." },
  kk: { title: "Өзен жағасындағы үй", epigraph: "Тамырымыз сонда, ал өміріміз осында.", body: "Әке-шешем Қиыр Шығыста туған.\n\nАтам — Ким Ен Себ\nӘкем — Ким Сан Хо\n\nАнам саман үйде бауырсақ пісіретін. Ғұмыр, қазақ, ұлы, үміт, һәм, іні." },
  en: { title: "The House by the River", epigraph: "Our roots are there, but we live here.", body: "My parents were born in the Far East.\n\nGrandfather — Kim Yong Seb\nFather — Kim San Ho\n\nMother baked flatbread in the adobe house." },
  uk: { title: "Хата біля річки", epigraph: "Коріння наше там, а жити нам тут.", body: "Мої батьки народилися на Далекому Сході.\n\nДід — Кім Єн Себ\nБатько — Кім Сан Хо\n\nМама пекла ґалети в глиняній хаті, їжа була смачна. Ґанок, Єва, їжак." },
  ko: { title: "강가의 집", epigraph: "뿌리는 저기에 있지만 우리는 여기서 산다.", body: "부모님은 극동에서 태어나셨다.\n\n할아버지 — 김영섭\n아버지 — 김산호\n\n어머니는 흙집에서 빵을 구우셨다." },
  tr: { title: "Nehir kenarındaki ev", epigraph: "Köklerimiz orada, ama yaşamımız burada.", body: "Annemle babam Uzak Doğu'da doğdu.\n\nDedem — Kim Yong Seb\nBabam — Kim San Ho\n\nAnnem kerpiç evde ekmek pişirirdi. Çiçek, ğ, ılık, İstanbul, öğle, şeker, üzüm." },
};

const text = (lang: BookLang): ChapterText => ({ lang, title: T[lang].title, epigraph: T[lang].epigraph, pieces: chapterPieces({ text: T[lang].body, captions: [] }) });
const section = (langs: readonly BookLang[]): AnySectionInput => ({ block: "roots", texts: Object.fromEntries(langs.map((l) => [l, text(l)])), storyOrder: DEMO_BOOK.stories.filter((s) => s.block === "roots").map((s) => s.id), voiceUrl: chapterUrl("roots") });

function pdfText(pdf: Buffer): string[] {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) out.push(doc.loadPage(i).toStructuredText("preserve-whitespace").asText().replace(/\s+/g, " "));
  return out;
}

function shot(pdf: Buffer, name: string) {
  const dir = process.env.SHOTS;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, `${name}.pdf`), pdf);
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const pages = Number(process.env.SHOTS_PAGES || 4);
  for (const p of Array.from({ length: pages }, (_, i) => i).filter((p) => p < doc.countPages())) {
    const pix = doc.loadPage(p).toPixmap(mupdf.Matrix.scale(1.6, 1.6), mupdf.ColorSpace.DeviceRGB, false, true);
    writeFileSync(path.join(dir, `${name}-p${p + 1}.png`), pix.asPNG());
  }
}

const PAIRS: { name: string; langs: BookLang[]; must: string[]; not: string[] }[] = [
  { name: "kk", langs: ["kk"], must: ["1-ТАРАУ", "Тамырлар", "Өзен жағасындағы үй", "Ғұмыр, қазақ, ұлы, үміт, һәм, іні", "Мазмұны"], not: ["Корни", "Дальнем"] },
  { name: "en", langs: ["en"], must: ["CHAPTER 1", "Roots", "The House by the River", "Contents"], not: ["Корни", "Дальнем"] },
  { name: "kk-en", langs: ["kk", "en"], must: ["Тамырлар", "Roots", "My parents were born", "Әке-шешем"], not: ["Дальнем"] },
  { name: "uk-ru", langs: ["uk", "ru"], must: ["РОЗДІЛ 1", "Коріння", "Корни", "Ґанок, Єва, їжак", "Зміст"], not: [] },
  // ТР1 (#1528): ğ ı İ ş — из запасного NotoSerifLatinExtA (до ТР1 печатались пустыми местами)
  { name: "tr", langs: ["tr"], must: ["Nehir kenarındaki ev", "Çiçek, ğ, ılık, İstanbul, öğle, şeker, üzüm", "Köklerimiz orada"], not: ["Корни", "Дальнем"] },
  { name: "tr-ru", langs: ["tr", "ru"], must: ["Nehir kenarındaki ev", "Çiçek, ğ, ılık, İstanbul, öğle, şeker, üzüm", "Дальнем"], not: [] },
];

describe("Л2c: PDF книги на любом языке", () => {
  it.each(PAIRS)("$name — главы на языках книги, шрифт без потерь букв, русский — только если выбран", async ({ name, langs, must, not }) => {
    const r = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, any: { langs, sections: [section(langs)] } });
    // вразрядку (подпись «Глава N») текст достаётся с пробелами между буквами — сравниваем без пробелов
    const pages = pdfText(r.pdf).join(" ").replace(/\s+/g, "");
    for (const m of must) expect(pages).toContain(m.replace(/\s+/g, ""));
    for (const n of not) expect(pages).not.toContain(n.replace(/\s+/g, ""));
    expect(r.missingKorean).toEqual([]);
    shot(r.pdf, name);
  });

  it("разворот: глава на основном языке, следом на втором; моно — только основной", () => {
    const two = composeAnyBook({ ...DEMO_BOOK, voiceUrl, builtAt, any: { langs: ["kk", "en"], sections: [section(["kk", "en"])] } });
    const roots = two.chapters.find((c) => c.block === "roots")!;
    expect(roots.bodies.map((b) => [b.lang, b.label, b.heading])).toEqual([
      ["kk", "1-тарау", "Тамырлар"],
      ["en", "Chapter 1", "Roots"],
    ]);
    expect(two.mode).toBe("spread");
    const one = composeAnyBook({ ...DEMO_BOOK, voiceUrl, builtAt, any: { langs: ["en"], sections: [section(["en"])] } });
    expect(one.chapters.find((c) => c.block === "roots")!.bodies.map((b) => b.lang)).toEqual(["en"]);
    // разделы без главы на основном языке (у демо — рассказы только по-русски) в книгу en не попадают
    expect(one.chapters.map((c) => c.block)).toEqual(["roots"]);
  });

  it("ru | ko — прежним документом (any не задан): те же страницы и текст, что у прежней модели", async () => {
    const a = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    const b = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, any: undefined });
    // в PDF есть дата создания файла — сравниваем вёрстку: число страниц и текст каждой страницы
    expect(b.pageCount).toBe(a.pageCount);
    expect(pdfText(b.pdf)).toEqual(pdfText(a.pdf));
    expect(pdfText(a.pdf).join(" ")).toContain("우리 이야기");
    shot(a.pdf, "ru-ko");
  }, 60_000);
});

// ── Л3a (#1337): вставки уровня книги и древо на языках книги, вид v3 ──────────────────────────────────────────────

const INSERTS: BookInserts = {
  words: [
    { word: "аппади", meaning: "отец", equivalents: { ko: "아버지" }, meanings: { kk: "әке" }, source: "koryo" },
    { word: "кукси", meaning: "холодная лапша по-корёсарамски", equivalents: { ko: "국수" }, meanings: { kk: "корей салқын кеспесі" }, source: "koryo" },
    { word: "хансик", meaning: "весенний день поминовения", equivalents: {}, source: "family" },
  ],
  familyRecipes: [
    {
      storyId: "r1",
      block: "traditions",
      storyTitle: null,
      dish: "Бауырсақ",
      cook: "апам",
      ingredients: ["ұн", "сүт", "ашытқы"],
      steps: ["Қамырды илеп, бір сағат қойдық.", "Майға қуырдық."],
      tr: { ko: { dish: "바우르삭", cook: "어머니", ingredients: ["밀가루", "우유", "효모"], steps: ["반죽을 한 시간 두었다.", "기름에 튀겼다."] } },
      lang: "kk",
      voiceUrl: voiceUrl("r1"),
    },
  ],
};

const BEHEST: NonNullable<AnyBookInput["behest"]> = {
  lang: "ru",
  phrases: [
    { text: "Держитесь вместе.", tr: { kk: "Бірге болыңдар.", en: "Stick together.", uk: "Тримайтеся разом.", ko: "함께 지내라." } },
    { text: "Звоните друг другу просто так.", tr: { kk: "Бір-біріңе жай қоңырау шалыңдар." } },
  ],
  voiceUrl: chapterUrl("legacy"),
};

const anyInput = (langs: BookLang[], design?: "v3") => ({
  ...DEMO_BOOK,
  voiceUrl,
  builtAt,
  inserts: INSERTS,
  tree: tree(5, ["ru", ...langs.filter((l) => l === "ko")]),
  ...(design ? { design } : {}),
  any: { langs, sections: [section(langs)], behest: BEHEST },
});

describe("Л3a: вставки и древо в PDF книги на любом языке (#1337)", () => {
  it("на языках книги: основной первым, второй ниже; нет текста на основном языке — пункта нет; русского не подставляем", () => {
    const kk = composeAnyBook(anyInput(["kk"])).inserts;
    expect(kk.words.map((w) => [w.word, w.meanings.map((m) => m.lang)])).toEqual([
      ["аппади", ["kk"]],
      ["кукси", ["kk"]],
    ]); // «хансик» — значения на казахском нет: слова нет
    expect(kk.behest!.phrases.map((p) => p.map((l) => l.text))).toEqual([["Бірге болыңдар."], ["Бір-біріңе жай қоңырау шалыңдар."]]);
    expect(kk.recipes[0]!.cards.map((c) => [c.lang, c.recipe.dish])).toEqual([["kk", "Бауырсақ"]]);
    expect(kk.tree!.title.map((l) => l.text)).toEqual(["Біздің отбасымыз"]);

    const en = composeAnyBook(anyInput(["en"])).inserts;
    expect(en.words).toEqual([]); // значений на английском нет — без русских
    expect(en.behest!.phrases).toEqual([[{ lang: "en", text: "Stick together." }]]);
    expect(en.recipes).toEqual([]); // рецепт рассказан по-казахски, перевода на английский нет

    const ukRu = composeAnyBook(anyInput(["uk", "ru"])).inserts;
    expect(ukRu.behest!.phrases[0]!.map((l) => l.lang)).toEqual(["uk", "ru"]);
    expect(ukRu.words).toEqual([]); // значения по-украински нет — слово не печатается и по-русски
    expect(ukRu.tree!.title.map((l) => l.text)).toEqual(["Наша родина", "Наша семья"]);

    const kkKo = composeAnyBook(anyInput(["kk", "ko"])).inserts;
    expect(kkKo.recipes[0]!.cards.map((c) => c.lang)).toEqual(["kk", "ko"]);
    expect(kkKo.words[0]!.meanings.map((m) => m.text)).toEqual(["әке", "아버지"]);
  });

  it("древо: подписи рядов и родства на языке книги; непереведённое — без подписи", () => {
    expect(rowTitleIn("Родители", "en")).toBe("Parents");
    expect(rowTitleIn("Бабушки и дедушки", "kk")).toBe("Ата-әже");
    expect(rowTitleIn("Что-то своё", "en")).toBeNull();
    expect(kinIn("мама", "uk")).toBe("мама");
    expect(kinIn("бабушка · вторая жена", "en")).toBe("grandmother");
    expect(kinIn("тётя", "ko")).toBeNull();
    // ТР3: родство на турецком — у всех строк таблицы
    expect(kinIn("бабушка · вторая жена", "tr")).toBe("büyükanne");
    expect(kinIn("мама · жена", "tr")).toBe("anne · eşi");
    expect(kinIn("тётя", "tr")).toBe("teyze ya da hala");
    for (const ru of ["мама", "папа", "родитель", "бабушка", "дедушка", "прабабушка", "прадедушка", "прадед", "дочь", "сын", "ребёнок", "внучка", "внук", "правнучка", "правнук", "жена", "муж", "супруг", "сестра", "брат", "тётя", "дядя", "племянница", "племянник", "двоюродная сестра", "двоюродный брат", "невестка", "зять"])
      expect(kinIn(ru, "tr"), ru).toMatch(/^[a-zçğıöşü ]+$/);
    const t = composeAnyBook(anyInput(["en"])).inserts.tree!;
    const labels = t.rows.flatMap((r) => r.units.flat().map((p) => p.label)).filter(Boolean) as string[];
    expect(labels.length).toBeGreaterThan(0);
    for (const l of labels) expect(l).toMatch(/^[a-z' -]+( · [a-z' -]+)*$/);
  });

  const SHOTS: { name: string; langs: BookLang[]; must: string[]; not: string[] }[] = [
    { name: "v3-kk", langs: ["kk"], must: ["Біздің отбасымыз", "Біздің отбасымыздың сөздері", "Немерелерге өсиет", "Бауырсақ", "Тамырлар"], not: ["Наша семья", "Корни", "Держитесь"] },
    { name: "v3-en", langs: ["en"], must: ["Our family", "Words for my grandchildren", "Stick together.", "Roots"], not: ["Наша семья", "Корни", "Держитесь"] },
    { name: "v3-ko", langs: ["ko"], must: ["우리 가족", "함께 지내라.", "뿌리"], not: ["Наша семья", "Корни", "Держитесь"] },
    { name: "v3-kk-en", langs: ["kk", "en"], must: ["Тамырлар", "Roots", "Бірге болыңдар.", "Stick together."], not: ["Держитесь", "Корни"] },
    { name: "v3-uk-ru", langs: ["uk", "ru"], must: ["Наша родина", "Наша семья", "Тримайтеся разом.", "Держитесь вместе."], not: [] },
  ];

  it.each(SHOTS)("$name: вид v3, вставки и древо на языках книги — PDF без потерь букв", async ({ name, langs, must, not }) => {
    const r = await renderBook(anyInput(langs, "v3"));
    const all = pdfText(r.pdf).join(" ").replace(/\s+/g, "");
    for (const m of must) expect(all).toContain(m.replace(/\s+/g, ""));
    for (const n of not) expect(all).not.toContain(n.replace(/\s+/g, ""));
    expect(r.missingKorean).toEqual([]);
    shot(r.pdf, name);
  }, 60_000);
});

it("Л3a: ru | ko в виде v3 — прежним документом (снимок для сравнения вида)", async () => {
  const r = await renderBook(v3RuKo("v3"));
  expect(pdfText(r.pdf).join(" ")).toContain("우리");
  shot(r.pdf, "v3-ru-ko");
}, 60_000);
