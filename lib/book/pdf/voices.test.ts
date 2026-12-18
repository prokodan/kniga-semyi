// В2b (#1485, флаг book_editions): глава «Голоса семьи» в PDF — цитаты с подписью и QR к каждому голосу. Без голосов —
// модель и книга как раньше (ключа нет).
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import type { BookLang } from "@/lib/types";
import { chapterPieces } from "../chapters";
import { DEMO_BOOK } from "./demo";
import { composeBook, type BookInserts, type FamilyVoicesInsert } from "./model";
import { renderBook } from "./render";
import { v3RuKo } from "./v3.fixture";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-12-18T00:00:00Z");
const qr = (id: string) => `https://kniga.example/listen/voice/f/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;

const VOICES: FamilyVoicesInsert = {
  title: "Голоса семьи",
  lead: "Что говорят о рассказчике родные.",
  qrLabel: "Послушать голос",
  voices: [
    { id: "v1", text: "Он всегда первым вставал и ставил чайник.", signature: "Пётр, сын", lang: "ru", voiceUrl: qr("v1") },
    { id: "v2", text: "Учил меня играть в шахматы и никогда не поддавался.", signature: "Мария, внучка", lang: "ru", voiceUrl: qr("v2") },
  ],
};
const inserts: BookInserts = { words: [], behest: null, familyVoices: VOICES };

function pdfText(pdf: Buffer): string {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  let out = "";
  for (let i = 0; i < doc.countPages(); i++) out += doc.loadPage(i).toStructuredText("preserve-whitespace").asText().replace(/\s+/g, " ");
  return out;
}

describe("PDF: глава «Голоса семьи» (В2b)", () => {
  it("без голосов модель как раньше — ключа нет", () => {
    const base = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    expect(base.inserts).not.toHaveProperty("familyVoices");
    expect(composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts: { familyVoices: { ...VOICES, voices: [] } } })).toEqual(base);
    expect(composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts: { familyVoices: null } })).toEqual(base);
  });

  it("книга (прежний вид): своя страница, цитаты с подписью, пункт в оглавлении", async () => {
    const base = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    const book = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts });
    expect(book.pageCount).toBe(base.pageCount + 1);
    const t = pdfText(book.pdf);
    expect(t).toContain("Голоса семьи");
    expect(t).toContain("Пётр, сын");
    expect(t).toContain("никогда не поддавался");
  });

  it("книга v3: глава печатается", async () => {
    const t = pdfText((await renderBook({ ...v3RuKo("v3"), inserts })).pdf);
    expect(t).toContain("Голоса семьи");
    expect(t).toContain("Мария, внучка");
  });

  it("книга на любом языке: глава печатается", async () => {
    const langs: BookLang[] = ["en"];
    const section = {
      block: "roots" as const,
      texts: { en: { lang: "en" as const, title: "The House", epigraph: "", pieces: chapterPieces({ text: "My parents were born in the Far East.", captions: [] }) } },
      storyOrder: DEMO_BOOK.stories.filter((s) => s.block === "roots").map((s) => s.id),
      voiceUrl: qr("roots"),
    };
    const en: FamilyVoicesInsert = { title: "Family voices", lead: "What the family says.", qrLabel: "Listen", voices: [{ id: "v1", text: "He always made tea first.", signature: "Peter, son", lang: "en", voiceUrl: qr("v1") }] };
    const t = pdfText((await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt, inserts: { familyVoices: en }, any: { langs, sections: [section] } })).pdf);
    expect(t).toContain("Family voices");
    expect(t).toContain("Peter, son");
  });
});
