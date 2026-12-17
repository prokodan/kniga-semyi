// Л6a (#1382, флаг book_any_lang): «Словарь семьи из главы» у истории на языке рассказа — слова из её оригинала (русского
// текста у неё нет), имена из facts на хангыле не выпадают из-за «строчной буквы» в расшифровке.
import { describe, expect, it } from "vitest";
import { entitiesFromChapter, properName } from "./entities";

describe("Л6a: entitiesFromChapter у истории на языке рассказа", () => {
  it("kk: слова корё мар и слова пакета — из оригинала (text_ru пуст)", () => {
    const ch = { text_ru: null, facts: [{ type: "person" as const, value: "Асан", relation: "брат" }], text_lang: "kk", own: { text: "Асан екеуміз кукси жедік, апам шелпек пісірді." } };
    const out = entitiesFromChapter(ch, ["шелпек"], "Асан екеуміз кукси жедік, апам шелпек пісірді.");
    expect(out).toEqual(expect.arrayContaining([{ kind: "person", name_ru: "Асан", description: "брат" }, { kind: "word", name_ru: "шелпек", description: null }]));
    expect(out.some((e) => e.kind === "word" && e.name_ru.startsWith("кукс"))).toBe(true);
  });

  it("ko: имя и место на хангыле остаются (у хангыля нет строчных — «бытовое слово» по регистру не судим)", () => {
    const src = "영숙이랑 우슈토베에서 살았어요.";
    expect(properName("영숙", src)).toBe(true);
    const out = entitiesFromChapter({ text_ru: null, facts: [{ type: "person" as const, value: "영숙" }, { type: "place" as const, value: "우슈토베" }], text_lang: "ko", own: { text: "영숙과 우슈토베에서 살았다." } }, [], src);
    expect(out.map((e) => [e.kind, e.name_ru])).toEqual([["person", "영숙"], ["place", "우슈토베"]]);
  });

  it("история по-русски — как было (оригинал не читается)", () => {
    const ru = { text_ru: "Ели кукси с мамой.", facts: [] };
    expect(entitiesFromChapter({ ...ru, text_lang: "kk", own: { text: "шелпек" } }, ["шелпек"])).toEqual(entitiesFromChapter(ru, ["шелпек"]));
    // русская расшифровка: бытовое слово со строчной по-прежнему не место
    expect(properName("Рисе", "работал на рисе бригадиром")).toBe(false);
  });
});
