import { describe, expect, it } from "vitest";
import { CENTER_REGION, DEFAULT_REGION, REGION_OPTIONS, REGION_OTHER, isFamilyRegion, parseRegion, regionFromCountry } from "./family-region";

describe("регион семьи (чат 2C-1)", () => {
  it("список: KZ, RU, KG, UZ, KR и «другая страна» (ZZ)", () => {
    expect(REGION_OPTIONS.map((o) => o.id)).toEqual(["KZ", "RU", "KG", "UZ", "KR", REGION_OTHER]);
    expect(REGION_OTHER).toBe("ZZ");
  });

  it("предзаполнение по заголовку x-vercel-ip-country: страна из списка — она; чужая — «другая»; нет заголовка — KZ", () => {
    expect(regionFromCountry("RU")).toBe("RU");
    expect(regionFromCountry(" kr ")).toBe("KR");
    expect(regionFromCountry("DE")).toBe(REGION_OTHER);
    expect(regionFromCountry(undefined)).toBe(DEFAULT_REGION);
    expect(regionFromCountry(null)).toBe("KZ");
    expect(regionFromCountry("")).toBe("KZ");
    expect(regionFromCountry("мусор")).toBe("KZ");
  });

  it("регион центра — константа KZ", () => {
    expect(CENTER_REGION).toBe("KZ");
    expect(isFamilyRegion(CENTER_REGION)).toBe(true);
  });

  it("разбор поля формы: пусто — null (старые клиенты), из списка — код, чужое — invalid", () => {
    expect(parseRegion(undefined)).toBeNull();
    expect(parseRegion("  ")).toBeNull();
    expect(parseRegion("kg")).toBe("KG");
    expect(parseRegion("ZZ")).toBe("ZZ");
    expect(parseRegion("DE")).toBe("invalid");
    expect(parseRegion("Казахстан")).toBe("invalid");
  });
});
