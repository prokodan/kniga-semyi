// [Л9a] #1387 (хвост Л6a, A-16): древо читает главы на языке рассказа — обращения к родителям на uk / en / ko ставят узлы
// «мама» / «папа» без имени, как «апа» / «мама» в русской главе (#416). Русская глава — как раньше.
import { describe, expect, it } from "vitest";
import { applyPlan, planTree, type TreeSource } from "./build";
import { parseKin } from "./kinship";
import { layoutTree } from "./layout";

const ST = "st-1";

function source(text: string): TreeSource {
  return {
    familyId: "fam-1",
    storytellers: [{ id: ST, name: "Рассказчик", name_ko: null, birth_year: 1941, death_year: null, photo_url: null, created_at: "2026-12-18T09:00:00Z", entity_id: null }],
    entities: [],
    chapters: [{ id: "c-1", storyteller_id: ST, question_id: "roots-01", text_ru: text, facts: [] }],
    relations: [],
  };
}

function parents(text: string): string[] {
  let n = 0;
  const src = source(text);
  const plan = planTree(src, () => `n${++n}`);
  const model = layoutTree(applyPlan(src, plan), plan.claims, ST);
  return model.nodes.filter((x) => x.kinOnly && (x.label?.ru === "мама" || x.label?.ru === "папа")).map((x) => x.label!.ru).sort();
}

describe("#1387 древо: обращения к родителям в главе на языке рассказа", () => {
  const CASES: [string, string, string[]][] = [
    ["ru", "Мама учила детей в школе, а папа работал бригадиром.", ["мама", "папа"]],
    ["uk", "Мама вчила дітей у школі, а тато був бригадиром у колгоспі.", ["мама", "папа"]],
    ["uk", "Тату, казала я, ходімо додому.", ["папа"]],
    ["en", "My mother taught at school, and Dad was a team leader on the collective farm.", ["мама", "папа"]],
    ["ko", "엄마는 학교에서 아이들을 가르치셨고 아버지는 작업반장이셨어요.", ["мама", "папа"]],
    ["ko", "어머니께서 늘 말씀하셨어요.", ["мама"]],
  ];
  for (const [lang, text, want] of CASES) {
    it(`${lang}: «${text}» → ${want.join(", ")}`, () => expect(parents(text)).toEqual(want));
  }

  it("без обращений — узлов нет; «할머니» — не «어머니», «grandmother» — не «mother»", () => {
    expect(parents("We lived in a big house in Ushtobe.")).toEqual([]);
    expect(parents("할머니는 우리와 함께 사셨어요.")).toEqual([]);
    expect(parents("My grandmother baked bread every Sunday.")).toEqual([]);
  });

  it("parseKin: слова родства uk / en / ko, корейские частицы", () => {
    expect(parseKin("батько")).toMatchObject({ role: "parent", gender: "m" });
    expect(parseKin("mother")).toMatchObject({ role: "parent", gender: "f" });
    expect(parseKin("grandpa")).toMatchObject({ role: "grandparent", gender: "m" });
    expect(parseKin("아버지는")).toMatchObject({ role: "parent", gender: "m" });
    expect(parseKin("할머니")).toMatchObject({ role: "grandparent", gender: "f" });
    expect(parseKin("тату")).toBeNull(); // по-русски «тату» — не родство
  });
});
