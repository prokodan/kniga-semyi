// ТР1: турецкий в реестре, но без флагов его не видно: интерфейс — lang_tr, язык книги — lang_tr (+ book_any_lang).
import { describe, expect, it } from "vitest";
import { addableLangs } from "@/lib/payments/langs";
import { bookChoices, bookChoicesV3, parseAnyBook, startDefaultsFor } from "@/lib/interview/start-choices";
import { bookLangAllowed, effectiveBookLangs } from "@/lib/pipeline/langs";
import { allowedLocales, localeFlag, LOCALES, pickLocale } from "./locales";

const off = () => false;
const trOnly = (f: string) => f === "lang_tr";

describe("ТР1: турецкий за флагами", () => {
  it("интерфейс: без lang_tr tr нет в переключателе, cookie и Accept-Language его не выбирают", () => {
    expect(localeFlag("tr")).toBe("lang_tr");
    expect(localeFlag("en")).toBeNull(); // остальные языки — за i18n_v1, как раньше
    expect(allowedLocales(off)).toEqual(LOCALES.filter((l) => l !== "tr"));
    expect(allowedLocales(trOnly)).toEqual([...LOCALES]);
    expect(pickLocale("tr", "tr-TR,tr;q=0.9", allowedLocales(off))).toBe("ru");
    expect(pickLocale("tr", null, allowedLocales(trOnly))).toBe("tr");
    expect(pickLocale(null, "tr-TR,en;q=0.8", allowedLocales(off))).toBe("en");
  });

  it("язык книги: без lang_tr турецкого нет ни на /start, ни в «Добавить язык»", () => {
    expect(bookChoices(true, true).some((c) => c.id.split(",").includes("tr"))).toBe(false);
    expect(bookChoicesV3(true, true).some((c) => c.id.split(",").includes("tr"))).toBe(false);
    expect(bookChoices(true, true, true).some((c) => c.id === "tr")).toBe(true);
    expect(() => parseAnyBook("tr,ru", true)).toThrow(/«tr»/);
    expect(parseAnyBook("tr,ru", true, true)).toEqual(["tr", "ru"]);
    expect(addableLangs(["ru", "kk"], { kk: true, any: true })).not.toContain("tr");
    expect(addableLangs(["ru", "kk"], { kk: true, any: true, tr: true })).toContain("tr");
    // lang_tr без book_any_lang — тоже нет: язык книги tr идёт по тому же порту «любой язык»
    expect(bookLangAllowed("tr", { kk: true, tr: true })).toBe(false);
    // умолчания /start без lang_tr — прежние (tr не появляется)
    expect(startDefaultsFor({ packs: [], locale: "tr", country: "TR" }, { kkOn: true, spokenKkOn: true, anyOn: true }).book).not.toContain("tr");
  });

  it("книга, где tr уже есть (выключили флаг), — языки как есть: страница, PDF и конвейер видят tr", () => {
    expect(effectiveBookLangs({ book_langs: ["tr", "ru"] }, { kk: true, any: true })).toEqual(["tr", "ru"]);
  });
});
