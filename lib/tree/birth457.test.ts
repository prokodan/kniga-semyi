// #457: место и год рождения людей древа (не рассказчиков) — поле «Где родились», год из facts глав (только однозначный),
// уходят в «Записать историю …» (TreeNode.place / birthYear → /start) и в карточку PDF-древа.
import { describe, expect, it } from "vitest";
import { birthYearsFromFacts } from "./birth";
import { treeForBook } from "./book";
import type { TreeEdge, TreePerson, TreeSource } from "./build";
import { createTreeEditor } from "./edit";
import { layoutTree } from "./layout";
import type { NewPerson, PersonPatch, TreeRepo } from "./store";

const FAM = "fam-457";
const ST = "st-1";
const P = (id: string, name: string, extra: Partial<TreePerson> = {}): TreePerson => ({
  id,
  family_id: FAM,
  kind: "person",
  name_ru: name,
  name_ko: null,
  description: null,
  story_ids: [],
  source: "family",
  birth_year: null,
  death_year: null,
  gender: null,
  same_as: null,
  ...extra,
});

describe("год рождения из facts (#457)", () => {
  const people = [P("a", "Анна"), P("b", "Борис"), P("m", "мама")];
  it("имя в факте-дате о рождении", () => {
    expect(birthYearsFromFacts([{ facts: [{ type: "date", value: "рождение Анны", year: 1921 }] }], people)).toEqual(new Map([["a", 1921]]));
  });
  it("дата о рождении сразу за человеком", () => {
    const facts = [
      { type: "person" as const, value: "Борис" },
      { type: "date" as const, value: "родился", year: 1919 },
    ];
    expect(birthYearsFromFacts([{ facts }], people).get("b")).toBe(1919);
  });
  it("не однозначно — года нет: разные годы в главах, два имени, человек без имени, год рассказчика", () => {
    const two = [{ facts: [{ type: "date" as const, value: "рождение Анны", year: 1921 }] }, { facts: [{ type: "date" as const, value: "Анна родилась", year: 1923 }] }];
    expect(birthYearsFromFacts(two, people).has("a")).toBe(false);
    expect(birthYearsFromFacts([{ facts: [{ type: "date", value: "рождение Анны и Бориса", year: 1921 }] }], people).size).toBe(0);
    const kin = [{ type: "person" as const, value: "мама" }, { type: "date" as const, value: "рождение", year: 1925 }];
    expect(birthYearsFromFacts([{ facts: kin }], people).size).toBe(0);
    const mine = [{ type: "person" as const, value: "Борис" }, { type: "date" as const, value: "рождение", year: 1949 }];
    expect(birthYearsFromFacts([{ facts: mine, narratorYear: 1949 }], people).size).toBe(0);
  });
  it("дата не о рождении — не берём", () => {
    expect(birthYearsFromFacts([{ facts: [{ type: "date", value: "свадьба Анны", year: 1945 }] }], people).size).toBe(0);
  });
});

function src(): TreeSource {
  return {
    familyId: FAM,
    storytellers: [{ id: ST, name: "Сәуле", name_ko: null, birth_year: 1949, death_year: null, photo_url: null, created_at: "2026-11-29T12:00:00Z", entity_id: "me", birth_place: "Уштобе" }],
    entities: [P("me", "Сәуле", { gender: "f" }), P("w", "Анна", { gender: "f" }), P("k", "Ерлан", { gender: "m" })],
    chapters: [{ id: "c1", storyteller_id: ST, facts: [{ type: "date", value: "рождение Анны", year: 1921 }] }],
    relations: [
      { from_entity_id: "me", to_entity_id: "k", kind: "parent", source: "family" },
      { from_entity_id: "w", to_entity_id: "me", kind: "parent", source: "family" },
    ],
  };
}

function memRepo(s: TreeSource) {
  const entities = new Map(s.entities.map((e) => [e.id, { ...e }]));
  let relations: TreeEdge[] = [...s.relations];
  const patches: PersonPatch[] = [];
  const repo: TreeRepo = {
    load: async () => ({ ...s, entities: [...entities.values()], relations: [...relations] }),
    insertPeople: async (rows: NewPerson[]) => {
      for (const r of rows) entities.set(r.id, { ...r, same_as: r.same_as ?? null });
      return rows.map((r) => r.id);
    },
    updatePerson: async (_f: string, id: string, patch: PersonPatch) => {
      patches.push(patch);
      entities.set(id, { ...entities.get(id)!, ...patch });
    },
    linkStoryteller: async () => undefined,
    insertEdges: async (_f: string, rows: TreeEdge[]) => void relations.push(...rows),
    deleteEdgesOf: async (_f: string, ids: string[]) => {
      relations = relations.filter((r) => !ids.includes(r.from_entity_id) && !ids.includes(r.to_entity_id));
    },
  };
  return { repo, entities, patches };
}

describe("место рождения на древе (#457)", () => {
  it("правка «Где родились» → лист человека, ссылка на /start и PDF-древо; год — из facts", async () => {
    const mem = memRepo(src());
    const ed = createTreeEditor({ repo: mem.repo, load: mem.repo.load });
    await ed.update(FAM, "w", { birthPlace: "  Кзыл-Орда  " });
    expect(mem.entities.get("w")!.birth_place).toBe("Кзыл-Орда");
    const model = layoutTree(await mem.repo.load(FAM), [], ST);
    const node = (id: string) => [...model.nodes, ...model.hidden, ...model.others].find((n) => n.id === id)!;
    expect(node("w").place).toBe("Кзыл-Орда");
    expect(node("w").birthYear).toBe(1921);
    expect(node("me").place).toBe("Уштобе"); // рассказчик — со /start, как было
    const book = treeForBook(model, ["ru", "kk"]);
    // карточки — где бы ни стояли (ядро, ветви); ищем по всему дереву объекта
    const cards: { name: string; viewer: boolean; place?: string | null; years: string | null }[] = [];
    const walk = (x: unknown): void => {
      if (Array.isArray(x)) return x.forEach(walk);
      if (x && typeof x === "object") {
        const o = x as Record<string, unknown>;
        if (typeof o.name === "string" && "viewer" in o) cards.push(o as never);
        else Object.values(o).forEach(walk);
      }
    };
    walk(book);
    expect(cards.find((c) => c.name === "Анна")).toMatchObject({ place: "Кзыл-Орда", years: expect.stringContaining("1921") });
    expect(cards.find((c) => c.viewer)).not.toHaveProperty("place");
  });

  it("без поля место не пишется (до миграции колонки нет); пусто — стирает; длинное — ошибка", async () => {
    const mem = memRepo(src());
    const ed = createTreeEditor({ repo: mem.repo, load: mem.repo.load });
    await ed.update(FAM, "w", { birthYear: "1921" });
    expect(mem.patches.at(-1)).not.toHaveProperty("birth_place");
    await ed.update(FAM, "w", { birthPlace: "Уштобе" });
    await ed.update(FAM, "w", { birthPlace: "" });
    expect(mem.entities.get("w")!.birth_place).toBeNull();
    await expect(ed.update(FAM, "w", { birthPlace: "я".repeat(81) })).rejects.toThrow(/80 знаков/);
  });
});
