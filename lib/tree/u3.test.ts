// U3: находки Данила (staging, семья корё-сарам). 2: «Амани» и «Пак Ён Сук» — одна мама, а не две;
// 6: бабушка без имени подписана так, как говорит семья («Хальмони»). Склейка и подпись — за флагом book_assembler
// (TreeSource.assembler); без флага древо как раньше.
import { describe, expect, it } from "vitest";
import { applyPlan, planTree, type TreeChapter, type TreePerson, type TreeSource } from "./build";
import { homeWord, isKinOnlyName, parseKin } from "./kinship";
import { layoutTree } from "./layout";

const FAM = "fam-u3";
const ST = "st-kim";

type Fact = NonNullable<TreeChapter["facts"]>[number];
const person = (value: string, relation?: string): Fact => ({ type: "person", value, ...(relation ? { relation } : {}) });

const CHAPTERS: TreeChapter[] = [
  { id: "c1", storyteller_id: ST, text_ru: "Амани рано вставала, всех будила.", facts: [person("Амани", "мама")] },
  { id: "c2", storyteller_id: ST, text_ru: "Омани Пак Ён Сук пекла хлеб.", facts: [person("Амани Пак Ён Сук", "мама")] },
  { id: "c3", storyteller_id: ST, text_ru: "Хальмони кукси варила по праздникам.", facts: [person("бабушка", "бабушка")] },
];

const entity = (id: string, name_ru: string, description: string, story_ids: string[]): TreePerson => ({
  id,
  family_id: FAM,
  kind: "person",
  name_ru,
  name_ko: null,
  description,
  story_ids,
  source: "auto",
  birth_year: null,
  death_year: null,
  gender: null,
  same_as: null,
});

/** Словарь до U3 (staging): «Амани · мама» уже стоит человеком из первой главы */
function kim(assembler: boolean, legacy = true): TreeSource {
  return {
    familyId: FAM,
    ...(assembler ? { assembler: true } : {}),
    storytellers: [{ id: ST, name: "Ким Мария", name_ko: null, birth_year: 1940, death_year: null, photo_url: null, created_at: "2026-12-01T10:00:00Z", entity_id: null }],
    entities: legacy ? [entity("e-amani", "Амани", "мама", ["c1"]), entity("e-pak", "Пак Ён Сук", "мама", ["c2"])] : [],
    chapters: CHAPTERS,
    relations: [],
  };
}

function build(src: TreeSource) {
  let n = 0;
  const plan = planTree(src, () => `n${++n}`);
  const merged = applyPlan(src, plan);
  return { plan, merged, model: layoutTree(merged, plan.claims, ST) };
}

const mothers = (m: ReturnType<typeof build>["model"]) => [...m.nodes, ...m.hidden].filter((n) => n.label?.ru === "мама");

describe("U3 слова родства корё мар", () => {
  it("«амани», «омони», «апади», «хальмани» — родство; без имени — слово семьи", () => {
    expect(parseKin("Амани")).toMatchObject({ role: "parent", gender: "f" });
    expect(parseKin("омони")).toMatchObject({ role: "parent", gender: "f" });
    expect(parseKin("апади")).toMatchObject({ role: "parent", gender: "m" });
    expect(isKinOnlyName("Амани")).toBe(true);
    expect(homeWord("Амани")).toBe("омани");
    expect(homeWord("Хальмони")).toBe("хальмони");
    expect(homeWord("бабушка")).toBeNull();
  });
});

describe("U3-2: одна мама, а не две («Амани · мама» и «Пак Ён Сук · мама»)", () => {
  it("с флагом: на древе одна мама — Пак Ён Сук; «Амани» — тот же человек (same_as)", () => {
    const { plan, model } = build(kim(true));
    expect(mothers(model).map((n) => n.name)).toEqual(["Пак Ён Сук"]);
    expect(plan.merges).toEqual([{ id: "e-amani", into: "e-pak" }]);
  });

  it("с флагом, новая семья (словаря ещё нет): «Амани» не встаёт второй мамой", () => {
    const { model } = build(kim(true, false));
    expect(mothers(model).map((n) => n.name)).toEqual(["Пак Ён Сук"]);
  });

  it("повторная сборка на своём результате ничего не меняет", () => {
    const first = build(kim(true));
    let n = 100;
    const again = planTree({ ...first.merged, assembler: true }, () => `m${++n}`);
    expect(again.merges ?? []).toEqual([]);
    expect(again.people).toEqual([]);
  });

  it("без флага — как раньше", () => {
    const { plan } = build(kim(false));
    expect(plan.merges).toBeUndefined();
  });
});

describe("U3-6: бабушка без имени — «Хальмони», как говорит семья", () => {
  it("с флагом: имя узла — слово семьи из её глав, без выдуманного имени", () => {
    const { model } = build(kim(true));
    const grandma = [...model.nodes, ...model.hidden].find((n) => n.label?.ru === "бабушка");
    expect(grandma?.name).toBe("Хальмони");
    expect(grandma?.realName).toBeNull();
    expect(grandma?.nameKo).toBe("할머니");
  });

  it("без флага — «Бабушка», как раньше", () => {
    const { model } = build(kim(false));
    expect([...model.nodes, ...model.hidden].find((n) => n.label?.ru === "бабушка")?.name).toBe("Бабушка");
  });
});

describe("#779: «Хальмони · бабушка» — слово семьи и роль", () => {
  it("у узла без имени со словом семьи всегда есть роль", () => {
    const { model } = build(kim(true));
    for (const n of [...model.nodes, ...model.hidden].filter((x) => x.kinOnly)) expect(n.label?.ru, n.name).toBeTruthy();
    expect([...model.nodes, ...model.hidden].find((n) => n.name === "Хальмони")?.label?.ru).toBe("бабушка");
  });
});
