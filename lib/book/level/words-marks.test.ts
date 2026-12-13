// Д3b (флаг design_v3): слова семьи в тексте главы v3 — подчёркиваем первое вхождение, текст не меняется.
import { describe, expect, it } from "vitest";
import { markFamilyWords, type WordSegment } from "./words";

const join = (segs: WordSegment[]) => segs.map((s) => s.text).join("");
const marked = (segs: WordSegment[]) => segs.filter((s) => s.word !== undefined).map((s) => [s.text, s.word]);

describe("markFamilyWords", () => {
  it("находит слово в падеже и с казахским окончанием, текст не меняется", () => {
    const text = "Апа вставала раньше всех, а Көке работал чабаном.";
    const segs = markFamilyWords(text, ["апа", "көке"], new Set());
    expect(join(segs)).toBe(text);
    expect(marked(segs)).toEqual([
      ["Апа", 0],
      ["Көке", 1],
    ]);
    const kk = markFamilyWords("Апам бәрінен бұрын тұратын.", ["апа"], new Set());
    expect(marked(kk)).toEqual([["Апам", 0]]);
  });

  it("каждое слово — один раз на главу: seen общий для абзацев", () => {
    const seen = new Set<number>();
    expect(marked(markFamilyWords("Апа пекла хлеб.", ["апа"], seen))).toEqual([["Апа", 0]]);
    expect(marked(markFamilyWords("Потом апа пела.", ["апа"], seen))).toEqual([]);
    expect(seen.has(0)).toBe(true);
  });

  it("многословное слово — одним куском, его часть отдельно не отмечается", () => {
    const segs = markFamilyWords("К нашей нағашы ата ездили летом.", ["ата", "нағашы ата"], new Set());
    expect(marked(segs)).toEqual([["нағашы ата", 1]]);
  });

  it("не путает похожие слова и топонимы через дефис", () => {
    expect(marked(markFamilyWords("Пошли в атаку под Алма-Атой.", ["ата"], new Set()))).toEqual([]);
  });

  it("«ё» как «е»; пустой текст и пустой список — без изменений", () => {
    expect(marked(markFamilyWords("Говорили на корё мар.", ["корё мар"], new Set()))).toEqual([["корё мар", 0]]);
    expect(markFamilyWords("", ["апа"], new Set())).toEqual([{ text: "" }]);
    expect(markFamilyWords("Апа", [], new Set())).toEqual([{ text: "Апа" }]);
  });
});
