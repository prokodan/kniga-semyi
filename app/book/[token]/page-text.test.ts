// Л9d (A-11, #1177): тексты страницы сборки PDF по ключам словаря — на ru те же строки, что давали функции lib/*.
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { addedNote, bookCountText } from "@/lib/book/added";
import { conflictText, type FactConflict } from "@/lib/book/level/conflicts";
import { bookLangsPhrase, LANG_UI } from "@/lib/pipeline/langs";
import { NAMES_CHANGED_NOTE } from "@/lib/spelling";
import { makeT, makeTp } from "@/lib/i18n/translate";
import { addedLine, bookCountLine, conflictLine, langsLine, secondLangName } from "./page-text";

const t = makeT("ru");
const tp = makeTp("ru");

describe("страница PDF, ru: строки ключей совпадают со строками lib", () => {
  it("счёт глав и рассказов (1…25, с рассказами и без)", () => {
    for (let n = 0; n <= 25; n++) for (const s of [0, 1, 2, 5, 11, 21]) expect(bookCountLine(t, tp, n, s), `${n}/${s}`).toBe(bookCountText(n, s));
  });
  it("«Добавлено … после сборки»", () => {
    for (let n = 0; n <= 25; n++) for (const s of [null, 0, 1, 3, 5, 22]) expect(addedLine(t, tp, n, s), `${n}/${s}`).toBe(addedNote(n, s));
  });
  it("«на русском и …» и название языка", () => {
    for (const langs of [["ru"], ["ru", "ko"], ["ru", "kk"], ["ru", "en"], ["ru", "uk"], ["ru", "ko", "kk"]] as const) {
      expect(langsLine(t, langs)).toBe(bookLangsPhrase(langs));
      const second = langs[1];
      expect(secondLangName(t, langs)).toBe(second ? LANG_UI[second as "ko" | "kk" | "en" | "uk"].name : null);
    }
  });
  it("противоречие между главами", () => {
    const base = { subject: "Бабушка", a: { chapter: "Корни", value: "1930" }, b: { chapter: "Война", value: "1932" } };
    for (const kind of ["year", "place"] as const) {
      const c = { ...base, kind } as unknown as FactConflict;
      expect(conflictLine(t, c)).toBe(conflictText(c));
    }
  });
  it("правки имён — как в lib/spelling", () => expect(t("pdf.namesChanged")).toBe(NAMES_CHANGED_NOTE));
});

describe("страница PDF на других языках", () => {
  it("en: «1 chapter (2 stories)», «in Russian and Korean»", () => {
    const en = makeT("en");
    const enp = makeTp("en");
    expect(bookCountLine(en, enp, 1, 2)).toBe("1 chapter (2 stories)");
    expect(addedLine(en, enp, 3, null)).toBe("3 chapters added after the build — rebuild the book");
    expect(langsLine(en, ["ru", "ko"])).toBe("in Russian and Korean");
  });
});
