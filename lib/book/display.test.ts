// Л2c (#1336, флаг book_any_lang): модель показа книги на любом языке — основной, второй, страница / разворот, названия глав.
import { describe, expect, it } from "vitest";
import { BLOCKS } from "@/content/questions/blocks";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import { anyView, blockTitle, bookDisplay, chapterLabel, legacyShape, pdfFontKind, sectionTitles, spreadLangs, spreadTitle } from "./display";
import { tapBookLang } from "@/components/lang/BookLangsSheet";

describe("Л2c: модель показа", () => {
  it("основной — book_langs[0]; один язык — страница, два — разворот «основной | второй»", () => {
    expect(bookDisplay(["kk"], true)).toEqual({ any: true, langs: ["kk"], main: "kk", second: null, mode: "mono" });
    expect(bookDisplay(["kk", "en"], true)).toMatchObject({ main: "kk", second: "en", mode: "spread" });
    expect(bookDisplay(["uk", "ru"], true)).toMatchObject({ main: "uk", second: "ru", mode: "spread" });
    // докупленный третий язык — не в развороте
    expect(spreadLangs(bookDisplay(["kk", "en", "ko"], true))).toEqual(["kk", "en"]);
  });

  it("прежние пары (ru,ko / ru,kk / ru) — прежний показ даже с флагом; новая модель — только для новых пар", () => {
    for (const langs of [["ru"], ["ru", "ko"], ["ru", "kk"], ["ru", "kk", "ko"]] as const) {
      expect(legacyShape(langs)).toBe(true);
      expect(anyView(bookDisplay(langs, true))).toBe(false);
    }
    for (const langs of [["kk"], ["en"], ["kk", "en"], ["ru", "ko"].reverse(), ["uk", "ru"], ["ru", "en"]] as const) {
      expect(anyView(bookDisplay(langs as never, true))).toBe(true);
      expect(anyView(bookDisplay(langs as never, false))).toBe(false);
    }
  });

  it("названия восьми глав — на всех пяти языках книги, непустые и разные внутри языка", () => {
    for (const l of ALL_BOOK_LANGS) {
      const titles = BLOCKS.map((b) => blockTitle(b.id, l));
      expect(titles.every((t) => t.trim().length > 0)).toBe(true);
      expect(new Set(titles).size).toBe(BLOCKS.length);
    }
    // ru / ko — прежние строки (байт в байт)
    expect(BLOCKS.map((b) => b.ru)).toEqual(["Корни", "Детство", "Юность и учёба", "Работа и дело", "Любовь и семья", "Трудные времена", "Традиции и кухня", "Слова внукам"]);
    expect(blockTitle("roots", "ko")).toBe("뿌리");
    expect(blockTitle(null, "kk")).toBe("Басқа әңгімелер");
  });

  it("разворот и превью листа: «Тамырлар | Корни»; заголовки — на обоих языках, у страницы — на одном", () => {
    expect(spreadTitle("roots", ["kk", "ru"])).toBe("Тамырлар | Корни");
    expect(spreadTitle("roots", ["kk"])).toBe("Тамырлар");
    expect(sectionTitles("hardship", bookDisplay(["en"], true))).toEqual({ main: "Hard Times", second: null });
    expect(sectionTitles("hardship", bookDisplay(["uk", "ru"], true))).toEqual({ main: "Важкі часи", second: "Трудные времена" });
  });

  it("«Глава N» на языке книги и шрифт PDF по письменности (слой pdfFonts)", () => {
    expect(["ru", "kk", "ko", "en", "uk"].map((l) => chapterLabel(2, l as never))).toEqual(["Глава 2", "2-тарау", "2장", "Chapter 2", "Розділ 2"]);
    expect(pdfFontKind("ko")).toBe("kr");
    expect(["ru", "kk", "en", "uk"].map((l) => pdfFontKind(l as never))).toEqual(["serif", "serif", "serif", "serif"]);
  });
});

describe("Л2c: лист «Книга для внуков» — касания", () => {
  it("первое — основной (1), второе — второй (2), повторное — снять; основной снят — второй становится основным", () => {
    let p = tapBookLang([], "kk");
    expect(p).toEqual(["kk"]);
    p = tapBookLang(p, "ru");
    expect(p).toEqual(["kk", "ru"]);
    expect(tapBookLang(p, "ru")).toEqual(["kk"]);
    expect(tapBookLang(p, "kk")).toEqual(["ru"]);
    // при двух выбранных третий заменяет второй
    expect(tapBookLang(p, "en")).toEqual(["kk", "en"]);
    expect(tapBookLang(["kk"], "kk")).toEqual([]);
  });
});
