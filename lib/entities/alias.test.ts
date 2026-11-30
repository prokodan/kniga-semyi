// #412: «старое написание вернулось строкой» — воспроизведение по данным staging («Книга семьи Ахметқызы», 29.11) и защита.
import { describe, expect, it } from "vitest";
import { planTree, type TreePerson, type TreeSource } from "@/lib/tree/build";
import { canonicalEntity, isAlias, sameSpelling } from "./alias";

const FAM = "fam";

function person(id: string, name_ru: string, extra: Partial<TreePerson> = {}): TreePerson {
  return {
    id,
    family_id: FAM,
    kind: "person",
    name_ru,
    name_ko: null,
    description: null,
    story_ids: [],
    source: "auto",
    birth_year: null,
    death_year: null,
    gender: null,
    same_as: null,
    ...extra,
  };
}

/** Как на staging: две главы, в facts — «Зейнеп қызы», в словаре — правка семьи «Зейнеп Касымкызы». */
function source(entities: TreePerson[]): TreeSource {
  return {
    familyId: FAM,
    storytellers: [{ id: "st", name: "Сәуле Ахметқызы", name_ko: null, birth_year: 1949, death_year: null, photo_url: null, created_at: "2026-11-29T12:19:00Z", entity_id: "narr" }],
    entities: [person("narr", "Сәуле Ахметқызы"), ...entities],
    chapters: [
      { id: "afc437c9", storyteller_id: "st", facts: [{ type: "person", value: "Зейнеп қызы" }] },
      { id: "69b12938", storyteller_id: "st", facts: [{ type: "person", value: "Зейнеп қызы" }] },
    ],
    relations: [],
  };
}

describe("#412 причина: древо перечитывает facts глав", () => {
  it("без псевдонима правка семьи не узнаётся — древо добавляет «Зейнеп қызы» новой строкой (как на staging в 13:15)", () => {
    const main = person("201bc6b9", "Зейнеп Касымкызы", { source: "family", story_ids: ["afc437c9", "69b12938"] });
    const plan = planTree(source([main]), () => "new");
    expect(plan.people.map((p) => [p.name_ru, p.story_ids])).toEqual([["Зейнеп қызы", ["afc437c9"]]]);
  });

  it("с псевдонимом (same_as → правка семьи) новой строки нет", () => {
    const main = person("201bc6b9", "Зейнеп Касымкызы", { source: "family", story_ids: ["afc437c9", "69b12938"] });
    const alias = person("al", "Зейнеп қызы", { same_as: main.id });
    const plan = planTree(source([main, alias]), () => "new");
    expect(plan.people).toEqual([]);
  });
});

describe("псевдоним", () => {
  it("isAlias: same_as + auto + без глав; правка семьи или глава — не псевдоним", () => {
    expect(isAlias({ same_as: "x", source: "auto", story_ids: [] })).toBe(true);
    expect(isAlias({ same_as: "x", source: "family", story_ids: [] })).toBe(false);
    expect(isAlias({ same_as: "x", source: "auto", story_ids: ["s1"] })).toBe(false); // древо: «это один человек»
    expect(isAlias({ same_as: null, source: "auto", story_ids: [] })).toBe(false);
  });

  it("canonicalEntity: по цепочке, петля не зацикливает", () => {
    const list = [
      { id: "a", same_as: "b" },
      { id: "b", same_as: "c" },
      { id: "c", same_as: null },
      { id: "x", same_as: "y" },
      { id: "y", same_as: "x" },
    ];
    expect(canonicalEntity(list, list[0]!).id).toBe("c");
    expect(["x", "y"]).toContain(canonicalEntity(list, list[3]!).id);
  });

  it("sameSpelling: регистр, ё, пробелы", () => {
    expect(sameSpelling("Алёна  Ким", "алена ким")).toBe(true);
    expect(sameSpelling("Зейнеп қызы", "Зейнеп Касымкызы")).toBe(false);
  });
});
