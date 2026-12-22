// Р1а (docs/v3/ROD.md §8.4): синтетическое древо на N человек с главами — для замера скорости (scripts/tree-bench.mjs) и
// сторожа «600 человек быстрее порога» (eval/parity/tree-now.test.ts). Имена — слоги с номером; только тесты и замер.
//
// Устройство: от одной пары вниз, у каждой пары трое детей, у каждого ребёнка — супруг. Рассказчик — внук первой пары, поэтому
// есть и предки, и дяди с двоюродными, и потомки. Люди и связи уже записаны (как у готовой семьи), главы на месте: их слова
// родства, тексты и годы автоматика читает при каждом открытии древа.
import type { TreeChapter, TreeEdge, TreePerson, TreeSource } from "../build";

const uuid = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
const FAMILY = uuid(0xa168);
export const MANY_STORYTELLER_ID = uuid(0xa169);

/** Глав в самой большой книге («Полная») с запасом */
const CHAPTERS = 60;
const PEOPLE_PER_CHAPTER = 4;
const TEXT = "Зимой топили печь, летом ходили на канал за рыбой, а осенью всей улицей копали картошку и пели. ".repeat(16);

const SYLLABLES = ["ба", "ве", "ги", "до", "жу", "зя", "ка", "ле", "ми", "но", "пу", "ря", "са", "те", "фи", "хо"];
/** Разные имена без общих начал: словарь семьи сравнивает имена по написанию */
const name = (i: number) => {
  const s = [i % 16, (i >> 4) % 16, (i >> 8) % 16, (i * 7) % 16].map((x) => SYLLABLES[x]!).join("");
  return `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
};

export function manyPeople(count: number): TreeSource {
  const entities: TreePerson[] = [];
  const relations: TreeEdge[] = [];
  const add = (gender: "f" | "m", born: number): string => {
    const id = uuid(0x1000000 + entities.length);
    entities.push({
      id,
      family_id: FAMILY,
      kind: "person",
      name_ru: name(entities.length),
      name_ko: null,
      description: null,
      story_ids: [],
      source: "auto",
      birth_year: born,
      death_year: null,
      gender,
      same_as: null,
    });
    return id;
  };
  const link = (from: string, kind: TreeEdge["kind"], to: string) => relations.push({ from_entity_id: from, to_entity_id: to, kind, source: "auto" });

  const first: [string, string] = [add("m", 1900), add("f", 1902)];
  link(first[0], "spouse", first[1]);
  const couples: { pair: [string, string]; born: number; gen: number }[] = [{ pair: first, born: 1900, gen: 0 }];
  let narrator = "";
  const kin = new Map<string, string>(); // слово родства от рассказчика — тем, о ком он говорит в главах
  for (let c = 0; c < couples.length && entities.length < count; c++) {
    const { pair, born, gen } = couples[c]!;
    for (let k = 0; k < 3 && entities.length < count; k++) {
      const boy = k % 2 === 0;
      const child = add(boy ? "m" : "f", born + 24 + k * 2);
      link(pair[0], "parent", child);
      link(pair[1], "parent", child);
      if (!narrator && gen === 1) {
        narrator = child;
        kin.set(pair[0], "отец").set(pair[1], "мама");
      } else if (narrator && pair.includes(narrator)) kin.set(child, boy ? "сын" : "дочь");
      if (entities.length >= count) break;
      const spouse = add(boy ? "f" : "m", born + 25 + k * 2);
      link(child, "spouse", spouse);
      if (child === narrator) kin.set(spouse, "жена");
      couples.push({ pair: [child, spouse], born: born + 24 + k * 2, gen: gen + 1 });
    }
  }
  if (!narrator) throw new Error(`людей слишком мало: ${count}`);

  const told = entities.filter((e) => e.id !== narrator);
  const chapters: TreeChapter[] = Array.from({ length: CHAPTERS }, (_, i) => {
    const id = uuid(0x2000000 + i);
    const people = Array.from({ length: PEOPLE_PER_CHAPTER }, (_, k) => told[(i * PEOPLE_PER_CHAPTER + k) % told.length]!);
    for (const p of new Set(people)) p.story_ids = [...(p.story_ids ?? []), id];
    return {
      id,
      storyteller_id: MANY_STORYTELLER_ID,
      question_id: null,
      text_ru: TEXT,
      facts: people.map((p) => ({ type: "person" as const, value: p.name_ru, ...(kin.has(p.id) ? { relation: kin.get(p.id)! } : {}) })),
    };
  });
  const me = entities.find((e) => e.id === narrator)!;
  return {
    familyId: FAMILY,
    assembler: true,
    storytellers: [{ id: MANY_STORYTELLER_ID, name: me.name_ru, name_ko: null, birth_year: me.birth_year ?? null, death_year: null, photo_url: null, created_at: "2026-12-01T00:00:00Z", entity_id: narrator }],
    entities,
    chapters,
    relations,
  };
}
