// В2a (#1487): глава «Внуки спрашивают» — пары «вопрос (цитата, имя, возраст) → ответ словами рассказчика», QR на ответ голосом.
import { describe, expect, it } from "vitest";
import { KIN_LEAD, KIN_TITLE, ageRu, kinAsker, kinPages, type KinForBook } from "./kin";

const q = (id: string, o: Partial<KinForBook> = {}): KinForBook => ({
  id,
  text: `Вопрос ${id}?`,
  by: "Аня",
  age: 9,
  status: "active",
  answerStoryId: `s-${id}`,
  createdAt: `2026-12-1${id}T10:00:00Z`,
  ...o,
});
const story = (id: string, o: Record<string, unknown> = {}) => ({ id: `s-${id}`, storyteller_id: "st-1", status: "ready", transcript: `  Ответ ${id} как есть.  `, audio_url: "a.webm", ...o });
const url = (id: string) => `https://x/listen/${id}`;

describe("глава «Внуки спрашивают»", () => {
  it("по порядку вопросов; ответ — расшифровка без правок; QR только у голоса", () => {
    const pages = kinPages([q("2"), q("1")], [story("1"), story("2", { audio_url: null })], "st-1", url);
    expect(pages).toEqual([
      { id: "1", question: "Вопрос 1?", by: "Аня", age: 9, answer: "Ответ 1 как есть.", voiceUrl: "https://x/listen/s-1" },
      { id: "2", question: "Вопрос 2?", by: "Аня", age: 9, answer: "Ответ 2 как есть." },
    ]);
  });

  it("убранный, без ответа, ответ другого рассказчика, пропущенный или пустой — не входят", () => {
    const qs = [q("1", { status: "removed" }), q("2", { answerStoryId: null }), q("3"), q("4"), q("5")];
    const st = [story("1"), story("3", { storyteller_id: "st-2" }), story("4", { status: "skipped" }), story("5", { transcript: "  " })];
    expect(kinPages(qs, st, "st-1", url)).toEqual([]);
  });

  it("подпись: имя и возраст по языку книги", () => {
    expect(kinAsker("Аня", 9)).toBe("Аня, 9 лет");
    expect(kinAsker("Тимур", 21)).toBe("Тимур, 21 год");
    expect(kinAsker("Лёша", 3)).toBe("Лёша, 3 года");
    expect(kinAsker("Аня", null)).toBe("Аня");
    expect(kinAsker("Ана", 9, "ko")).toBe("Ана (9세)");
    expect(kinAsker("Elif", 9, "tr")).toBe("Elif, 9 yaşında"); // ТР3
    expect(kinAsker("Elif", null, "tr")).toBe("Elif");
    expect(ageRu(11)).toBe("11 лет");
    expect(ageRu(112)).toBe("112 лет");
  });

  it("заголовок на всех языках книги", () => {
    for (const lang of ["ru", "ko", "kk", "en", "uk", "tr"] as const) {
      expect(KIN_TITLE[lang]).toBeTruthy();
      expect(KIN_LEAD[lang]).toBeTruthy();
    }
  });
});
