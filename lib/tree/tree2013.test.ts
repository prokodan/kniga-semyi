// #2013: чужой муж не становится мужем рассказчицы, «Коля» и «Николай Цой» — один муж. #2014: пол рассказчицы — по всем её рассказам,
// а не по первому. Семья вымышленная.
import { describe, expect, it } from "vitest";
import { treeNote } from "@/lib/book/pdf/tree-note";
import { treeForBook } from "./book";
import { applyPlan, planIsEmpty, planTree, type TreeChapter, type TreeEdge, type TreePerson, type TreeSource } from "./build";
import { layoutTree } from "./layout";
import { sameGivenName, spouseOwner } from "./whose-spouse";

const FAM = "fam-2013";
const ST = "st-roza";
type Fact = NonNullable<TreeChapter["facts"]>[number];
const person = (value: string, relation?: string): Fact => ({ type: "person", value, ...(relation ? { relation } : {}) });
type Ch = Pick<TreeChapter, "id" | "question_id" | "text_ru" | "facts">;

const NEIGHBOUR: Ch = {
  id: "c1",
  question_id: "childhood-02",
  text_ru: "Я работала в больнице. Соседка Аиша с утра уехала на базар, а вечером Аиша вернулась с мужем, его звали Серик. Они привезли арбузы.",
  facts: [person("Аиша", "соседка"), person("Серик", "муж")],
};
const HUSBAND: Ch = {
  id: "c2",
  question_id: "love-02",
  text_ru: "С мужем, Николаем Цоем, мы познакомились в семидесятом году. Я поехала к сестре и встретила его.",
  facts: [person("Николай Цой", "муж")],
};
const KOLYA: Ch = { id: "c3", question_id: "love-05", text_ru: "Мой Коля сам построил дом. Коля пел по вечерам.", facts: [person("Коля", "муж")] };
const KIDS: Ch = { id: "c4", question_id: "legacy-03", text_ru: "У нас дочь Марина и сын Олег.", facts: [person("Марина", "дочь"), person("Олег", "сын")] };

function source(chapters: Ch[], over: { gender?: "f" | "m"; relations?: TreeEdge[]; entities?: Partial<TreePerson>[]; name?: string } = {}): TreeSource {
  const byName = new Map<string, TreePerson>();
  for (const ch of chapters) {
    for (const f of ch.facts ?? []) {
      const cur = byName.get(f.value);
      if (cur) cur.story_ids = [...(cur.story_ids ?? []), ch.id];
      else
        byName.set(f.value, {
          id: `e-${f.value}`,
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
  for (const e of over.entities ?? []) byName.set(e.name_ru!, { ...(byName.get(e.name_ru!) ?? { family_id: FAM, kind: "person", story_ids: [], source: "auto", same_as: null }), ...e } as TreePerson);
  return {
    familyId: FAM,
    storytellers: [
      { id: ST, name: over.name ?? "Цой Роза", name_ko: null, birth_year: 1949, death_year: null, photo_url: null, created_at: "2026-12-01T12:00:00Z", entity_id: byName.has(over.name ?? "Цой Роза") ? `e-${over.name ?? "Цой Роза"}` : null, ...(over.gender ? { gender: over.gender } : {}) },
    ],
    entities: [...byName.values()],
    chapters: chapters.map((c) => ({ ...c, storyteller_id: ST })),
    relations: over.relations ?? [],
  };
}

let n = 0;
const run = (src: TreeSource) => {
  const plan = planTree(src, () => `new-${++n}`);
  const next = applyPlan(src, plan);
  const model = layoutTree(next, plan.claims, ST);
  const label = (name: string) => model.nodes.find((x) => x.name === name)?.label?.ru ?? null;
  const me = next.storytellers[0]!.entity_id ?? plan.links[0]?.entityId;
  const main = (id: string) => next.entities.find((e) => e.id === id)?.same_as ?? id; // «это один человек»
  const nameOf = (id: string) => next.entities.find((e) => e.id === main(id))!.name_ru;
  const spouses = [...new Set(next.relations.filter((r) => r.kind === "spouse" && (r.from_entity_id === me || r.to_entity_id === me)).map((r) => nameOf(r.from_entity_id === me ? r.to_entity_id : r.from_entity_id)))];
  const parents = (child: string) => next.relations.filter((r) => r.kind === "parent" && r.to_entity_id === `e-${child}`).map((r) => nameOf(r.from_entity_id));
  return { plan, next, model, label, spouses, parents, me: next.entities.find((e) => e.id === me)! };
};

describe("#2013: чужой муж", () => {
  it("«Аиша вернулась с мужем, его звали Серик»: муж рассказчицы — Николай Цой, один; Коля — он же", () => {
    const t = run(source([NEIGHBOUR, HUSBAND, KOLYA, KIDS]));
    expect(t.spouses).toEqual(["Николай Цой"]);
    expect(t.parents("Марина").sort()).toEqual(["Николай Цой", "Цой Роза"]);
    expect(t.model.nodes.map((x) => x.name)).not.toContain("Серик");
    expect(t.model.nodes.map((x) => x.name)).not.toContain("Коля");
    expect(t.model.others.find((x) => x.name === "Серик")?.label ?? null).toBeNull();
  });

  it("семья, у которой в базе уже три мужа: лишние связи не показываем, второй проход ничего не меняет", () => {
    const e = (kind: "spouse" | "parent", from: string, to: string): TreeEdge => ({ kind, from_entity_id: from, to_entity_id: to, source: "auto" }) as TreeEdge;
    const me = "e-Цой Роза";
    const src = source([NEIGHBOUR, HUSBAND, KOLYA, KIDS], {
      entities: [{ id: me, name_ru: "Цой Роза", name_ko: null, description: null, birth_year: 1949, death_year: null, gender: "f" }],
      relations: [e("spouse", me, "e-Серик"), e("spouse", me, "e-Николай Цой"), e("spouse", me, "e-Коля"), e("parent", me, "e-Марина"), e("parent", "e-Серик", "e-Марина")],
    });
    const t = run(src);
    expect(t.spouses).toEqual(["Николай Цой"]);
    expect(t.parents("Марина")).not.toContain("Серик");
    // в базу записали — повторная сборка пустая (прежние связи остаются в базе, но не на экране)
    const saved: TreeSource = { ...src, entities: t.next.entities, storytellers: t.next.storytellers, relations: [...src.relations, ...t.plan.edges] };
    const again = planTree(saved, () => "x");
    expect(planIsEmpty(again)).toBe(true);
    expect(run(saved).spouses).toEqual(["Николай Цой"]);
  });

  it("связь, которую поставила семья, не трогаем", () => {
    const me = "e-Цой Роза";
    const t = run(
      source([NEIGHBOUR], {
        entities: [{ id: me, name_ru: "Цой Роза", name_ko: null, description: null, birth_year: 1949, death_year: null, gender: "f" }],
        relations: [{ kind: "spouse", from_entity_id: me, to_entity_id: "e-Серик", source: "family" } as TreeEdge],
      }),
    );
    expect(t.spouses).toEqual(["Серик"]);
  });

  it("два мужа и правда были — оба остаются", () => {
    const t = run(
      source([
        { id: "a", question_id: "love-01", text_ru: "Мой первый муж Пётр погиб на шахте.", facts: [person("Пётр", "первый муж")] },
        { id: "b", question_id: "love-02", text_ru: "Потом я вышла замуж, мой муж Виктор был шофёр.", facts: [person("Виктор", "второй муж")] },
      ]),
    );
    expect(t.spouses.sort()).toEqual(["Виктор", "Пётр"]);
  });

  it("один муж, чей — из рассказа не видно: как раньше", () => {
    expect(run(source([{ id: "a", question_id: "childhood-01", text_ru: "Виктор был шофёр, муж заботливый.", facts: [person("Виктор", "муж")] }])).spouses).toEqual(["Виктор"]);
  });

  it("чей муж — по словам рассказа", () => {
    const of = (t: string, name = "Серик", others = ["Аиша"]) => spouseOwner(t, name, others);
    expect(of("Вечером Аиша вернулась с мужем, его звали Серик.")).toBe("other");
    expect(of("Вечером Аиша вернулась с мужем. Его звали Серик.")).toBe("other");
    expect(of("Муж Аиши, Серик, играл на домбре.")).toBe("other");
    expect(of("Пришёл муж соседки Серик.", "Серик", [])).toBe("other");
    expect(of("Мы с мужем Сериком жили у Аиши.")).toBe("own");
    expect(of("Мой муж Серик и Аиша дружили.")).toBe("own");
    expect(of("Я приехала с мужем, его звали Серик, и Аиша нас встретила.")).toBe("own");
    expect(of("Серик был добрый.")).toBeNull();
    expect(of("Aisha came back with her husband, his name was Серик.")).toBeNull();
  });

  it("домашнее имя: «Коля» — «Николай Цой», «Коля» и «Пётр» — нет", () => {
    expect(sameGivenName("Коля", "Николай Цой")).toBe(true);
    expect(sameGivenName("Николай", "Николай Цой")).toBe(true);
    expect(sameGivenName("Коля", "Пётр Цой")).toBe(false);
    expect(sameGivenName("Николай Ким", "Николай Цой")).toBe(false);
  });
});

describe("#2013: подпись под древом в печати", () => {
  const book = (src: TreeSource) => {
    const t = run(src);
    return treeForBook(t.model, ["ru"], { source: t.next })!;
  };
  it("семья не правила — «собрано из рассказов книги»; правила — «и поправлено семьёй»", () => {
    const auto = book(source([HUSBAND, KIDS]));
    expect(treeNote(auto, "ru")).toBe("Древо собрано из рассказов книги.");
    const src = source([HUSBAND, KIDS], { entities: [{ id: "e-Марина", name_ru: "Марина", source: "family" }] });
    expect(treeNote(book(src), "ru")).toBe("Древо собрано из рассказов книги и поправлено семьёй.");
    for (const l of ["ru", "kk", "ko", "en", "uk", "tr"] as const) expect(treeNote({}, l)).not.toBe(treeNote({ edited: true }, l));
  });
});

describe("#2014: пол рассказчицы", () => {
  const FIRST: Ch = { id: "c1", question_id: "roots-01", text_ru: "Я родился в Уштобе в сорок девятом году.", facts: [] };
  const LATER: Ch[] = [
    { id: "c2", question_id: "childhood-01", text_ru: "Я старшая, я поехала учиться в Алма-Ату.", facts: [] },
    { id: "c3", question_id: "work-01", text_ru: "Я работала медсестрой. Потом я стала старшей сестрой.", facts: [] },
  ];
  const known = (gender: "f" | "m" | null, source: "auto" | "family" = "auto") => ({ entities: [{ id: "e-Цой Роза", name_ru: "Цой Роза", name_ko: null, description: null, birth_year: 1949, death_year: null, gender, source }] });

  it("первый рассказ «я родился», дальше женский род: пол в древе поправляется, повтор ничего не меняет", () => {
    expect(run(source([FIRST])).me.gender).toBe("m");
    const src = source([FIRST, ...LATER], known("m"));
    const t = run(src);
    expect(t.me.gender).toBe("f");
    expect(t.plan.genders).toEqual([{ id: "e-Цой Роза", gender: "f" }]);
    expect(planTree({ ...src, entities: t.next.entities, storytellers: t.next.storytellers, relations: t.next.relations }).genders).toEqual([]);
  });

  it("рассказы спорят — пол снимаем, подписи нейтральные", () => {
    const t = run(source([FIRST, LATER[0]!], known("m")));
    expect(t.me.gender).toBeNull();
  });

  it("слова отца — не о рассказчице", () => {
    expect(run(source([{ ...FIRST, text_ru: "Папа рассказывал: «Я родился под Посьетом, я работал на шхуне»." }, LATER[1]!])).me.gender).toBe("f");
  });

  it("пол со старта и правку семьи не трогаем", () => {
    expect(run(source([FIRST], { gender: "f" })).me.gender).toBe("f");
    expect(run(source([...LATER], known("m", "family"))).me.gender).toBe("m");
  });
});
