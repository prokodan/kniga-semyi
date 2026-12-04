// #416: древо из рассказа — дети «ребёнок» встают сами, муж из ответа «как познакомились», линия к детям от пары,
// мама без имени по обращению «апа»; правка «муж» добавляет его вторым родителем детей. Семья — как тестовая
// «Книга семьи Ахметқызы» (staging, Сценарий 7), без ручных правок.
import { describe, expect, it } from "vitest";
import { applyPlan, planTree, type TreeChapter, type TreeEdge, type TreePerson, type TreeSource } from "./build";
import { treeForBook } from "./book";
import { createTreeEditor } from "./edit";
import { parseKin } from "./kinship";
import { layoutTree } from "./layout";
import type { NewPerson, PersonPatch, TreeRepo } from "./store";

const FAM = "fam-416";
const ST = "st-saule";

type Fact = NonNullable<TreeChapter["facts"]>[number];
const person = (value: string, relation?: string): Fact => ({ type: "person", value, ...(relation ? { relation } : {}) });

const CHAPTERS: Omit<TreeChapter, "storyteller_id">[] = [
  {
    id: "c-roots",
    question_id: "roots-01",
    text_ru: "Родилась я в Уштөбе весной 1949 года. Көке мой шофёром работал, апа в колхозе, и әже Бибігүл с нами жила.",
    facts: [person("Ахмет", "отец"), person("Бибігүл", "бабушка"), person("Жақсыбек", "дед"), person("Байжан", "предок"), person("Есім", "предок"), person("Төлеу", "предок")]
  },
  { id: "c-love", question_id: "love-01", text_ru: "На тое у двоюродной сестры в Талдыкоргане Серик на домбре играл, пел.", facts: [person("Серик")]
 },
  { id: "c-names", question_id: "love-04", text_ru: "Айжан назвала әже Бибігүл. А сына мы Ерлан назвали, чтобы похоже на Ербола было.", facts: [person("Ерлан"), person("Ербол")]
 },
  { id: "c-tusau", question_id: "love-05", text_ru: "Тұсаукесер у внука Әлихана. Айжан сказала: «Апа, вы режьте».", facts: [person("Әлихан"), person("Айжан")]
 },
  { id: "c-kids", question_id: "legacy-03", text_ru: "Айжан — врач, детский. Ерлан в Астане мосты строит.", facts: [person("Айжан", "ребенок"), person("Ерлан", "ребенок")]
 },
  { id: "c-dana", question_id: "legacy-01", text_ru: "Когда Дана звонит по видео и читает мне Абая.", facts: [person("Дана", "внучка")]
 },
  { id: "c-alikhan", question_id: "legacy-05", text_ru: "Әлихан, Дана, балалар, родной язык не забывайте.", facts: [person("Әлихан", "внук"), person("Дана", "внучка")]
 },
];

/** Словарь — как после конвейера (#102): люди из facts глав, описание = relation */
function saule(): TreeSource {
  const byName = new Map<string, TreePerson>();
  let n = 0;
  for (const ch of CHAPTERS) {
    for (const f of ch.facts ?? []) {
      const cur = byName.get(f.value);
      if (cur) {
        cur.story_ids = [...(cur.story_ids ?? []), ch.id];
        cur.description ??= f.relation ?? null;
        continue;
      }
      byName.set(f.value, {
        id: `e${++n}`,
        family_id: FAM,
        kind: "person",
        name_ru: f.value,
        name_ko: null,
        description: f.relation ?? null,
        story_ids: [ch.id],
        source: "auto",
        birth_year: null,
        death_year: null,
        gender: null,
        same_as: null,
      });
    }
  }
  return {
    familyId: FAM,
    storytellers: [{ id: ST, name: "Сәуле Ахметқызы", name_ko: null, birth_year: 1949, death_year: null, photo_url: null, created_at: "2026-11-29T12:00:00Z", entity_id: null }],
    entities: [...byName.values()],
    chapters: CHAPTERS.map((c) => ({ ...c, storyteller_id: ST })),
    relations: [],
  };
}

function build(src: TreeSource) {
  let n = 0;
  const plan = planTree(src, () => `n${++n}`);
  const merged = applyPlan(src, plan);
  return { plan, merged, model: layoutTree(merged, plan.claims, ST) };
}

describe("#416 древо из рассказа", () => {
  it("слова: «ребёнок», «апа / апам», «көке», «мужем», «отец детей»", () => {
    expect(parseKin("ребенок")).toMatchObject({ role: "child", gender: null });
    expect(parseKin("дети")).toMatchObject({ role: "child" });
    expect(parseKin("апам")).toMatchObject({ role: "parent", gender: "f" });
    expect(parseKin("көке")).toMatchObject({ role: "parent", gender: "m" });
    expect(parseKin("с мужем")).toMatchObject({ role: "spouse", gender: "m" });
    expect(parseKin("отец детей")).toMatchObject({ role: "spouse", gender: "m" });
    expect(parseKin("нағашы апа")).toMatchObject({ role: "grandparent", side: "mother" }); // составное — раньше «апа»
  });

  it("дети и муж встают сами, внук — к Айжан, мама без имени — «Мама (апа)»", () => {
    const { model } = build(saule());
    const node = (name: string) => [...model.nodes, ...model.hidden].find((x) => x.name === name);
    expect(node("Айжан")?.label?.ru).toBe("ребёнок");
    expect(node("Ерлан")?.label?.ru).toBe("ребёнок");
    expect(node("Серик")?.label?.ru).toBe("муж");
    expect(node("Серик")?.gender).toBe("m");
    expect(node("Айжан")?.loose).toBe(false);
    // линия от пары: у детей два родителя — рассказчица и муж
    const me = node("Сәуле Ахметқызы")!.id;
    const husband = node("Серик")!.id;
    for (const kid of ["Айжан", "Ерлан"]) {
      const ps = model.edges.filter((e) => e.kind === "parent" && e.to_entity_id === node(kid)!.id).map((e) => e.from_entity_id).sort();
      expect(ps).toEqual([me, husband].sort());
    }
    expect(model.couples.some((c) => c.includes(me) && c.includes(husband))).toBe(true);
    expect(model.edges.some((e) => e.kind === "parent" && e.from_entity_id === node("Айжан")!.id && e.to_entity_id === node("Әлихан")!.id)).toBe(true);
    // мамы по имени нет — узел по обращению «апа»
    const mama = model.nodes.find((x) => x.kinOnly && x.label?.ru === "мама");
    expect(mama?.name).toBe("Мама (апа)");
    // «Кока» = көке — второй отец не появляется
    expect(model.nodes.filter((x) => x.label?.ru === "папа")).toHaveLength(1);
    // пол рассказчицы — по ответам («Родилась я»), муж — противоположный
    expect(node("Сәуле Ахметқызы")?.gender).toBe("f");
  });

  it("книга: дети на ядре, внуки под Айжан, лесенка жеті ата по упоминанию", () => {
    const src = saule();
    const { model } = build(src);
    const tree = treeForBook(model, ["ru", "kk"], { source: src })!;
    expect(tree.core.narrator.unit.map((p) => p.name)).toEqual(["Серик", "Сәуле Ахметқызы"]);
    const kids = tree.core.children!.list;
    expect(kids.map((k) => k.unit[0]!.name).sort()).toEqual(["Айжан", "Ерлан"]);
    expect(kids.find((k) => k.unit[0]!.name === "Айжан")!.grandchildren).toContain("Әлихан");
    expect(tree.ladder?.names).toEqual(["Төлеу", "Есім", "Байжан", "Жақсыбек", "Ахмет", "Сәуле Ахметқызы"]);
    expect(tree.ladder?.second).toBe("Жеті ата");
  });

  it("пол рассказчика с /start → человек древа", () => {
    const src = saule();
    src.storytellers[0]!.gender = "f";
    const { plan, merged } = build(src);
    const me = merged.entities.find((e) => e.name_ru === "Сәуле Ахметқызы")!;
    expect(me.gender).toBe("f");
    expect(plan.people.find((p) => p.id === me.id)?.gender).toBe("f");
  });
});

/** Репозиторий в памяти для правок */
function memRepo(src: TreeSource) {
  const entities = new Map(src.entities.map((e) => [e.id, { ...e }]));
  let relations: TreeEdge[] = [...src.relations];
  const genders = new Map<string, string | null>();
  const repo: TreeRepo = {
    load: async () => ({ ...src, entities: [...entities.values()], relations: [...relations] }),
    insertPeople: async (rows: NewPerson[]) => {
      for (const r of rows) entities.set(r.id, { ...r, same_as: r.same_as ?? null });
      return rows.map((r) => r.id);
    },
    updatePerson: async (_f: string, id: string, patch: PersonPatch) => {
      entities.set(id, { ...entities.get(id)!, ...patch });
    },
    linkStoryteller: async () => undefined,
    insertEdges: async (_f: string, rows: TreeEdge[]) => {
      relations.push(...rows);
    },
    deleteEdgesOf: async (_f: string, ids: string[]) => {
      relations = relations.filter((r) => !ids.includes(r.from_entity_id) && !ids.includes(r.to_entity_id));
    },
    updateStorytellerGender: async (_f: string, id: string, g) => {
      genders.set(id, g ?? null);
    },
  };
  return { repo, relations: () => relations, genders };
}

describe("#416 правка: муж добавлен после детей — линия от пары", () => {
  it("«Серик — муж для Сәуле»: дети Сәуле получают второго родителя; пол рассказчицы — в storytellers", async () => {
    const me: TreePerson = { id: "me", family_id: FAM, kind: "person", name_ru: "Сәуле", name_ko: null, description: "рассказчик", story_ids: [], source: "auto", birth_year: null, death_year: null, gender: null, same_as: null };
    const mk = (id: string, name: string): TreePerson => ({ ...me, id, name_ru: name, description: null, source: "family" });
    const src: TreeSource = {
      familyId: FAM,
      storytellers: [{ id: ST, name: "Сәуле", name_ko: null, birth_year: null, death_year: null, photo_url: null, created_at: "2026-11-29T12:00:00Z", entity_id: "me" }],
      entities: [me, mk("a", "Айжан"), mk("e", "Ерлан"), mk("s", "Серик")],
      chapters: [],
      relations: [
        { from_entity_id: "me", to_entity_id: "a", kind: "parent", source: "family" },
        { from_entity_id: "me", to_entity_id: "e", kind: "parent", source: "family" },
      ],
    };
    const mem = memRepo(src);
    const ed = createTreeEditor({ repo: mem.repo, load: mem.repo.load });
    await ed.place(FAM, "s", "husband", "me");
    const parentsOf = (c: string) => mem.relations().filter((r) => r.kind === "parent" && r.to_entity_id === c).map((r) => r.from_entity_id).sort();
    expect(parentsOf("a")).toEqual(["me", "s"]);
    expect(parentsOf("e")).toEqual(["me", "s"]);
    await ed.update(FAM, "me", { gender: "f" });
    expect(mem.genders.get(ST)).toBe("f");
  });
});

describe("#779: человек без имени — словом семьи и у kz-семей (решение Данила 04.12)", () => {
  it("с book_assembler: «Апа» главной строкой, роль «мама» — подписью; без флага — «Мама (апа)», как в #416", () => {
    const on = build({ ...saule(), assembler: true }).model;
    const mama = on.nodes.find((x) => x.kinOnly && x.label?.ru === "мама");
    expect(mama?.name).toBe("Апа");
    expect(mama?.realName).toBeNull();
    const off = build(saule()).model;
    expect(off.nodes.find((x) => x.kinOnly && x.label?.ru === "мама")?.name).toBe("Мама (апа)");
  });

  it("имя названо — главная строка имя, роль подписью", () => {
    const on = build({ ...saule(), assembler: true }).model;
    const husband = on.nodes.find((x) => x.name === "Серик");
    expect(husband?.kinOnly).toBe(false);
    expect(husband?.label?.ru).toBe("муж");
  });
});
