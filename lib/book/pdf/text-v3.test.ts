// Д4d (флаг design_v3): основной текст PDF — Cormorant Garamond 500, цифры прописные. Без textFont — книга как раньше.
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { DEMO_BOOK } from "./demo";
import { composeBook } from "./model";
import { renderBook } from "./render";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-12-14T00:00:00Z");

/** Все символы книги по шрифтам: имя шрифта → текст. */
function byFont(pdf: Buffer): Map<string, string> {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out = new Map<string, string>();
  for (let i = 0; i < doc.countPages(); i++) {
    doc
      .loadPage(i)
      .toStructuredText("preserve-whitespace")
      .walk({
        onChar: (c, _origin, font) => {
          out.set(font.getName(), (out.get(font.getName()) ?? "") + c);
        },
      });
  }
  return out;
}

const names = (m: Map<string, string>) => [...m.keys()].join(" ");

describe("PDF: шрифт основного текста v3", () => {
  it("без textFont — Cormorant нет ни в модели, ни в файле", async () => {
    expect(composeBook({ ...DEMO_BOOK, voiceUrl, builtAt })).not.toHaveProperty("textFont");
    const r = await renderBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    expect(names(byFont(r.pdf))).not.toContain("Cormorant");
  });

  it("textFont v3 — абзацы Cormorant 500 (с казахскими буквами и прописными цифрами), хангыль — Noto Serif KR", async () => {
    const one = DEMO_BOOK.stories[0]!;
    const story = { ...one, text_ru: "Әке 1937 жылы туды: ҚАЗІРГІ ауыл, 고맙습니다." };
    const r = await renderBook({ ...DEMO_BOOK, stories: [story], voiceUrl, builtAt, textFont: "v3" });
    const fonts = byFont(r.pdf);
    const body = [...fonts].filter(([n]) => n.includes("CormorantGaramond-Medium") && !n.includes("Italic")).map(([, t]) => t).join("");
    for (const piece of ["1937", "Әке", "ҚАЗІРГІ"]) expect(body, piece).toContain(piece);
    expect(body).not.toMatch(/[가-힣]/);
    expect(names(fonts)).toContain("NotoSerifKR");
  });
});
