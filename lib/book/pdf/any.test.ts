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
import { composeAnyBook, type AnySectionInput } from "./any";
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
  for (const p of [0, 1, 2, 3].filter((p) => p < doc.countPages())) {
    const pix = doc.loadPage(p).toPixmap(mupdf.Matrix.scale(1.6, 1.6), mupdf.ColorSpace.DeviceRGB, false, true);
    writeFileSync(path.join(dir, `${name}-p${p + 1}.png`), pix.asPNG());
  }
}

const PAIRS: { name: string; langs: BookLang[]; must: string[]; not: string[] }[] = [
  { name: "kk", langs: ["kk"], must: ["1-ТАРАУ", "Тамырлар", "Өзен жағасындағы үй", "Ғұмыр, қазақ, ұлы, үміт, һәм, іні", "Мазмұны"], not: ["Корни", "Дальнем"] },
  { name: "en", langs: ["en"], must: ["CHAPTER 1", "Roots", "The House by the River", "Contents"], not: ["Корни", "Дальнем"] },
  { name: "kk-en", langs: ["kk", "en"], must: ["Тамырлар", "Roots", "My parents were born", "Әке-шешем"], not: ["Дальнем"] },
  { name: "uk-ru", langs: ["uk", "ru"], must: ["РОЗДІЛ 1", "Коріння", "Корни", "Ґанок, Єва, їжак", "Зміст"], not: [] },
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
