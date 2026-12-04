// #414 п. 3: «Добавлено N глав после сборки — пересоберите книгу».
import { describe, expect, it } from "vitest";
import { addedNote, bookCountText, countAddedSections, countAddedSince, countSections, piecesOnlySections } from "./added";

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

  // #623 (флаг book_assembler): одна цифра глав — главы-разделы, рассказы рядом, как «Готово для книги» на экране книги
  const st = (id: string, block: string | null, created_at: string) => ({ id, block, created_at });
  it("#623: главы-разделы — раздел с любым числом рассказов одна глава, рассказ без раздела — сам себе глава", () => {
    expect(countSections([])).toBe(0);
    expect(countSections([st("a", "roots", ""), st("b", "roots", ""), st("c", "roots", ""), st("d", "childhood", "")])).toBe(2);
    expect(countSections([st("a", "roots", ""), st("b", null, ""), st("c", null, "")])).toBe(3);
  });
  it("#623: после сборки — в скольких главах-разделах появились рассказы; без даты сборки — 0", () => {
    const built = "2026-12-01T12:00:00Z";
    // пример из #558: «Корни» собраны главой, после сборки книги записали ещё два рассказа в «Корни» и один в «Детство»
    const list = [st("a", "roots", "2026-12-01T10:00:00Z"), st("b", "roots", "2026-12-01T13:00:00Z"), st("c", "roots", "2026-12-01T14:00:00Z"), st("d", "childhood", "2026-12-02T09:00:00Z")];
    expect(countAddedSections(list, built)).toBe(2);
    expect(countAddedSince(list, built)).toBe(3);
    expect(countAddedSections(list, null)).toBe(0);
    expect(countAddedSections(list, "2026-12-03T00:00:00Z")).toBe(0);
  });
  it("#623: подпись с рассказами — «N глав (M рассказов)», как на экране книги; без второго числа — как раньше", () => {
    expect(bookCountText(2, 4)).toBe("2 главы (4 рассказа)");
    expect(bookCountText(1, 1)).toBe("1 глава (1 рассказ)");
    expect(bookCountText(5, 11)).toBe("5 глав (11 рассказов)");
    expect(bookCountText(3, 0)).toBe("3 главы");
    expect(addedNote(2, 3)).toBe("Добавлено 2 главы (3 рассказа) после сборки — пересоберите книгу");
    expect(addedNote(1, 2)).toBe("Добавлена 1 глава (2 рассказа) после сборки — пересоберите книгу");
    expect(addedNote(0, 0)).toBeNull();
    expect(addedNote(3, null)).toBe("Добавлено 3 главы после сборки — пересоберите книгу");
  });
  // #673: экран книги пишет «Готово для книги» теми же словами — bookCountText(sections ?? ready, sections !== null ? ready : 0)
  it("#673: «Готово для книги» на /book — без флага «N глав», с флагом «N глав (M рассказов)»; пометка «после сборки» с рассказами", () => {
    const ready = (sections: number | null, stories: number) => bookCountText(sections ?? stories, sections !== null ? stories : 0);
    expect(ready(null, 0)).toBe("0 глав");
    expect(ready(null, 7)).toBe("7 глав");
    expect(ready(0, 0)).toBe("0 глав");
    expect(ready(2, 5)).toBe("2 главы (5 рассказов)");
    // BookView: без флага added_stories_since_build = null, с флагом — число рассказов
    expect(addedNote(2, null)).toBe("Добавлено 2 главы после сборки — пересоберите книгу");
    expect(addedNote(1, 2)).toBe("Добавлена 1 глава (2 рассказа) после сборки — пересоберите книгу");
  });
});

describe("#784: глава из одних перенесённых кусков — тоже глава экрана книги (как в PDF)", () => {
  it("раздел с показанной главой без своих рассказов добавляется к числу глав; с рассказами — не дублируется", () => {
    const stories = [
      { id: "s1", block: "roots", created_at: "2026-12-01T10:00:00Z" },
      { id: "s2", block: "youth", created_at: "2026-12-01T11:00:00Z" },
    ];
    const shown = [
      { block: "roots", created_at: "2026-12-02T10:00:00Z" },
      { block: "traditions", created_at: "2026-12-03T10:00:00Z" },
    ];
    const extra = piecesOnlySections(shown, stories);
    expect(extra.map((c) => c.block)).toEqual(["traditions"]);
    expect(countSections(stories) + extra.length).toBe(3);
    // после сборки 02.12 — глава из кусков появилась позже: «добавлено» её тоже считает
    expect(countAddedSections(stories, "2026-12-02T12:00:00Z") + countAddedSince(extra, "2026-12-02T12:00:00Z")).toBe(1);
    expect(piecesOnlySections(shown, [...stories, { block: "traditions" }])).toEqual([]);
  });
});

