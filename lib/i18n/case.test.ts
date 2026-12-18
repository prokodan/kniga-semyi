// ТР1: турецкий регистр и алфавит — İ i / I ı.
import { describe, expect, it } from "vitest";
import { byAlphabet } from "@/lib/book/level/alphabet";
import { capitalIn, caseLocale, compareIn, lowerIn, sameIn, upperIn } from "./case";

describe("регистр и алфавит с локалью языка (ТР1)", () => {
  it("tr: İstanbul / ISPARTA / ılık — точка над i не теряется и не появляется", () => {
    expect(lowerIn("İstanbul", "tr")).toBe("istanbul");
    expect(lowerIn("ISPARTA", "tr")).toBe("ısparta");
    expect(upperIn("ılık", "tr")).toBe("ILIK");
    expect(upperIn("istanbul", "tr")).toBe("İSTANBUL");
    expect(capitalIn("ilk", "tr")).toBe("İlk");
    expect(capitalIn("ılık", "tr")).toBe("Ilık");
    // без локали — ровно та ошибка, от которой защищаемся
    expect("İstanbul".toLowerCase()).not.toBe("istanbul");
    expect(sameIn("İstanbul", "istanbul", "tr")).toBe(true);
    expect(sameIn("ISPARTA", "isparta", "tr")).toBe(false);
  });

  it("tr: алфавит — c < ç, ı < i, i < z", () => {
    const words = ["zeytin", "İstanbul", "Çay", "ılık", "cam", "ISPARTA", "inek"];
    expect([...words].sort(compareIn("tr"))).toEqual(["cam", "Çay", "ılık", "ISPARTA", "inek", "İstanbul", "zeytin"]);
    expect([...words].sort(byAlphabet("tr"))).toEqual([...words].sort(compareIn("tr")));
  });

  it("остальные языки — как раньше: неизвестный язык и пусто — русская локаль", () => {
    expect(caseLocale(undefined)).toBe("ru");
    expect(caseLocale("xx")).toBe("ru");
    expect(lowerIn("ИВАН", "ru")).toBe("иван");
    expect(upperIn("istanbul", "en")).toBe("ISTANBUL");
    expect(["Я", "а", "Ё"].sort(compareIn("ru"))).toEqual(["а", "Ё", "Я"]);
  });
});
