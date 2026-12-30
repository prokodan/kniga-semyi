import { describe, expect, it } from "vitest";
import { canAddPhoto, captionIn, cleanCaption, fitCaption, lowForPrint, photosBySlot, photoView } from "./rules";
import { CAPTION_MAX, type BookPhoto } from "./types";

const photo = (o: Partial<BookPhoto>): BookPhoto => ({
  id: "a", family_id: "f", slot: "roots", in_print: true, story_id: null, session_id: null, storyteller_id: null, screen_path: "s", print_path: "p", width: 1600, height: 1200,
  bytes: 1, sha256: "0", caption: null, caption_lang: null, captions: {}, created_at: "2026-12-31T00:00:00.000Z", updated_at: "2026-12-31T00:00:00.000Z", removed_at: null, ...o,
});

describe("фото у глав: правила", () => {
  it("описание: пусто — нет описания, переносы — пробел, длиннее 200 — отказ", () => {
    expect(cleanCaption("  Мама\n и  папа ")).toEqual({ ok: true, text: "Мама и папа" });
    expect(cleanCaption("   ")).toEqual({ ok: true, text: null });
    expect(cleanCaption(null)).toEqual({ ok: true, text: null });
    expect(cleanCaption("а".repeat(CAPTION_MAX))).toMatchObject({ ok: true });
    expect(cleanCaption("а".repeat(CAPTION_MAX + 1))).toEqual({ ok: false });
    expect(cleanCaption(7)).toEqual({ ok: false });
  });
  it("надиктованное режется по слову и ничего не добавляет", () => {
    const long = Array.from({ length: 60 }, (_, i) => `слово${i}`).join(" ");
    const cut = fitCaption(long);
    expect(cut.length).toBeLessThanOrEqual(CAPTION_MAX);
    expect(long.startsWith(`${cut} `)).toBe(true);
    expect(fitCaption(" Мы  на море ")).toBe("Мы на море");
    expect(fitCaption("я".repeat(300))).toHaveLength(CAPTION_MAX);
  });
  it("язык книги: перевод, а без него — как написала семья", () => {
    const p = photo({ caption: "Семья", caption_lang: "ru", captions: { ko: "가족" } });
    expect([captionIn(p, "ru"), captionIn(p, "ko"), captionIn(p, "kk")]).toEqual(["Семья", "가족", "Семья"]);
    expect(captionIn(photo({}), "ru")).toBeNull();
  });
  it("мало точек — предупреждаем; в ответ браузеру не попадают пути и отпечаток", () => {
    expect([lowForPrint({ width: 1200, height: 800 }), lowForPrint({ width: 1100, height: 1199 })]).toEqual([false, true]);
    expect(Object.keys(photoView(photo({}))).sort()).toEqual(["caption", "captionLang", "captions", "height", "id", "inPrint", "low", "slot", "story", "width"]);
  });
  it("второе фото главы — одно; снимок с рассказом места не занимает", () => {
    const [own, story] = [{ story: false }, { story: true }];
    expect([canAddPhoto([]), canAddPhoto([own]), canAddPhoto([own, story, story]), canAddPhoto([own, own])]).toEqual([true, true, true, false]);
  });
  it("книгу дополнили: фото объединённой главы — в первой из глав; на одно место печатается добавленное раньше", () => {
    const a = photo({ id: "a", slot: "childhood_youth" });
    const b = photo({ id: "b", slot: "childhood", created_at: "2026-12-31T01:00:00.000Z" });
    const at = photosBySlot([b, a], "standard").get("childhood")!;
    expect([at.print?.id, at.others.map((x) => x.id)]).toEqual(["a", ["b"]]);
    expect(photosBySlot([photo({ slot: "family_voices" })], "standard").get("family_voices")).toBeUndefined();
    expect([...photosBySlot([photo({ slot: null }), photo({ removed_at: "2026-12-31T00:00:00.000Z" })], "full").values()].every((x) => !x.print && !x.others.length)).toBe(true);
    expect(photosBySlot([], "full").size).toBe(10);
  });
});
