// #415: синтетические семьи на 3, 5 и 7 поколений — для снимков древа в книге (вариант 4 «ядро + ветви + лесенка»).
// Только тесты: в staging и прод не попадают. Рассказчица — «Сәуле Ахметқызы» (как тестовая семья Данила).
import type { TreeEdge, TreePerson, TreeSource } from "../build";

export const GEN_FAMILY_ID = "00000000-0000-4000-8000-00000000a415";
export const GEN_STORYTELLER_ID = "00000000-0000-4000-8000-00000000a416";

type G = "f" | "m";
type P = [key: string, name: string, g: G, born: number | null, died: number | null];

/**
 * gens = 3: родители → рассказчица с мужем и братом → дети.
 * gens = 5: + бабушки и дедушки, внуки.
 * gens = 7: + прадед и прапрадед по отцу (лесенка), правнуки (ветвь).
 */
export function generationsFamily(gens: 3 | 5 | 7): TreeSource {
  const people: P[] = [
    ["me", "Сәуле Ахметқызы", "f", 1949, null],
    ["husband", "Серік Жұмабекұлы", "m", 1947, 2019],
    ["father", "Ахмет Жақсыбекұлы", "m", 1921, 1990],
    ["mother", "Күләш", "f", 1925, 2001],
    ["brother", "Ербол Ахметұлы", "m", 1952, 2015],
    ["sister", "Гүлнар Ахметқызы", "f", 1956, null],
    ["daughter", "Айжан Серікқызы", "f", 1975, null],
    ["son", "Ерлан Серікұлы", "m", 1979, null],
    ["son-wife", "Динара Қайратқызы", "f", 1981, null],
    ["daughter-husband", "Нұрлан Бекұлы", "m", 1972, null],
  ];
  const edges: [string, "parent" | "spouse" | "sibling", string][] = [
    ["me", "spouse", "husband"],
    ["father", "spouse", "mother"],
    ["father", "parent", "me"],
    ["mother", "parent", "me"],
    ["father", "parent", "brother"],
    ["mother", "parent", "brother"],
    ["father", "parent", "sister"],
    ["mother", "parent", "sister"],
    ["me", "parent", "daughter"],
    ["husband", "parent", "daughter"],
    ["me", "parent", "son"],
    ["husband", "parent", "son"],
    ["son", "spouse", "son-wife"],
    ["daughter", "spouse", "daughter-husband"],
  ];
  if (gens >= 5) {
    people.push(
      ["gf", "Жақсыбек Байжанұлы", "m", 1895, 1942],
      ["gm", "Бибігүл", "f", 1899, 1975],
      ["mgf", "Төлеген", "m", 1900, 1960],
      ["mgm", "Әсия", "f", 1903, 1980],
      ["husband-father", "Жұмабек", "m", 1920, 1985],
      ["gk1", "Әлихан Нұрланұлы", "m", 2015, null],
      ["gk2", "Дана Нұрланқызы", "f", 2018, null],
      ["gk3", "Айым Ерланқызы", "f", 2010, null],
    );
    edges.push(
      ["gf", "spouse", "gm"],
      ["gf", "parent", "father"],
      ["gm", "parent", "father"],
      ["mgf", "spouse", "mgm"],
      ["mgf", "parent", "mother"],
      ["mgm", "parent", "mother"],
      ["husband-father", "parent", "husband"],
      ["daughter", "parent", "gk1"],
      ["daughter-husband", "parent", "gk1"],
      ["daughter", "parent", "gk2"],
      ["daughter-husband", "parent", "gk2"],
      ["son", "parent", "gk3"],
      ["son-wife", "parent", "gk3"],
    );
  }
  if (gens >= 7) {
    people.push(
      ["ggf", "Байжан Есімұлы", "m", 1870, 1930],
      ["gggf", "Есім Төлеуұлы", "m", 1845, 1910],
      ["gk3-husband", "Асхат Маратұлы", "m", 2008, null],
      ["ggk1", "Медина Асхатқызы", "f", 2032, null],
    );
    edges.push(["ggf", "parent", "gf"], ["gggf", "parent", "ggf"], ["gk3", "spouse", "gk3-husband"], ["gk3", "parent", "ggk1"], ["gk3-husband", "parent", "ggk1"]);
  }
  const id = (k: string) => `00000000-0000-4000-8000-${(0xa500 + people.findIndex((p) => p[0] === k)).toString(16).padStart(12, "0")}`;
  const entities: TreePerson[] = people.map(([k, name, g, b, d]) => ({
    id: id(k),
    family_id: GEN_FAMILY_ID,
    kind: "person",
    name_ru: name,
    name_ko: null,
    description: null,
    story_ids: [],
    source: "family",
    birth_year: b,
    death_year: d,
    gender: g,
    same_as: null,
  }));
  const relations: TreeEdge[] = edges.map(([a, kind, b]) => ({ from_entity_id: id(a), to_entity_id: id(b), kind, source: "family" }));
  return {
    familyId: GEN_FAMILY_ID,
    storytellers: [
      { id: GEN_STORYTELLER_ID, name: "Сәуле Ахметқызы", name_ko: null, birth_year: 1949, death_year: null, photo_url: null, created_at: "2026-11-29T00:00:00Z", entity_id: id("me") },
    ],
    entities,
    chapters: [],
    relations,
  };
}
