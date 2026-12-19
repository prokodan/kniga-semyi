import { describe, expect, it } from "vitest";
import { fillTr, renameTr, splitTrSuffix, trCase, trSuffix } from "./tr-suffix";

describe("ТР2: турецкие суффиксы после имени (гармония гласных, озвончение, апостроф)", () => {
  it("родительный, дательный, местный — по образцу задачи", () => {
    expect(trCase("Ahmet", "gen")).toBe("Ahmet'in");
    expect(trCase("Ayşe", "dat")).toBe("Ayşe'ye");
    expect(trCase("Mehmet", "dat")).toBe("Mehmet'e");
    expect(trCase("Kızılorda", "loc")).toBe("Kızılorda'da");
    expect(trCase("Ayşe", "gen")).toBe("Ayşe'nin");
    expect(trCase("Fatma", "gen")).toBe("Fatma'nın");
    expect(trCase("Oğuz", "gen")).toBe("Oğuz'un");
    expect(trCase("Gül", "gen")).toBe("Gül'ün");
  });
  it("озвончение d / t после глухих, буфер y / n после гласной", () => {
    expect(trCase("Taşkent", "loc")).toBe("Taşkent'te");
    expect(trCase("Almatı", "abl")).toBe("Almatı'dan");
    expect(trCase("Erzurum", "abl")).toBe("Erzurum'dan");
    expect(trCase("Ali", "acc")).toBe("Ali'yi");
    expect(trCase("Ali", "ins")).toBe("Ali'yle");
    expect(trCase("Murat", "ins")).toBe("Murat'la");
    expect(trCase("Bursa", "rel")).toBe("Bursa'daki");
  });
  it("İ / ı: İstanbul, ISPARTA, Iğdır", () => {
    expect(trCase("İstanbul", "loc")).toBe("İstanbul'da");
    expect(trCase("ISPARTA", "loc")).toBe("ISPARTA'da");
    expect(trCase("Iğdır", "gen")).toBe("Iğdır'ın");
  });
  it("годы — по турецкому чтению числа", () => {
    expect(trCase("1941", "loc")).toBe("1941'de"); // bir
    expect(trCase("1960", "loc")).toBe("1960'ta"); // altmış
    expect(trCase("1945", "loc")).toBe("1945'te"); // beş
    expect(trCase("1950", "loc")).toBe("1950'de"); // elli
    expect(trCase("1970", "abl")).toBe("1970'ten"); // yetmiş
    expect(trCase("2000", "loc")).toBe("2000'de"); // bin
    expect(trCase("1900", "loc")).toBe("1900'de"); // yüz
    expect(trCase("1993", "loc")).toBe("1993'te"); // üç
    expect(trCase("1946", "loc")).toBe("1946'da"); // altı
  });
  it("имя кириллицей (русская семья) — по ближайшему звуку", () => {
    expect(trCase("Тен", "gen")).toBe("Тен'in");
    expect(trCase("Ольга", "dat")).toBe("Ольга'ya");
  });
  it("Х2 (#1573): аббревиатура без гласных — по названию последней буквы (THY → «te-he-ye»)", () => {
    expect(trSuffix("THY", "loc")).toBe("de");
    expect(trCase("THY", "loc")).toBe("THY'de");
  });
  it("без гласных и не аббревиатура — суффикс не трогаем", () => {
    expect(trSuffix("brr", "loc")).toBeNull();
    expect(trCase("brr", "loc")).toBe("brr");
  });
  it("fillTr: суффикс шаблона подстраивается под слово", () => {
    expect(fillTr("{name}'in annesi", { name: "Ayşe" })).toBe("Ayşe'nin annesi");
    expect(fillTr("{home}'da mı doğdunuz?", { home: "Taşkent" })).toBe("Taşkent'te mi doğdunuz?");
    expect(fillTr("{home}’de", { home: "Bursa" })).toBe("Bursa’da");
    expect(fillTr("{name} Hanım", { name: "Ayşe" })).toBe("Ayşe Hanım");
    expect(fillTr("{x}'e", {})).toBe("{x}'e");
  });
  it("разбор и переименование во всех формах", () => {
    expect(splitTrSuffix("Ahmet'in")).toEqual({ base: "Ahmet", suffix: "in", kase: "gen" });
    expect(splitTrSuffix("Erkin")).toEqual({ base: "Erkin", suffix: "", kase: null });
    expect(renameTr("Ahmet'in evi. Ahmet'e yazdım. Ahmet geldi. Ahmetcan", "Ahmet", "Ayşe")).toBe("Ayşe'nin evi. Ayşe'ye yazdım. Ayşe geldi. Ahmetcan");
  });
});
