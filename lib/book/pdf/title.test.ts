import { describe, expect, it } from "vitest";
import { nameIn, titleIn } from "./title";

const names = [{ name_ru: "Ким", name_ko: "김", name_kk: "Ким" }, { name_ru: "Сейткали", name_ko: null, name_kk: "Сейітқали" }];

describe("Л4b #1348: название книги на основном языке", () => {
  it("шаблон «Книга семьи: …» — на языке книги, имя — по словарю семьи", () => {
    expect(titleIn("Книга семьи: Ким", "ru", names)).toBe("Книга семьи: Ким");
    expect(titleIn("Книга семьи: Ким", "ko", names)).toBe("가족의 책: 김");
    expect(titleIn("Книга семьи: Сейткали", "kk", names)).toBe("Отбасы кітабы: Сейітқали");
    expect(titleIn("Книга семьи: Ким", "en", names)).toBe("Family Book: Ким");
    expect(titleIn("Книга семьи: Ким", "uk", names)).toBe("Книга родини: Ким");
  });
  it("своё название семьи не переводим; нет написания — как есть", () => {
    expect(titleIn("Наша книга", "en", names)).toBe("Наша книга");
    expect(nameIn("Петров", "ko", names)).toBe("Петров");
    expect(nameIn("сейткали", "kk", names)).toBe("Сейітқали");
  });
});
