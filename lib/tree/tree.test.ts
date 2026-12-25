import { describe, expect, it } from "vitest";
import {
  FIXTURE_ENTITIES,
  FIXTURE_FAMILY,
  FIXTURE_KIOSK_ENTITIES,
  FIXTURE_KIOSK_FAMILY,
  FIXTURE_KIOSK_STORY_SEEDS,
  FIXTURE_KIOSK_STORYTELLER,
  FIXTURE_STORY_SEEDS,
  FIXTURE_STORYTELLER,
} from "@/fixtures/sample/family";
import { DEMO_BOOK } from "@/lib/book/pdf/demo";
import { renderBook } from "@/lib/book/pdf/render";
import { applyPlan, planIsEmpty, planTree, type TreePerson, type TreeSource } from "./build";
import { treeForBook } from "./book";
import { createTreeEditor } from "./edit";
import { isKinOnlyName, parseKin } from "./kinship";
import { kinPaths, labelFor } from "./labels";
import { bigFamily } from "./fixtures/big-family";
import { BROTHERS_STORYTELLER_ID, brothersFamily } from "./fixtures/brothers";
import { CARD, COLLAPSE_AT, layoutTree, type TreeModel } from "./layout";
import { rowTitle } from "./rows";
import type { NewPerson, PersonPatch, TreeRepo } from "./store";
import { isAlias } from "@/lib/entities/alias";

const ids = (prefix = "p") => {
  let n = 0;
  return () => `${prefix}${++n}`;
};

/** Демо-семья Ким как в базе после seed-fixture: рассказчик, 7 глав с facts, 10 записей словаря (#125). */
function kim(): TreeSource {
  const byKey = new Map(FIXTURE_STORY_SEEDS.map((s) => [s.key, s.id]));
  return {
    familyId: FIXTURE_FAMILY.id,
    storytellers: [{ ...FIXTURE_STORYTELLER, created_at: "2026-11-20T10:00:00Z", entity_id: null }],
    chapters: FIXTURE_STORY_SEEDS.map((s) => ({ id: s.id, storyteller_id: FIXTURE_STORYTELLER.id, facts: s.facts })),
    entities: FIXTURE_ENTITIES.map((e, i) => ({
      id: `e${i}`,
      family_id: FIXTURE_FAMILY.id,
      kind: e.kind,
      name_ru: e.name_ru,
      name_ko: e.name_ko,
      description: e.description,
      story_ids: e.stories.map((k) => byKey.get(k)!).filter(Boolean),
      source: "auto",
      same_as: null,
    })),
    relations: [],
  };
}

describe("слова родства", () => {
  it("русские, корё мар и казахские", () => {
    expect(parseKin("мать")).toMatchObject({ role: "parent", gender: "f" });
    expect(parseKin("аппади")).toMatchObject({ role: "parent", gender: "m" });
    expect(parseKin("дед по маме")).toMatchObject({ role: "grandparent", gender: "m", side: "mother" });
    expect(parseKin("нағашы ата")).toMatchObject({ role: "grandparent", side: "mother" });
    expect(parseKin("жена, бабушка внуков")).toMatchObject({ role: "spouse", gender: "f" });
    expect(parseKin("двоюродный брат")).toMatchObject({ role: "cousin" });
    expect(parseKin("учительница")).toBeNull();
    expect(parseKin("братство")).toBeNull();
  });

  it("имя — само слово родства", () => {
    expect(isKinOnlyName("отец")).toBe(true);
    expect(isKinOnlyName("дед по маме")).toBe(true);
    expect(isKinOnlyName("Анна Петровна")).toBe(false);
    expect(isKinOnlyName("Валентина")).toBe(false);
  });
});

describe("автосборка древа (демо-семья Ким)", () => {
  it("рассказчик, отец, мама (омани), брат, жена; учительница — не на древе", () => {
    const src = kim();
    const plan = planTree(src, ids());
    const all = applyPlan(src, plan);
    const model = layoutTree(all, plan.claims);
    const by = (label: string) => model.nodes.find((n) => n.label?.ru === label);
    expect(model.nodes.find((n) => n.isViewer)?.name).toBe("Ким Чер Су");
    expect(by("жена")?.name).toBe("Валентина");
    expect(by("папа")?.name).toBe("Папа");
    expect(by("мама")).toBeTruthy();
    expect(by("брат")).toBeTruthy();
    expect(model.others.map((o) => o.name)).toContain("Анна Петровна");
    // родители — рядом, на ряд выше, супругами
    expect(by("папа")!.y).toBeLessThan(model.nodes.find((n) => n.isViewer)!.y);
    expect(model.couples.length).toBeGreaterThanOrEqual(2);
    expect(plan.links).toHaveLength(1);
  });

  it("повторный запуск ничего не добавляет", () => {
    const src = kim();
    const plan = planTree(src, ids());
    expect(planIsEmpty(planTree(applyPlan(src, plan), ids()))).toBe(true);
  });

  it("правка семьи главнее: человека с ребром family автоматика не трогает", () => {
    const src = kim();
    const plan = planTree(src, ids());
    const all = applyPlan(src, plan);
    const vale = all.entities.find((e) => e.name_ru === "Валентина")!;
    const other = all.entities.find((e) => e.name_ru === "брат")!;
    const edited: TreeSource = {
      ...all,
      relations: [...all.relations.filter((r) => r.from_entity_id !== vale.id && r.to_entity_id !== vale.id), { from_entity_id: vale.id, to_entity_id: other.id, kind: "spouse", source: "family" }],
    };
    expect(planTree(edited, ids()).edges.some((e) => e.from_entity_id === vale.id || e.to_entity_id === vale.id)).toBe(false);
  });
});

describe("подписи от того, чью книгу смотрят", () => {
  it("мама одного — бабушка внука; свекровь у жены, тёща у мужа", () => {
    const edges = [
      { from_entity_id: "mom", to_entity_id: "me", kind: "parent" as const, source: "auto" as const },
      { from_entity_id: "me", to_entity_id: "kid", kind: "parent" as const, source: "auto" as const },
      { from_entity_id: "me", to_entity_id: "wife", kind: "spouse" as const, source: "auto" as const },
      { from_entity_id: "wmom", to_entity_id: "wife", kind: "parent" as const, source: "auto" as const },
    ];
    expect(labelFor(kinPaths("me", edges).get("mom"), "f", "m")?.ru).toBe("мама");
    expect(labelFor(kinPaths("kid", edges).get("mom"), "f", null)?.ru).toBe("бабушка");
    expect(labelFor(kinPaths("me", edges).get("wmom"), "f", "m")?.ru).toBe("тёща");
    expect(labelFor(kinPaths("wife", edges).get("mom"), "f", "f")?.ru).toBe("свекровь");
    expect(labelFor(kinPaths("me", edges).get("mom"), "f", "m")?.gen).toBe("мамы");
  });
});

class MemRepo implements TreeRepo {
  constructor(public src: TreeSource) {}
  async load() {
    return structuredClone(this.src);
  }
  async insertPeople(rows: NewPerson[]) {
    for (const r of rows) {
      if (this.src.entities.some((e) => e.name_ru.toLowerCase() === r.name_ru.toLowerCase())) throw new Error("дубль");
      this.src.entities.push({ ...r, same_as: r.same_as ?? null } as TreePerson);
    }
    return rows.map((r) => r.id);
  }
  async updatePerson(_f: string, id: string, patch: PersonPatch) {
    this.src.entities = this.src.entities.map((e) => (e.id === id ? { ...e, ...patch } : e));
  }
  async linkStoryteller(stId: string, entityId: string) {
    this.src.storytellers = this.src.storytellers.map((s) => (s.id === stId ? { ...s, entity_id: entityId } : s));
  }
  async insertEdges(_f: string, rows: TreeSource["relations"]) {
    this.src.relations.push(...rows);
  }
  async deleteEdgesOf(_f: string, list: string[]) {
    this.src.relations = this.src.relations.filter((r) => !list.includes(r.from_entity_id) && !list.includes(r.to_entity_id));
  }
}

describe("правка семьи", () => {
  const setup = () => {
    const src = kim();
    const plan = planTree(src, ids());
    const repo = new MemRepo(applyPlan(src, plan));
    const ed = createTreeEditor({ repo, load: async () => applyPlan(repo.src, planTree(repo.src, ids())), newId: ids("n") });
    const model = () => {
      const p = planTree(repo.src, ids());
      return layoutTree(applyPlan(repo.src, p), p.claims);
    };
    return { repo, ed, model };
  };

  it("вписать имя отцу: на древе имя, «отец» остаётся в словаре", async () => {
    const { repo, ed, model } = setup();
    const dad = model().nodes.find((n) => n.label?.ru === "папа")!;
    await ed.update(FIXTURE_FAMILY.id, dad.id, { name: "Ким Ён Хо", birthYear: "1912", deathYear: "1980" });
    const now = model().nodes.find((n) => n.label?.ru === "папа")!;
    expect(now.name).toBe("Ким Ён Хо");
    expect(now.years).toBe("1912–1980");
    expect(repo.src.entities.find((e) => e.name_ru === "отец")?.same_as).toBe(now.id);
  });

  it("Ф1: переименование правит ту же запись; прежнее написание — скрытый псевдоним, в словаре один человек", async () => {
    const { repo, ed, model } = setup();
    const wife = model().nodes.find((n) => n.label?.ru === "жена")!;
    const before = repo.src.entities.find((e) => e.id === wife.id)!;
    const stories = before.story_ids;
    const r = await ed.update(FIXTURE_FAMILY.id, wife.id, { name: "Валя" });
    expect(r.id).toBe(wife.id); // тот же человек: связи древа и рассказы на месте
    const now = repo.src.entities.find((e) => e.id === wife.id)!;
    expect(now).toMatchObject({ name_ru: "Валя", source: "family", story_ids: stories });
    const old = repo.src.entities.find((e) => e.name_ru === before.name_ru)!;
    expect(isAlias(old)).toBe(true);
    expect(old.same_as).toBe(wife.id);
    // словарь (lib/entities list) прячет псевдонимы: по этому человеку — одна запись, «проверено семьёй» — только у неё
    const shown = repo.src.entities.filter((e) => !isAlias(e) && (e.id === wife.id || e.same_as === wife.id));
    expect(shown.map((e) => e.name_ru)).toEqual(["Валя"]);
    expect(model().nodes.find((n) => n.id === wife.id)?.name).toBe("Валя");
    // вернуть прежнее имя: псевдоним снова главная запись, рассказы — у неё, «Валя» — псевдоним
    const back = await ed.update(FIXTURE_FAMILY.id, wife.id, { name: before.name_ru });
    expect(back.id).toBe(old.id);
    expect(repo.src.entities.filter((e) => !isAlias(e) && [wife.id, old.id].includes(e.id)).map((e) => e.name_ru)).toEqual([before.name_ru]);
    expect(repo.src.entities.find((e) => e.id === old.id)?.story_ids).toEqual(stories);
  });

  it("добавить человека и поставить на место; «это один человек»", async () => {
    const { ed, model } = setup();
    const me = model().nodes.find((n) => n.isViewer)!;
    const { id } = await ed.add(FIXTURE_FAMILY.id, { name: "Ким Олег", role: "son", other: me.id, birthYear: "1965" });
    expect(model().nodes.find((n) => n.id === id)?.label?.ru).toBe("сын");
    const anna = model().others.find((o) => o.name === "Анна Петровна")!;
    await ed.place(FIXTURE_FAMILY.id, anna.id, "sister", me.id);
    expect(model().nodes.find((n) => n.id === anna.id)?.label?.ru).toBe("сестра");
    const brother = model().nodes.find((n) => n.label?.ru === "брат")!;
    await ed.merge(FIXTURE_FAMILY.id, id, brother.id);
    expect(model().nodes.some((n) => n.id === id)).toBe(false);
  });

  it("П3 (#1583): «İsmail» и «ismail» — одно лицо (турецкая семья); русские имена — как раньше", async () => {
    const { ed, model } = setup();
    const me = model().nodes.find((n) => n.isViewer)!;
    await ed.add(FIXTURE_FAMILY.id, { name: "İsmail", role: "son", other: me.id });
    await expect(ed.add(FIXTURE_FAMILY.id, { name: "ismail", role: "son", other: me.id })).rejects.toThrow(/уже есть/);
    await expect(ed.add(FIXTURE_FAMILY.id, { name: "ISMAIL", role: "son", other: me.id })).rejects.toThrow(/уже есть/);
    await ed.add(FIXTURE_FAMILY.id, { name: "Олег", role: "son", other: me.id });
    await expect(ed.add(FIXTURE_FAMILY.id, { name: "ОЛЕГ", role: "son", other: me.id })).rejects.toThrow(/уже есть/);
    // разные имена не склеиваются: «Isık» и «Işık» — разные слова (ş ≠ s)
    await ed.add(FIXTURE_FAMILY.id, { name: "Işık", role: "daughter", other: me.id });
    await ed.add(FIXTURE_FAMILY.id, { name: "Isak", role: "son", other: me.id });
  });

  it("#2087: имя стёрли — отказ, ничего не сохранено; «мама» без имени по-прежнему правится с пустым полем", async () => {
    const { repo, ed, model } = setup();
    const wife = model().nodes.find((n) => n.label?.ru === "жена")!;
    const before = structuredClone(repo.src.entities);
    for (const empty of ["", "   "]) await expect(ed.update(FIXTURE_FAMILY.id, wife.id, { name: empty, birthYear: "1943" })).rejects.toThrow("Напишите имя");
    expect(repo.src.entities).toEqual(before);
    const dad = model().nodes.find((n) => n.label?.ru === "папа")!;
    expect(dad.kinOnly).toBe(true);
    await ed.update(FIXTURE_FAMILY.id, dad.id, { name: "", birthYear: "1912" });
    expect(model().nodes.find((n) => n.id === dad.id)?.birthYear).toBe(1912);
  });

  it("неверный год — понятная ошибка", async () => {
    const { ed, model } = setup();
    const me = model().nodes.find((n) => n.isViewer)!;
    await expect(ed.update(FIXTURE_FAMILY.id, me.id, { birthYear: "19x0" })).rejects.toThrow(/год/);
  });
});

describe("страница древа в PDF", () => {
  it("демо Ким: «Наша семья» — одна страница, книга собирается", async () => {
    const src = kim();
    const plan = planTree(src, ids());
    const tree = treeForBook(layoutTree(applyPlan(src, plan), plan.claims), ["ru", "ko"]);
    expect(tree?.core.narrator.unit.some((p) => p.viewer)).toBe(true);
    expect(tree?.branches).toEqual([]);
    const voiceUrl = (id: string) => `https://kniga.example/listen/${id}`;
    const without = await renderBook({ ...DEMO_BOOK, voiceUrl });
    const withTree = await renderBook({ ...DEMO_BOOK, voiceUrl, tree });
    expect(withTree.pageCount).toBe(without.pageCount + 1);
  }, 60_000);
});

// ---------------- #277 древо 2.0 ----------------

/** Ли Нина (киоск): рассказчица, муж, дети, внучка — как после seed-fixture */
function liNina(): TreeSource {
  const byKey = new Map(FIXTURE_KIOSK_STORY_SEEDS.map((s) => [s.key, s.id]));
  return {
    familyId: FIXTURE_KIOSK_FAMILY.id,
    storytellers: [{ ...FIXTURE_KIOSK_STORYTELLER, created_at: "2026-11-20T10:00:00Z", entity_id: null }],
    chapters: FIXTURE_KIOSK_STORY_SEEDS.map((s) => ({ id: s.id, storyteller_id: FIXTURE_KIOSK_STORYTELLER.id, facts: s.facts })),
    entities: FIXTURE_KIOSK_ENTITIES.map((e, i) => ({
      id: `k${i}`,
      family_id: FIXTURE_KIOSK_FAMILY.id,
      kind: e.kind,
      name_ru: e.name_ru,
      name_ko: e.name_ko,
      description: e.description,
      story_ids: e.stories.map((k) => byKey.get(k)!).filter(Boolean),
      source: "auto",
      same_as: null,
    })),
    relations: [],
  };
}

const model = (src: TreeSource, collapse?: { open: string[] | "all" }) => {
  const plan = planTree(src, ids());
  return layoutTree(applyPlan(src, plan), plan.claims, null, collapse ? { collapse } : {});
};

/** Карточки не наезжают друг на друга и не выходят за древо; капсула — ровно вокруг пары */
function assertClean(m: TreeModel) {
  for (const a of m.nodes) {
    expect(a.x, a.name).toBeGreaterThanOrEqual(0);
    expect(a.x + CARD.w, a.name).toBeLessThanOrEqual(m.width);
    expect(a.y + CARD.h, a.name).toBeLessThanOrEqual(m.height);
    for (const b of m.nodes) {
      if (a.id >= b.id || a.y !== b.y) continue;
      expect(Math.abs(a.x - b.x), `${a.name} ↔ ${b.name}`).toBeGreaterThanOrEqual(CARD.w + CARD.couple);
    }
  }
  for (const c of m.capsules) {
    const [l, r] = c.ids.map((id) => m.nodes.find((n) => n.id === id)!);
    expect(r!.x - l!.x).toBe(CARD.w + CARD.couple);
    expect(c.x).toBe(l!.x - CARD.capsule);
  }
}

describe("#277 раскладка 2.0", () => {
  it("Ким: рассказчик и жена — одна капсула, капсула в фокусе; родители парой над ними", () => {
    const m = model(kim());
    assertClean(m);
    const me = m.nodes.find((n) => n.isViewer)!;
    const wife = m.nodes.find((n) => n.label?.ru === "жена")!;
    expect(m.capsules.some((c) => c.ids.includes(me.id) && c.ids.includes(wife.id))).toBe(true);
    expect(m.focus).toMatchObject({ y: me.y - CARD.capsule, w: CARD.w * 2 + CARD.couple + CARD.capsule * 2 });
    // ⌖ на 390 px: капсула пары (278 px) влезает целиком — супруга не за краем экрана
    expect(m.focus!.w).toBeLessThanOrEqual(390 - 24);
    expect(m.rows.map((r) => r.rel)).toEqual([-1, 0]);
    expect(m.lines.filter((l) => l.kind === "child")).toHaveLength(1);
  });

  it("Ли Нина: рассказчица с мужем, дети и внучка — ряды от −2 до +2, без наложений", () => {
    const m = model(liNina());
    assertClean(m);
    expect(m.nodes.find((n) => n.isViewer)?.name).toBe(FIXTURE_KIOSK_STORYTELLER.name);
    expect(m.rows.map((r) => r.rel)).toEqual([-2, -1, 0, 1, 2]);
  });

  it("40 человек: ветки двоюродных свёрнуты («+ ещё»), прямая линия видна; «все» — без свёртки", () => {
    const src = bigFamily();
    const full = model(src);
    expect(full.nodes.length + full.others.length).toBe(40);
    assertClean(full);
    const m = model(src, { open: [] });
    assertClean(m);
    expect(full.nodes.length).toBeGreaterThan(COLLAPSE_AT);
    expect(m.chips.length).toBeGreaterThan(0);
    expect(m.nodes.length + m.hidden.length).toBe(full.nodes.length);
    expect(m.chips.reduce((a, c) => a + c.count, 0)).toBe(m.hidden.length);
    const names = m.nodes.map((n) => n.name);
    for (const must of ["Цой Валентин Владиславович", "Ким Елизавета Александровна", "Цой Владислав Константинович", "Ахметжанова Гульжахан", "Ли Алиса", "Цой Наталья Владиславовна"]) {
      expect(names, must).toContain(must);
    }
    expect(m.hidden.map((n) => n.name)).toContain("Пак Ольга Евгеньевна"); // двоюродная — в ветке тёти
    // развернуть ветку тёти: её дети на древе, чипа у неё больше нет
    const aunt = m.nodes.find((n) => n.name === "Цой Александра Константиновна")!;
    const opened = model(src, { open: [aunt.id] });
    expect(opened.nodes.map((n) => n.name)).toContain("Пак Ольга Евгеньевна");
    expect(opened.chips.some((c) => c.owner === aunt.id)).toBe(false);
    expect(model(src, { open: "all" }).chips).toEqual([]);
    // подписи дальней родни — словами, без «родня»
    const label = (name: string) => full.nodes.find((n) => n.name === name)?.label?.ru;
    expect(label("Хегай Андрей Николаевич")).toBe("муж сестры");
    expect(label("Пак Ирина Сергеевна")).toBe("двоюродная племянница");
    expect(label("Хегай Арина Артёмовна")).toBe("внучатая племянница");
  });

  it("Р1а: братья без родителей — в одном ряду, соединены линией «брат», без наложений; ряда родителей нет", () => {
    for (const made of ["story", "family"] as const) {
      const m = model(brothersFamily("grandfather", made));
      assertClean(m);
      const me = m.nodes.find((n) => n.isViewer)!;
      const brother = m.nodes.find((n) => n.name === "Тян Платон")!;
      expect([brother.label?.ru, brother.loose, brother.y]).toEqual(["брат", false, me.y]);
      expect(m.lines.filter((l) => l.kind === "sibling")).toHaveLength(1);
      expect(m.rows.map((r) => r.rel)).toEqual([0, 1, 2]);
    }
  });

  it("Р1а: оба брата — рассказчики одной семьи: подписи от того, чью книгу смотрят", () => {
    const src = brothersFamily("together", "family");
    const from = (storyteller: string) => {
      const plan = planTree(src, ids());
      const m = layoutTree(applyPlan(src, plan), plan.claims, storyteller);
      assertClean(m);
      return Object.fromEntries(m.nodes.map((n) => [n.name, n.label?.ru]));
    };
    expect(from(BROTHERS_STORYTELLER_ID.grandfather)).toMatchObject({ "Тян Платон": "брат", "Тян Станислав": "племянник", "Тян Виталий": "сын", "Огай Матвей": "родня" });
    expect(from(BROTHERS_STORYTELLER_ID.brother)).toMatchObject({ "Тян Герасим": "брат", "Тян Станислав": "сын", "Тян Виталий": "племянник", "Огай Матвей": "тесть" });
  });

  it("подписи рядов: RU + корейский / казахский по языкам книги", () => {
    expect(rowTitle(-2, "ko")).toEqual({ ru: "Бабушки и дедушки", second: "조부모", lang: "ko" });
    expect(rowTitle(-1, "kk")).toEqual({ ru: "Родители", second: "Ата-ана", lang: "kk" });
    expect(rowTitle(0, "ko", true)).toEqual({ ru: "Рассказчица и семья", second: null, lang: null });
    expect(rowTitle(2, null)?.ru).toBe("Внуки");
    expect(rowTitle(null, "ko")).toBeNull();
  });
});

describe("#415 древо в книге: ядро + ветви + лесенка", () => {
  it("40 человек: ядро на одну страницу, ветвь у дочери с правнучкой, лесенка по отцу", async () => {
    const big = treeForBook(model(bigFamily()), ["ru", "kk"])!;
    const core = big.core;
    expect(core.rows.map((r) => r.title)).toEqual(["Бабушки и дедушки", "Родители"]);
    expect(core.rows.map((r) => r.second)).toEqual(["Ата-әже", "Ата-ана"]);
    expect(core.rows.every((r) => r.units.flat().length <= 4)).toBe(true);
    expect(core.narrator.unit.map((p) => p.name)).toEqual(["Цой Валентин Владиславович", "Ким Елизавета Александровна"]);
    expect(core.narrator.siblings).toEqual(["Цой Наталья Владиславовна", "Цой Игорь Владиславович"]);
    const kids = core.children!.list;
    expect(kids.map((k) => k.unit.map((p) => p.name)[0])).toEqual(["Ли Максим Олегович", "Цой Константин Валентинович"]);
    expect(kids[0]!.grandchildren).toEqual(["Ли София Максимовна", "Ли Даниил Максимович"]);
    expect(kids.flatMap((k) => k.unit).every((p) => p.nameKo === null)).toBe(true); // RU + KZ — без корейских имён
    // правнучка Алиса → своя страница «Ветвь Цой Анастасия…»
    expect(big.branches.map((b) => b.name)).toEqual(["Цой Анастасия Валентиновна"]);
    expect(kids[0]!.branch).toBe(big.branches[0]!.key);
    expect(big.branches[0]!.rows.map((r) => r.title)).toEqual(["Дети", "Внуки", "Правнуки"]);
    expect(big.ladder?.names).toEqual(["Цой Николай Петрович", "Цой Константин Николаевич", "Цой Владислав Константинович", "Цой Валентин Владиславович"]);
    expect(big.ladder?.second).toBe("Жеті ата");

    const voiceUrl = (id: string) => `https://kniga.example/listen/${id}`;
    const without = await renderBook({ ...DEMO_BOOK, voiceUrl });
    const withTree = await renderBook({ ...DEMO_BOOK, voiceUrl, tree: treeForBook(model(bigFamily()), ["ru", "ko"]) });
    expect(withTree.pageCount).toBe(without.pageCount + 2); // ядро (+ лесенка на ней же) и одна ветвь
    expect(withTree.missingKorean).toEqual([]);
  }, 60_000);
});

describe("чат U (флаг name_spelling): новое имя человека древа — замена при показе", () => {
  const setup = () => {
    const src = kim();
    const plan = planTree(src, ids());
    const repo = new MemRepo(applyPlan(src, plan));
    const saved: unknown[] = [];
    const ed = createTreeEditor({
      repo,
      load: async () => applyPlan(repo.src, planTree(repo.src, ids())),
      newId: ids("n"),
      recordSpelling: async (_f, row) => (saved.push(row), true),
    });
    const model = () => {
      const p = planTree(repo.src, ids());
      return layoutTree(applyPlan(repo.src, p), p.claims);
    };
    return { ed, model, saved };
  };

  it("«Валентина» → «Валентина Ким» и корейское: замена сохранена, ответ spelled", async () => {
    const { ed, model, saved } = setup();
    const wife = model().nodes.find((n) => n.label?.ru === "жена")!;
    const r = await ed.update(FIXTURE_FAMILY.id, wife.id, { name: "Валентина Ким", nameKo: "발렌티나 김" });
    expect(r.spelled).toBe(true);
    expect(saved).toEqual([{ from_ru: "Валентина", to_ru: "Валентина Ким", from_ko: "발렌티나", to_ko: "발렌티나 김", entity_id: r.id, source: "tree" }]);
  });

  it("имя вместо роли («отец» → «Ким Ён Хо») и правка лет — замены нет", async () => {
    const { ed, model, saved } = setup();
    const dad = model().nodes.find((n) => n.label?.ru === "папа")!;
    expect((await ed.update(FIXTURE_FAMILY.id, dad.id, { name: "Ким Ён Хо" })).spelled).toBeUndefined();
    const wife = model().nodes.find((n) => n.label?.ru === "жена")!;
    expect((await ed.update(FIXTURE_FAMILY.id, wife.id, { birthYear: "1943" })).spelled).toBeUndefined();
    expect(saved).toEqual([]);
  });
});
