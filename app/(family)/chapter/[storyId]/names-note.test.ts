// #442: плашка «В словаре имён тоже поправили…» на странице главы — только узнаваемый текст из ответа правки.
import { describe, expect, it } from "vitest";
import { namesNoteFromQuery } from "./names-note";

describe("плашка правки имён (#442)", () => {
  const note = "В словаре имён тоже поправили: «Зейнеп кызы» → «Зейнеп Касымкызы» (ещё в 1 главе).";
  it("текст из ответа правки — показываем", () => expect(namesNoteFromQuery(note)).toBe(note));
  it("нет / чужой / слишком длинный текст — не показываем", () => {
    expect(namesNoteFromQuery(undefined)).toBeNull();
    expect(namesNoteFromQuery("Скачайте приложение")).toBeNull();
    expect(namesNoteFromQuery(`В словаре имён тоже поправили: ${"а".repeat(400)}`)).toBeNull();
    expect(namesNoteFromQuery("В словаре имён тоже поправили: ")).toBeNull();
  });
  it("несколько значений — первое", () => expect(namesNoteFromQuery([note, "x"])).toBe(note));
});
