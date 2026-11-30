// #414 п. 3: «Добавлено N глав после сборки — пересоберите книгу».
import { describe, expect, it } from "vitest";
import { addedNote, countAddedSince } from "./added";

describe("главы после сборки книги", () => {
  const ch = (created_at: string) => ({ created_at });
  it("считаем главы, записанные позже сборки; без даты сборки — 0", () => {
    const list = [ch("2026-11-29T12:00:00Z"), ch("2026-11-29T14:00:00Z"), ch("2026-11-30T09:00:00+00:00")];
    expect(countAddedSince(list, "2026-11-29T13:00:00Z")).toBe(2);
    expect(countAddedSince(list, null)).toBe(0);
    expect(countAddedSince(list, "2026-12-01T00:00:00Z")).toBe(0);
  });
  it("подпись: число и падеж; 0 — без пометки", () => {
    expect(addedNote(0)).toBeNull();
    expect(addedNote(1)).toBe("Добавлена 1 глава после сборки — пересоберите книгу");
    expect(addedNote(3)).toBe("Добавлено 3 главы после сборки — пересоберите книгу");
    expect(addedNote(5)).toBe("Добавлено 5 глав после сборки — пересоберите книгу");
    expect(addedNote(21)).toBe("Добавлена 21 глава после сборки — пересоберите книгу");
  });
});
