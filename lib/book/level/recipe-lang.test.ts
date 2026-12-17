// Л3a (#1334, флаг book_any_lang): язык карточки рецепта — язык рассказа; русский в рассказе — как всегда.
import { describe, expect, it } from "vitest";
import { recipeLangOf } from "@/lib/book/level/recipe-extract";

describe("recipeLangOf / recipeSource (Л3a)", () => {
  it("без флага — всегда русский путь (поле lang не ставится)", () => {
    expect(recipeLangOf(["kk"], false)).toBeUndefined();
  });

  it("с флагом: русский в рассказе — ru; иначе первый язык с правилами (kk / ko / en / uk)", () => {
    expect(recipeLangOf(["ru", "kk"], true)).toBeUndefined();
    expect(recipeLangOf([], true)).toBeUndefined();
    expect(recipeLangOf(["kk"], true)).toBe("kk");
    expect(recipeLangOf(["en"], true)).toBe("en");
    expect(recipeLangOf(["uk"], true)).toBe("uk");
    expect(recipeLangOf(["koryo"], true)).toBeUndefined();
  });
});
