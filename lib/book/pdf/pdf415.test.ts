// #415: обложка RU + KZ с печатью «Отбасы кітабы», «Слова внукам», подпись QR по полу, цитата — на странице своего языка.
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { DEMO_BOOK } from "./demo";
import { renderBook } from "./render";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const KK_QUOTE = "Сабыр түбі сары алтын";
const texts = DEMO_BOOK.stories.map((st) => ({
  story_id: st.id,
  lang: "kk" as const,
  title: "Әжемнің әңгімесі",
  text: "Мен 1940 жылы Үштөбеде дүниеге келдім. Әкем колхозда жұмыс істеді.",
  quote: KK_QUOTE,
}));

/** Текст страниц без пробелов и переносов (разрядка и перенос строк дают пробелы внутри слов) */
function pages(pdf: Uint8Array): string[] {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) out.push(doc.loadPage(i).toStructuredText("preserve-whitespace").asText().replace(/\s+/g, ""));
  return out;
}
const squeeze = (s: string) => s.replace(/\s+/g, "");

describe("#415 PDF", () => {
  it("RU + KZ: печать «Отбасы кітабы» на обложке, цитата KZ только на казахской странице, «Слова внукам»", async () => {
    const r = await renderBook({ ...DEMO_BOOK, voiceUrl, langs: ["ru", "kk"], texts });
    const p = pages(r.pdf);
    expect(p[0]).toContain("Отбасы");
    expect(p[0]).toContain("кітабы");
    const quote = squeeze(KK_QUOTE);
    // на странице с русской цитатой и QR («Послушайте…») казахской цитаты нет
    const ruPages = p.filter((t) => t.includes(squeeze("Послушайте этот рассказ")));
    expect(ruPages.length).toBeGreaterThan(0);
    for (const t of ruPages) {
      if (!t.toLowerCase().includes("·по-казахски")) expect(t).not.toContain(quote);
    }
    // каждая казахская часть главы — с цитатой
    const kkStarts = p.filter((t) => t.toLowerCase().includes("·по-казахски")).length;
    expect(p.join("").split(quote).length - 1).toBe(kkStarts);
    const all = p.join("");
    expect(all).toContain("СЛОВАВНУКАМ");
    expect(all).not.toMatch(/СЛОВАДЕДА|Словадеда/);
  }, 60_000);

  it("только RU — без печати на обложке", async () => {
    const r = await renderBook({ ...DEMO_BOOK, voiceUrl, langs: ["ru"] });
    const p = pages(r.pdf);
    expect(p[0]).not.toContain("Отбасы");
    expect(p[0]).not.toContain("우리");
  }, 60_000);

  it("подпись QR по полу: её / его / нейтрально", async () => {
    const one = DEMO_BOOK.stories.slice(0, 1).map((s) => ({ ...s, text_ru: "Жили мы на краю города. Папа работал шофёром." }));
    const base = { ...DEMO_BOOK, storyteller: { ...DEMO_BOOK.storyteller, name: "Ким Чер Су" }, voiceUrl, langs: ["ru"] as const, stories: one };
    const her = pages((await renderBook({ ...base, langs: ["ru"], gender: "f" })).pdf).join("");
    expect(her).toContain(squeeze("Послушайте этот рассказ её голосом"));
    expect(her).toContain(squeeze("Эту книгу рассказала"));
    const neutral = pages((await renderBook({ ...base, langs: ["ru"] })).pdf).join("");
    expect(neutral).toContain(squeeze("Послушайте этот рассказ голосом рассказчика"));
    expect(neutral).toContain(squeeze("В этой книге рассказывает"));
    expect(neutral).not.toMatch(/(её|его)голосом/);
  }, 60_000);
});
