// Волна 3a (флаг book_assembler): вставки уровня книги в PDF — «Слова нашей семьи» и «Наказ внукам».
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEMO_BOOK } from "./demo";
import { composeBook, type BookInserts } from "./model";
import { renderBook } from "./render";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-11-27T00:00:00Z");
const inserts: BookInserts = {
  words: [
    { word: "аппади", meaning: "отец", equivalents: { ko: "아버지" }, source: "koryo" },
    { word: "омани", meaning: "мать", equivalents: { ko: "어머니" }, source: "koryo" },
    { word: "кукси", meaning: "холодная лапша по-корёсарамски, главное блюдо застолья", equivalents: { ko: "국수" }, source: "koryo" },
    { word: "хансик", meaning: "весенний день поминовения, едут к родителям", equivalents: {}, source: "family" },
  ],
  behest: { phrases: ["Держитесь вместе. Звоните друг другу не по делу, а просто так.", "Внуки мои, богатство не в доме и не в машине."], voiceUrl: "https://kniga.example/listen/chapter/5f2194db-a5f5-4d2e-b3fa-09d14f903b71/legacy?s=AAAAAAAAAAAAAAAAAAAAAA" },
};

describe("PDF: вставки уровня книги (волна 3a)", () => {
  it("без вставок — модель и книга как раньше; пустые вставки — то же самое", () => {
    const base = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    expect(base.inserts).toEqual({ words: [], behest: null });
    expect(composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts: null })).toEqual(base);
    expect(composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts: { words: [], behest: { phrases: [], voiceUrl: "x" } } })).toEqual(base);
  });

  it("RU + KR: «Слова нашей семьи» и «Наказ внукам» — по странице каждая, корейский без пропусков", async () => {
    const base = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    const book = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts });
    expect(book.pageCount).toBe(base.pageCount + 2);
    expect(book.missingKorean).toEqual([]);
    if (process.env.PDF_OUT) writeFileSync(`${process.env.PDF_OUT}/inserts-ru-ko.pdf`, book.pdf);
    // только слова или только наказ — одна страница
    expect((await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts: { words: inserts.words } })).pageCount).toBe(base.pageCount + 1);
    expect((await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts: { behest: inserts.behest } })).pageCount).toBe(base.pageCount + 1);
  });

  it("RU + KZ: вставки печатаются без корейского шрифта; длинный список слов переносится на следующую страницу", async () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ word: `сөз ${i + 1}`, meaning: "праздничная похлёбка из семи продуктов на Наурыз", equivalents: {}, source: "kz" }));
    const base = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, langs: ["ru", "kk"] });
    const book = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, langs: ["ru", "kk"], inserts: { words: many, behest: inserts.behest } });
    expect(book.pageCount).toBeGreaterThanOrEqual(base.pageCount + 3);
    if (process.env.PDF_OUT) writeFileSync(`${process.env.PDF_OUT}/inserts-ru-kk.pdf`, book.pdf);
  });
});
