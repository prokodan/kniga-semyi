// Л6a (#1382): сказка и древо читают историю одним полем text_ru — у истории на языке рассказа это русский перевод (если
// он есть) или оригинал; история с text_ru — та же.
import { describe, expect, it } from "vitest";
import { withNativeTexts, type StoryTextRow } from "./texts";

const row = (story_id: string, lang: StoryTextRow["lang"], text: string, extra: Partial<StoryTextRow> = {}): StoryTextRow => ({ story_id, lang, title: `${lang}-t`, text, quote: null, ...extra });

describe("withNativeTexts", () => {
  it("пустой text_ru: русский перевод есть — он; нет — оригинал на языке рассказа; заголовок — оттуда же", () => {
    const rows = [row("a", "kk", "Ауылда тудым.", { is_original: true }), row("a", "ru", "Родился в ауле."), row("b", "en", "I was born in a village.", { is_original: true })];
    const out = withNativeTexts([{ id: "a", title: null, text_ru: null }, { id: "b", title: "Own", text_ru: null }], rows);
    expect(out).toEqual([{ id: "a", title: "ru-t", text_ru: "Родился в ауле." }, { id: "b", title: "Own", text_ru: "I was born in a village." }]);
  });

  it("глава древа (без поля title) — только текст; история с text_ru и без строк — как была", () => {
    const rows = [row("c", "uk", "Народилася в селі.", { is_original: true })];
    expect(withNativeTexts([{ id: "c", text_ru: null }], rows)).toEqual([{ id: "c", text_ru: "Народилася в селі." }]);
    const ru = { id: "d", title: "Т", text_ru: "Текст." };
    expect(withNativeTexts([ru], rows)[0]).toBe(ru);
    expect(withNativeTexts([{ id: "e", text_ru: null }], [])).toEqual([{ id: "e", text_ru: null }]);
  });
});
