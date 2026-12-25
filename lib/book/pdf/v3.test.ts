// Д4b (флаг design_v3): PDF книги v3. Флаг выключен — книга байт в байт как в main (эталон — lib/book/pdf/rukr-golden.test.ts);
// включён — обложка с эмблемой и «Семья <фамилия>», номера глав, QR у каждой главы, Cormorant + Noto Serif KR, текст не мельче
// 10 pt (кроме подписей в карточках древа), выходные данные с memoroots и help@memoroots.com, размер ≤ +30 % к прежнему PDF.
//
// Снимки страниц: PDF_V3_OUT=<папка> npx vitest run lib/book/pdf/v3.test.ts → <папка>/ru-ko/p01.png … и <папка>/ru-kk/…,
// там же PDF целиком. В CI снимки делает e2e/pdf-v3.family.spec.ts (артефакт kiosk-screens, папка pdf-v3/).
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { afterEach, describe, expect, it, vi } from "vitest";
import { coverFamilyLine, coverFontSize, coverSurname } from "./cover-v3";
import { DEMO_BOOK } from "./demo";
import { COLOPHON_V3 } from "./document-v3";
import { composeBook } from "./model";
import { renderBook } from "./render";
import { COLOR_V3, TYPE_V3 } from "./theme-v3";
import { v3RuKk, v3RuKo, V3_VOICE } from "./v3.fixture";

const OUT = process.env.PDF_V3_OUT;
/**
 * Для агентов без доступа к артефактам CI (как снимки киоска в ветках z5/kiosk-*): в ветках z3/pdf-* job `ci` печатает страницы
 * PNG (масштаб 1) в лог строками «PDFV3PAGE <книга> <стр.> <base64>».
 */
const LOG_PAGES = /^z3\/pdf/.test(process.env.GITHUB_HEAD_REF ?? "");
const NOW = new Date("2026-11-28T00:00:00Z");
/** Эталон демо-книги RU + KR из lib/book/pdf/rukr-golden.test.ts (код main) */
const GOLDEN_DEMO = "fae84e03f9e99c3e944db5f53cac5dce99feade7575ff1956a3fa96e75ca8315";

afterEach(() => {
  vi.useRealTimers();
});

async function render(input: Parameters<typeof renderBook>[0]) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  try {
    return await renderBook(input);
  } finally {
    vi.useRealTimers();
  }
}

const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const squeeze = (s: string) => s.replace(/[\s­]+/g, "");

interface PageInfo {
  text: string;
  /** символ → шрифт и кегль */
  chars: { c: string; font: string; size: number }[];
}

function readPages(pdf: Uint8Array, snap?: string, logName?: string): PageInfo[] {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: PageInfo[] = [];
  if (snap) mkdirSync(snap, { recursive: true });
  for (let i = 0; i < doc.countPages(); i++) {
    const page = doc.loadPage(i);
    const st = page.toStructuredText("preserve-whitespace");
    const chars: PageInfo["chars"] = [];
    st.walk({
      onChar: (c, _origin, font, size) => {
        chars.push({ c, font: font.getName(), size });
      },
    });
    out.push({ text: squeeze(st.asText()), chars });
    if (LOG_PAGES && logName) {
      const png = page.toPixmap(mupdf.Matrix.scale(1, 1), mupdf.ColorSpace.DeviceRGB, false, true).asPNG();
      console.info(`PDFV3PAGE ${logName} ${i + 1} ${Buffer.from(png).toString("base64")}`);
    }
    if (snap) {
      const png = page.toPixmap(mupdf.Matrix.scale(1.6, 1.6), mupdf.ColorSpace.DeviceRGB, false, true).asPNG();
      writeFileSync(path.join(snap, `p${String(i + 1).padStart(2, "0")}.png`), png);
    }
  }
  return out;
}

/** Контраст WCAG двух цветов #rrggbb */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

describe("PDF v3: обложка — «Семья <фамилия>» из данных книги", () => {
  it("из названия книги, из ФИО рассказчика с отчеством; иначе — не выдумываем", () => {
    expect(coverSurname("Книга семьи Ким", "Ким Чер Су")).toBe("Ким");
    expect(coverSurname("Книга семьи: Тен", "")).toBe("Тен");
    expect(coverSurname("Семья Огай", "")).toBe("Огай");
    expect(coverSurname("Бабушкины рассказы", "Пак Мария Николаевна")).toBe("Пак");
    expect(coverSurname("Бабушкины рассказы", "Сейткали Айгерим Нурлановна")).toBe("Сейткали");
    expect(coverSurname("Бабушкины рассказы", "Ерлан Серікұлы")).toBeNull();
    expect(coverSurname("Бабушкины рассказы", "Мария")).toBeNull();
    expect(coverFamilyLine("Книга семьи Ли", "Ли Нина")).toBe("Семья Ли");
    expect(coverFamilyLine("Наша история", "Анна")).toBeNull();
  });
});

describe("PDF: очень длинная фамилия на обложке (#1977)", () => {
  const LONG = "Константинопольская-Преображенская";
  /** Обложка: весь ли текст на ней и не выходит ли буква за край листа */
  function cover(pdf: Uint8Array) {
    const page = mupdf.Document.openDocument(pdf, "application/pdf").loadPage(0);
    const [, , width] = page.getBounds();
    const edges: number[] = [];
    let text = "";
    page.toStructuredText("preserve-whitespace").walk({
      onChar: (c, _origin, _font, _size, quad) => {
        text += c;
        if (c.trim()) edges.push(quad[0], quad[2]);
      },
    });
    return { text: squeeze(text), left: Math.min(...edges), right: width - Math.max(...edges) };
  }

  it("название и имя видны целиком, на листе A5 и A4", async () => {
    const book = v3RuKo("v3");
    const long = { ...book, storyteller: { ...book.storyteller, name: `${LONG} Александра Константиновна` }, title: `Книга семьи ${LONG}` };
    for (const size of ["A5", "A4"] as const) {
      const page = cover((await renderBook(long, { size })).pdf);
      expect(page.text, size).toContain(squeeze(`Семья ${LONG}`));
      expect(page.left, `${size}: слева`).toBeGreaterThanOrEqual(20);
      expect(page.right, `${size}: справа`).toBeGreaterThanOrEqual(20);
    }
  }, 120_000);

  it("обычные фамилии — прежний кегль", () => {
    for (const name of ["Семья Ким", "Семья Сейткали", "Семья Нурмухамедова"]) expect(coverFontSize(name, 34), name).toBe(34);
    expect(coverFontSize(`Семья ${LONG}`, 34)).toBeLessThan(34);
    expect(coverFontSize("Семья Щ", 34)).toBe(34);
  });
});

describe("PDF v3: цвета под печать", () => {
  it("текст на бумаге и льне — контраст ≥ 4,5, номер главы (крупный) — ≥ 3", () => {
    for (const bg of [COLOR_V3.paper, COLOR_V3.linen]) {
      for (const fg of [COLOR_V3.walnut, COLOR_V3.inkSoft, COLOR_V3.muted, COLOR_V3.sealDark]) expect(contrast(fg, bg), `${fg} на ${bg}`).toBeGreaterThanOrEqual(4.5);
      for (const fg of [COLOR_V3.seal, COLOR_V3.jade]) expect(contrast(fg, bg), `${fg} на ${bg}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("PDF v3: флаг выключен — книга байт в байт как в main", () => {
  it("демо Ким RU + KR без design и с design: undefined — эталон main", async () => {
    const builtAt = new Date("2026-11-27T00:00:00Z");
    const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
    const a = sha((await render({ ...DEMO_BOOK, voiceUrl, builtAt, langs: ["ru", "ko"] })).pdf);
    const b = sha((await render({ ...DEMO_BOOK, voiceUrl, builtAt, langs: ["ru", "ko"], design: undefined })).pdf);
    expect(a).toBe(GOLDEN_DEMO);
    expect(b).toBe(GOLDEN_DEMO);
  }, 120_000);

  it("после книги v3 в том же процессе книга без флага — та же (шрифты v3 её не задевают)", async () => {
    await render(v3RuKo("v3"));
    const builtAt = new Date("2026-11-27T00:00:00Z");
    const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
    expect(sha((await render({ ...DEMO_BOOK, voiceUrl, builtAt })).pdf)).toBe(GOLDEN_DEMO);
  }, 120_000);
});

for (const [name, make, lang] of [
  ["ru-ko", v3RuKo, "ko"],
  ["ru-kk", v3RuKk, "kk"],
] as const) {
  describe(`PDF v3: ${name}`, () => {
    it("обложка, номера глав, QR у каждой главы, шрифты, кегли, выходные данные, размер", async () => {
      const old = await render(make());
      const v3 = await render(make("v3"));
      expect(v3.missingKorean).toEqual([]);
      const pages = readPages(v3.pdf, OUT ? path.join(OUT, name) : undefined, name);
      if (OUT) {
        writeFileSync(path.join(OUT, `${name}.pdf`), v3.pdf);
        writeFileSync(path.join(OUT, `${name}-old.pdf`), old.pdf);
      }
      const ratio = v3.pdf.length / old.pdf.length;
      console.info(`[pdf-v3-size] ${name}: было ${Math.round(old.pdf.length / 1024)} КБ, ${old.pageCount} стр. → v3 ${Math.round(v3.pdf.length / 1024)} КБ, ${v3.pageCount} стр. (${ratio >= 1 ? "+" : ""}${Math.round((ratio - 1) * 100)} %)`);
      // 3. размер — не больше +30 % к нынешнему PDF той же книги
      expect(ratio).toBeLessThanOrEqual(1.3);

      // 1. обложка: «Семья Ким», «Книга семьи», строка второго языка
      expect(pages[0]!.text).toContain("СемьяКим");
      expect(pages[0]!.text).toContain("КНИГАСЕМЬИ");
      expect(pages[0]!.text).toContain(squeeze(lang === "ko" ? "우리 가족 이야기" : "Отбасы кітабы"));
      expect(pages[0]!.text).toContain("КимЧерСу");
      expect(pages[0]!.text).not.toContain("КнигасемьиКим"); // «Книга семьи Ким» уже сказано строкой «Семья Ким»

      // всё, что было в книге, осталось: оглавление, древо, главы, «Слова внукам», «Слова нашей семьи», «Наказ внукам»
      const all = pages.map((p) => p.text).join("\n");
      for (const part of ["Содержание", "НАШАСЕМЬЯ", "Словавнукам", "Слова нашей семьи", "Наказвнукам", "Корень у нас там, а жить нам здесь"]) {
        expect(all.toLowerCase(), part).toContain(squeeze(part).toLowerCase());
      }
      const model = composeBook(make("v3"));
      for (const ch of model.chapters) expect(all, ch.title).toContain(squeeze(ch.title));
      if (lang === "kk") expect(all).toContain(squeeze("Тамырымыз сонда"));
      else expect(all).toContain(squeeze("뿌리는 거기에, 삶은 여기에"));

      // QR голоса у каждой главы (главы-разделы, истории, «Слова внукам») и у «Наказа»
      const qr = pages.filter((p) => p.text.includes("Наведитекамерутелефонанакод")).length;
      expect(qr).toBe(model.units.length + model.legacy.chapters.length + (model.legacy.section ? 1 : 0) + (model.inserts.behest ? 1 : 0));

      // номер главы крупно (кегль TYPE_V3.number) — у каждой главы на странице первого и второго языка: глава-раздел «1»,
      // истории — номер своего раздела из оглавления
      const big = pages.filter((p) => p.chars.some((x) => x.size >= TYPE_V3.number - 0.5 && /\d/.test(x.c)));
      expect(big.length).toBe(model.units.length * 2);

      // шрифты: кириллица глав — Cormorant, хангыль — Noto Serif KR
      const tree = (p: PageInfo) => /ДРЕВОСЕМЬИ/.test(p.text);
      const chapterPages = pages.filter((p) => !tree(p) && p !== pages[0]);
      const cyr = chapterPages.flatMap((p) => p.chars.filter((x) => /[А-яЁёӘәІіҢңҒғҮүҰұҚқӨөҺһ]/.test(x.c)));
      expect(cyr.length).toBeGreaterThan(1000);
      expect(cyr.filter((x) => !/Cormorant/i.test(x.font)).map((x) => `${x.c}:${x.font}`)).toEqual([]);
      if (lang === "ko") {
        const hangul = chapterPages.flatMap((p) => p.chars.filter((x) => /[가-힣]/.test(x.c)));
        expect(hangul.length).toBeGreaterThan(500);
        expect(hangul.filter((x) => !/NotoSerifKR/.test(x.font)).length).toBe(0);
      }

      // 4. текст не мельче 10 pt — везде, кроме подписей в карточках древа
      const small = pages.filter((p) => !tree(p)).flatMap((p) => p.chars.filter((x) => x.c.trim() && x.size < TYPE_V3.min - 0.05).map((x) => `${x.c}@${x.size.toFixed(1)}`));
      expect(small).toEqual([]);

      // выходные данные — последняя страница: memoroots, сайт, help@memoroots.com
      const last = pages[pages.length - 1]!.text;
      expect(last).toContain(COLOPHON_V3.help);
      expect(last).toContain(COLOPHON_V3.site);
      expect(last).toContain("КимЧерСу");

      // ничего не обрезано: начало и конец текста каждой главы на месте
      for (const ch of model.chapters) {
        const t = squeeze(ch.textRu);
        expect(all, ch.title).toContain(t.slice(0, 40));
        expect(all, ch.title).toContain(t.slice(-40));
      }
      expect(v3.pageCount).toBe(pages.length);
    }, 180_000);
  });
}

describe("PDF v3: голос по ссылке книги", () => {
  it("QR ведёт на ту же ссылку, что и в прежнем PDF (voiceUrl книги)", () => {
    const m = composeBook(v3RuKo("v3"));
    expect(m.chapters[0]!.voiceUrl).toBe(V3_VOICE(m.chapters[0]!.id));
  });
});
