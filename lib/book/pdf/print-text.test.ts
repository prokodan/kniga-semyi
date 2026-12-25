// Ф2 (#2113): редкие знаки шести языков в PDF — не пустое место. Сначала тест на готовом PDF, потом правка.
import { readFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import type { BookLang } from "@/lib/types";
import { chapterPieces, type ChapterText } from "../chapters";
import { DEMO_BOOK } from "./demo";
import { printable, printText } from "./print-text";
import { renderBook } from "./render";
import { missingGlyphs } from "./tale-render";

const BODY: Record<BookLang, string> = {
  ru: "Папа\u2011то был добры\u0438\u0306, а мороз \u221230.",
  kk: "Ата\u2010бабам Іле бойында тұрған, қазір де сол жерде.",
  ko: "우리\u2011집은 강가에 있었다.",
  en: "My well\u2011known grandfather kept 5\u201210 horses.",
  uk: "Моя пам\u02bcять, м\u02bcяч і п\u02bcять яблук за 3\u20b4.",
  tr: "Anne\u2011babam I\u0307stanbul'da 5\u20ba verdi.",
};
const WANT: Record<BookLang, string> = {
  ru: "Папа-то был добрый, а мороз –30.",
  kk: "Ата-бабам Іле бойында тұрған, қазір де сол жерде.",
  ko: "우리-집은 강가에 있었다.",
  en: "My well-known grandfather kept 5–10 horses.",
  uk: "Моя пам’ять, м’яч і п’ять яблук за 3грн.",
  tr: "Anne-babam İstanbul'da 5TL verdi.",
};
const LANGS = Object.keys(BODY) as BookLang[];

function pdfText(pdf: Buffer): string {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  return Array.from({ length: doc.countPages() }, (_, i) => doc.loadPage(i).toStructuredText("preserve-whitespace").asText()).join(" ").replace(/\s+/g, " ");
}

describe("Ф2 · знаки, которых нет в шрифтах", () => {
  it.each(LANGS)("%s: в PDF книги текст без пустых мест", async (lang) => {
    const text: ChapterText = { lang, title: "1", epigraph: null, pieces: chapterPieces({ text: BODY[lang], captions: [] }) };
    const r = await renderBook({
      ...DEMO_BOOK,
      voiceUrl: () => "https://kniga.example/listen/1",
      design: "v3",
      any: { langs: [lang], sections: [{ voiceUrl: "https://kniga.example/listen/roots", block: "roots", texts: { [lang]: text }, storyOrder: DEMO_BOOK.stories.map((s) => s.id) }] },
    });
    expect(pdfText(r.pdf)).toContain(WANT[lang]);
  }, 60_000);

  it.each(LANGS)("%s: оба шрифта сказки держат текст", (lang) => {
    for (const set of ["little", "tale2"] as const) expect(missingGlyphs(printText(BODY[lang]), set, lang)).toEqual([]);
  });

  it("адреса, картинки и даты не меняются, обычная строка — та же", () => {
    const d = new Date(0), b = Buffer.from("x");
    const v = printable({ url: "https://a.b/п\u02bc", d, b, m: ["Ґанок, Әже, çğıİöşü, 할머니"] });
    expect(v).toEqual({ url: "https://a.b/п\u02bc", d, b, m: ["Ґанок, Әже, çğıİöşü, 할머니"] });
    expect(v.d).toBe(d);
    expect(v.b).toBe(b);
  });

  it("сборка книги и сказки берёт printable", () => {
    for (const f of ["render.ts", "tale-render.ts"]) expect(readFileSync(path.join(process.cwd(), "lib/book/pdf", f), "utf8")).toContain("printable(");
  });
});
