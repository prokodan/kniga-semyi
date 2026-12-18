// А3 (#1552, флаг audiobook_v1): QR «Аудиокнига» на обложке — во всех трёх документах (прежняя пара, v3, книга на любом
// языке). Нет аудиокниги — обложка без QR и без подписи. SHOTS=dir — сохранить обложки картинками (для PR).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import type { BookLang } from "@/lib/types";
import { chapterPieces } from "../chapters";
import { DEMO_BOOK } from "./demo";
import { composeAnyBook } from "./any";
import { composeBook } from "./model";
import { renderBook } from "./render";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-12-19T00:00:00Z");
const audiobook = { url: "https://kniga.example/listen/audiobook/5f2194db-a5f5-4d2e-b3fa-09d14f903b71?s=AAAAAAAAAAAAAAAAAAAAAA", label: "Аудиокнига: наведите камеру телефона" };
const en = { url: audiobook.url, label: "Audiobook: point your phone camera" };

const enSection = (langs: readonly BookLang[]) => ({
  block: "roots" as const,
  texts: Object.fromEntries(langs.map((l) => [l, { lang: l, title: "Roots", epigraph: "", pieces: chapterPieces({ text: "We came from far away. The house stood by the river.", captions: [] }) }])),
  storyOrder: DEMO_BOOK.stories.filter((s) => s.block === "roots").map((s) => s.id),
  voiceUrl: "https://kniga.example/listen/chapter/x/roots?s=AAAAAAAAAAAAAAAAAAAAAA",
});

function coverText(pdf: Buffer): string {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  return doc.loadPage(0).toStructuredText("preserve-whitespace").asText().replace(/\s+/g, " ");
}

function shot(pdf: Buffer, name: string) {
  const dir = process.env.SHOTS;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  const pix = mupdf.Document.openDocument(pdf, "application/pdf").loadPage(0).toPixmap(mupdf.Matrix.scale(1.6, 1.6), mupdf.ColorSpace.DeviceRGB, false, true);
  writeFileSync(path.join(dir, `${name}-cover.png`), pix.asPNG());
}

describe("А3: QR аудиокниги на обложке", () => {
  it("модели несут QR только когда он задан", () => {
    expect(composeBook({ ...DEMO_BOOK, voiceUrl }).audiobook).toBeNull();
    expect(composeBook({ ...DEMO_BOOK, voiceUrl, audiobook }).audiobook).toEqual(audiobook);
    expect(composeAnyBook({ ...DEMO_BOOK, voiceUrl, any: { langs: ["en"], sections: [enSection(["en"])] } }).audiobook).toBeNull();
    expect(composeAnyBook({ ...DEMO_BOOK, voiceUrl, audiobook: en, any: { langs: ["en"], sections: [enSection(["en"])] } }).audiobook).toEqual(en);
  });

  const cases: { name: string; input: Parameters<typeof renderBook>[0]; label: string }[] = [
    { name: "ru-ko", input: { ...DEMO_BOOK, voiceUrl, builtAt }, label: audiobook.label },
    { name: "ru-ko-v3", input: { ...DEMO_BOOK, voiceUrl, builtAt, design: "v3" }, label: audiobook.label },
    { name: "en-any", input: { ...DEMO_BOOK, voiceUrl, builtAt, any: { langs: ["en"], sections: [enSection(["en"])] } }, label: en.label },
    { name: "en-any-v3", input: { ...DEMO_BOOK, voiceUrl, builtAt, design: "v3", any: { langs: ["en"], sections: [enSection(["en"])] } }, label: en.label },
  ];

  for (const c of cases) {
    it(`${c.name}: подпись и QR на обложке, страниц столько же; без аудиокниги — без подписи`, async () => {
      const ab = c.label === en.label ? en : audiobook;
      const [plain, withQr] = await Promise.all([renderBook(c.input), renderBook({ ...c.input, audiobook: ab })]);
      shot(withQr.pdf, c.name);
      expect(coverText(plain.pdf)).not.toContain(c.label.split(":")[0]);
      expect(coverText(withQr.pdf)).toContain(c.label);
      expect(withQr.pageCount).toBe(plain.pageCount);
    }, 60_000);
  }
});
