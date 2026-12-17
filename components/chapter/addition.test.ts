// Л5b (#1375, флаг book_any_lang): плашка «Есть новое дополнение» у истории на языке рассказа (text_ru пуст, есть оригинал).
import { describe, expect, it } from "vitest";
import { additionView } from "./addition";

const base = { status: "ready" as const, parent_story_id: null, addition_pending: true, followups: [{ question: "Как звали?", answer: "Асан" }] } as unknown as Parameters<typeof additionView>[0];

describe("плашка дополнения", () => {
  it("русская глава — как было", () => {
    expect(additionView({ ...base, text_ru: "Текст" }, { edited: false })?.answer).toBe("Асан");
    expect(additionView({ ...base, text_ru: null }, { edited: false })).toBeNull();
  });

  it("история на языке рассказа: текст есть в оригинале — плашка есть", () => {
    expect(additionView({ ...base, text_ru: null }, { edited: true, hasText: true })).toEqual({ answer: "Асан", question: "Как звали?", edited: true });
    expect(additionView({ ...base, text_ru: null }, { edited: false, hasText: false })).toBeNull();
  });
});
