// Р3а: слой «семья» на вымышленных семьях (docs/v3/ROD.md §7, случаи 1, 2, 5, 6, 16; §3.2, §3.5, §3.6).
import { describe, expect, it } from "vitest";
import type { LinkRow } from "@/lib/db/links/store";
import { applyPlan, planTree, type TreeSource } from "./build";
import { bigFamily } from "./fixtures/big-family";
import { brothersFamily, type BrothersMade } from "./fixtures/brothers";
import { kazakhFamily, kimFamily, liFamily } from "./fixtures/from-chapters";
import { generationsFamily } from "./fixtures/generations";
import { KIN_LANGS, kinFamily } from "./fixtures/kin-phrases";
import { manyPeople } from "./fixtures/many-people";
import { coupleBook, uncleBook } from "./fixtures/rod-books";
import { namesakeBooks, whoIs } from "./fixtures/namesakes";
import { bookId, ownBook, personOf, withOwnIds, type BookKey } from "./fixtures/two-books";
import { assembleFamily, layerBook, linkedPeople, onlyBooks, settle, type FamilyLayer, type LayerBook, type PersonRef } from "./layers";
import { ASK_FROM } from "./match";

/** Книга с записанными людьми — как после loadTree(write) */
const saved = (src: TreeSource): TreeSource => applyPlan(src, planTree(src));
const book = (src: TreeSource): LayerBook => layerBook(saved(src));
const own = (key: BookKey) => book(ownBook(key));
const link = (a: PersonRef, b: PersonRef, patch: Partial<LinkRow> = {}): LinkRow => ({ family_a: a.familyId, person_a: a.personId, family_b: b.familyId, person_b: b.personId, origin: "manual", state: "active", created_at: "2026-12-10T00:00:00Z", ...patch });
const at = (key: BookKey, person: string): PersonRef => ({ familyId: bookId(key), personId: personOf(key, person) });
const all = (l: FamilyLayer) => [...l.model.nodes, ...l.model.hidden, ...l.model.others];
const names = (l: FamilyLayer) => all(l).map((n) => n.name).sort();
const byName = (b: LayerBook, part: string): PersonRef => {
  const m = [...b.members.values()].find((x) => x.node.name.includes(part))!;
  return { familyId: b.familyId, personId: m.id };
};
/** Каждый человек — ровно одна карточка, и у каждой линии есть обе карточки */
const sound = (l: FamilyLayer) => {
  const ids = all(l).map((n) => n.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(Object.keys(l.cards).sort()).toEqual([...ids].sort());
  for (const e of l.model.edges) for (const id of [e.from_entity_id, e.to_entity_id]) expect(ids).toContain(id);
  for (const n of l.model.nodes) expect(Number.isFinite(n.x) && Number.isFinite(n.y)).toBe(true);
};

describe("случай 1: бабушка и дедушка — две книги одного владельца", () => {
  const books = [own("grandmother"), own("grandfather")];
  const settled = settle(books, []);

  it("супруги связались сами (правило Б), сын и внуки — по правилу В; дочь без года и фамилии — нет", () => {
    const pairs = settled.auto.map(([a, b]) => [a.personId, b.personId].sort());
    const want = (x: string, y: string) => [personOf("grandmother", x), personOf("grandfather", y)].sort();
    expect(pairs).toContainEqual(want("me", "wife"));
    expect(pairs).toContainEqual(want("husband", "me"));
    expect(pairs).toContainEqual(want("son", "son"));
    // у внуков связан только один родитель — это вопрос, а не связь
    expect(pairs).toHaveLength(3);
  });

  it("внуки и дочь — вопросом «Это один человек?»", () => {
    expect(settled.questions.map((q) => [q.a.name, q.b.name].sort())).toEqual([
      ["Глеб Лоскутов", "Лоскутов Глеб"],
      ["Злата Лоскутова", "Лоскутова Злата"],
      ["Римма", "Римма Сафонова"],
    ]);
    expect(settled.questions.every((q) => q.why === "relative" && q.points >= 5)).toBe(true);
  });

  const yes = [...settled.links, ...settled.questions.map((q) => link(q.a, q.b))];

  it.each(["grandmother", "grandfather"] as const)("открыта книга %s: одно древо, каждый по одному разу, у обоих «есть книга»", (key) => {
    const l = assembleFamily(books, yes, { openFamilyId: bookId(key) })!;
    sound(l);
    expect(l.apart).toEqual([]);
    const narrators = l.model.nodes.filter((n) => n.storytellerId);
    expect(narrators).toHaveLength(2);
    expect(l.model.couples).toContainEqual(expect.arrayContaining(narrators.map((n) => n.id)));
    expect(all(l).filter((n) => /Глеб/.test(n.name))).toHaveLength(1);
    expect(all(l).filter((n) => /Игорь/.test(n.name))).toHaveLength(1);
    expect(l.cards[narrators[0]!.id]!.books).toHaveLength(2);
    // смотрящий — рассказчик открытой книги, и подписи от него
    expect(l.model.nodes.find((n) => n.isViewer)!.id).toBe(personOf(key, "me"));
    expect(all(l).find((n) => /Глеб/.test(n.name))!.label?.ru).toBe("внук");
  });

  it("открыта книга бабушки: её мама видна, линия мужа свёрнута числом — без имён", () => {
    const l = assembleFamily(books, yes, { openFamilyId: bookId("grandmother") })!;
    expect(names(l).join()).toContain("Аграфена");
    expect(l.branches).toEqual([{ gate: personOf("grandmother", "husband"), count: 3, distance: 1 }]);
    expect(JSON.stringify(l)).not.toMatch(/Кузьма|Аким|Савва/);
    for (const key of ["father", "brother", "nephew"]) expect(JSON.stringify(l)).not.toContain(personOf("grandfather", key));

    const open = assembleFamily(books, yes, { openFamilyId: bookId("grandmother"), opened: [personOf("grandmother", "husband")] })!;
    sound(open);
    expect(open.branches).toEqual([]);
    expect(open.opened).toEqual([personOf("grandmother", "husband")]);
    expect(names(open)).toEqual(expect.arrayContaining(["Кузьма Лоскутов", "Лоскутов Аким", "Лоскутов Савва"]));
    expect(open.cards[personOf("grandfather", "father")]).toMatchObject({ from: bookId("grandfather"), distance: 1 });
  });
});

describe("случай 2: мамины и папины родители", () => {
  const books = [own("mother-side"), own("father-side")];
  const stored = [link(at("mother-side", "son-in-law"), at("father-side", "son")), link(at("mother-side", "daughter"), at("father-side", "daughter-in-law"))];

  it("сами по себе книги не связываются и вопросов нет: рассказчики друг в друге не названы", () => {
    expect(settle(books, [])).toMatchObject({ auto: [], questions: [] });
    expect(assembleFamily(books, [], { openFamilyId: bookId("mother-side") })!.apart).toEqual([bookId("father-side")]);
  });

  it("связали родителей — внук связался сам; линия папы свёрнута: «Ещё 6 человек»", () => {
    const { links, auto } = settle(books, stored);
    expect(auto).toEqual([[at("mother-side", "grandson"), at("father-side", "grandson")]]);
    const l = assembleFamily(books, links, { openFamilyId: bookId("mother-side") })!;
    sound(l);
    expect(l.branches).toEqual([{ gate: personOf("mother-side", "son-in-law"), count: 6, distance: 1 }]);
    expect(names(l)).toEqual(["Зоя Мельник", "Мельник Тарас", "Орлов Денис", "Орлов Марк", "Орлова Ксения"]);
    const back = assembleFamily(books, links, { openFamilyId: bookId("father-side") })!;
    expect(back.branches).toEqual([{ gate: personOf("father-side", "daughter-in-law"), count: 2, distance: 1 }]);
  });
});

describe("случай 5: три написания и разные годы", () => {
  const books = [own("grandmother"), own("grandfather")];
  const { links } = settle(books, []);

  it("одна карточка: написание открытой книги, остальные — «В других книгах», годы — если расходятся", () => {
    const g = ownBook("grandmother");
    g.entities.find((e) => e.id === personOf("grandmother", "husband"))!.birth_year = 1937;
    const l = assembleFamily([book(g), books[1]!], links, { openFamilyId: bookId("grandmother") })!;
    const card = l.cards[personOf("grandmother", "husband")]!;
    expect(l.model.nodes.find((n) => n.id === card.id)).toMatchObject({ name: "Лоскутов Фёдор Кузьмич", birthYear: 1937 });
    expect(card).toMatchObject({ otherNames: ["Фёдор Лоскутов"], birthYears: [1937, 1938], deathYears: [], from: null });
  });

  it("нет в открытой книге — главное написание из книги, где он рассказчик", () => {
    const third = own("stranger");
    const chain = [...links, link(at("grandmother", "daughter"), at("stranger", "me"))];
    const l = assembleFamily([third, ...books], chain, { openFamilyId: bookId("stranger"), opened: "all" })!;
    sound(l);
    const father = all(l).find((n) => /Фёдор Лоск|Лоскутов Фёдор/.test(n.name))!;
    expect(father.name).toBe("Фёдор Лоскутов");
    expect(l.cards[father.id]).toMatchObject({ from: bookId("grandfather"), otherNames: ["Лоскутов Фёдор Кузьмич"] });
  });

  it("чего нет в открытой книге — год, фото, место — берётся из другой; описание и главы отдельно", () => {
    const h = ownBook("grandfather");
    const he = h.entities.find((e) => e.id === personOf("grandfather", "me"))!;
    he.photo_url = "x/photo.jpg";
    he.description = "Печник";
    const l = assembleFamily([books[0]!, book(h)], links, { openFamilyId: bookId("grandmother") })!;
    const node = l.model.nodes.find((n) => n.id === personOf("grandmother", "husband"))!;
    expect(node).toMatchObject({ photo: "x/photo.jpg", ownPhoto: false });
    expect(l.cards[node.id]!.about).toEqual([{ familyId: bookId("grandfather"), text: "Печник" }]);
  });
});

describe("случай 6: соединили, потом разъединили", () => {
  const books = [own("grandmother"), own("grandfather")];
  const before = JSON.stringify(books.map((b) => b.source));
  const auto = settle(books, []).links;

  it("снова два человека, автосвязь не возвращается, данные книг не менялись", () => {
    const rejected = auto.map((l) => ({ ...l, state: "rejected" as const }));
    const again = settle(books, rejected);
    expect(again.auto).toEqual([]);
    expect(linkedPeople(books, again.links)).toEqual([]);
    // отказали и в супругах — про них больше не спрашиваем
    const pairs = again.questions.map((q) => [q.a.personId, q.b.personId].sort().join());
    for (const l of rejected) expect(pairs).not.toContain([l.person_a, l.person_b].sort().join());
    expect(JSON.stringify(books.map((b) => b.source))).toBe(before);
  });

  it("руками вернуть можно: решение владельца важнее", () => {
    const back = auto.map((l) => ({ ...l, origin: "manual" as const }));
    expect(linkedPeople(books, back)).toHaveLength(3);
  });

  it("двух людей одной книги скрепки не склеят, даже через третью книгу", () => {
    const third = own("stranger");
    const bad = [link(at("grandmother", "son"), at("stranger", "son")), link(at("grandmother", "grandson"), at("stranger", "son"), { created_at: "2026-12-11T00:00:00Z" })];
    const groups = linkedPeople([...books, third], bad);
    expect(groups).toHaveLength(1);
    expect(groups[0]!.map((p) => p.personId)).toContain(personOf("grandmother", "son"));
  });
});

describe("случай 16: дедушка и его брат, родителей в древе нет ни у одного", () => {
  const pair = (made: BrothersMade) => [book(withOwnIds(brothersFamily("grandfather", made), 1)), book(withOwnIds(brothersFamily("brother", made), 2))] as const;

  it("годы вписаны — вопрос о рассказчике (не связь); «Нет, разные» — не возвращается", () => {
    const books = pair("family");
    const s = settle(books, []);
    expect(s.auto).toEqual([]);
    expect(s.questions.map((q) => [q.why, [q.a.name, q.b.name].sort().join(), q.points])).toEqual([
      ["narrator", "Тян Герасим,Тян Герасим", 6],
      ["narrator", "Тян Платон,Тян Платон", 6],
    ]);
    const no = s.questions.map((q) => link(q.a, q.b, { state: "rejected" }));
    expect(settle(books, no)).toMatchObject({ auto: [], questions: [] });
  });

  it("И4: брат назван полным именем без года — 4 балла, но спрашиваем; связи нет; «Нет, разные» — не возвращается", () => {
    const books = pair("story");
    const s = settle(books, []);
    expect(s.auto).toEqual([]);
    expect(s.questions.map((q) => [q.why, [q.a.name, q.b.name].sort().join(), q.points])).toEqual([
      ["narrator", "Тян Герасим,Тян Герасим", 4],
      ["narrator", "Тян Платон,Тян Платон", 4],
    ]);
    expect(settle(books, s.questions.map((q) => link(q.a, q.b, { state: "rejected" })))).toMatchObject({ auto: [], questions: [] });
  });

  it.each(["story", "family"] as const)("связали (%s) — брат и вся его ветвь раскрыты, родня его жены — числом", (made) => {
    const [g, b] = pair(made);
    const links = [link(byName(g, "Платон"), byName(b, "Платон")), link(byName(g, "Герасим"), byName(b, "Герасим"))];
    const l = assembleFamily([g, b], links, { openFamilyId: g.familyId })!;
    sound(l);
    expect(names(l)).toEqual(expect.arrayContaining(["Тян Платон", "Огай Нелли", "Тян Станислав", "Цой Маргарита", "Тян Данияр", "Тян Камила", "Цой Родион"]));
    expect(JSON.stringify(l)).not.toMatch(/Матвей|Софья|Эдуард|Инна/);
    // из глав: тесть и тёща (шурин без kin_phrases — «Ещё в рассказах», в древо семьи не идёт); руками — ещё брат и племянница
    expect(l.branches).toEqual([{ gate: byName(b, "Нелли").personId, count: made === "family" ? 4 : 2, distance: 1 }]);
    for (const n of l.model.nodes) expect(l.cards[n.id]!.distance).toBe(0);
    // неизвестных родителей не рисуем
    expect(l.model.nodes.some((n) => /родител/i.test(n.name))).toBe(false);
    const back = assembleFamily([g, b], links, { openFamilyId: b.familyId })!;
    sound(back);
    expect(names(back)).toEqual(expect.arrayContaining(["Тян Виталий", "Тян Артём", "Ни Кирилл"]));
  });
});

describe("правило Б — только взаимно", () => {
  const without = (key: BookKey, drop: string) => {
    const s = ownBook(key);
    const id = personOf(key, drop);
    return book({ ...s, relations: s.relations.filter((r) => r.kind !== "spouse" || (r.from_entity_id !== id && r.to_entity_id !== id)) });
  };
  it("назвал только один — связи нет, но спросим: рассказчик назван в другой книге", () => {
    const s = settle([own("grandmother"), without("grandfather", "wife")], []);
    expect(s.auto).toEqual([]);
    expect(s.questions.length).toBeGreaterThan(0);
  });
  it("имена разошлись — связи нет", () => {
    const g = ownBook("grandfather");
    g.entities.find((e) => e.id === personOf("grandfather", "wife"))!.name_ru = "Лоскутова Раиса";
    expect(settle([own("grandmother"), book(g)], []).auto).toEqual([]);
  });
  it("год рождения расходится больше чем на 10 — связи нет", () => {
    const g = ownBook("grandfather");
    g.entities.find((e) => e.id === personOf("grandfather", "wife"))!.birth_year = 1960;
    expect(settle([own("grandmother"), book(g)], []).auto).toEqual([]);
  });
  it("подходят две книги сразу — не угадываем", () => {
    const twin = book(withOwnIds(ownBook("grandfather"), 7));
    const s = settle([own("grandmother"), own("grandfather"), twin], []);
    const spouse = s.auto.filter(([a, b]) => [a, b].some((x) => x.personId === personOf("grandmother", "husband")));
    expect(spouse).toEqual([]);
  });
});

describe("СТОП-условие: ложной автосвязи нет ни в одной вымышленной семье", () => {
  const flags: Partial<TreeSource>[] = [{}, { kin: true }, { ordered: true }, { kin: true, ordered: true }];
  const families = (patch: Partial<TreeSource>, change: (s: TreeSource) => TreeSource = (s) => s): LayerBook[] => {
    const list: TreeSource[] = [
      bigFamily(), kimFamily(), liFamily(), kazakhFamily(), manyPeople(60),
      generationsFamily(7),
      brothersFamily("grandfather", "family"), brothersFamily("brother", "family"),
      ...KIN_LANGS.map((l) => kinFamily(l)),
      ownBook("mother-side"), ownBook("father-side"), ownBook("stranger"), ownBook("grandmother"),
    ];
    return list.map((s, i) => book(withOwnIds(change({ ...s, ...patch }), 0x100 + i)));
  };
  /** В книгах вписан только год рассказчика — худший случай для вопросов без года */
  const noYears = (s: TreeSource): TreeSource => {
    const me = new Set(s.storytellers.map((t) => t.entity_id));
    return { ...s, entities: s.entities.map((e) => (me.has(e.id) ? e : { ...e, birth_year: null })) };
  };
  it.each(flags)("флаги древа %o: книги разных семей вместе — ни одной автосвязи", (patch) => {
    const books = families(patch);
    const s = settle(books, []);
    expect(s.auto).toEqual([]);
    // вопросы — только там, где это правда один человек: два брата; остальное — ложные вопросы
    const real = s.questions.filter((q) => /Тян (Платон|Герасим)/.test(q.a.name));
    expect(real).toHaveLength(2);
    const lies = s.questions.filter((q) => !real.includes(q)).map((q) => `${q.a.name} / ${q.b.name}: ${q.points}`);
    expect(lies).toEqual([]);
  });
  it.each(flags)("И4, флаги древа %o: годы стёрты у всех, кроме рассказчиков, — два верных вопроса, ложных нет", (patch) => {
    const s = settle(families(patch, noYears), []);
    expect(s.auto).toEqual([]);
    expect(s.questions.map((q) => [q.a.name, q.b.name, q.points])).toEqual([["Тян Герасим", "Тян Герасим", 4], ["Тян Платон", "Тян Платон", 4]]);
  });
  it("слой от порядка книг и строк базы не зависит", () => {
    const books = families({});
    const a = settle(books, []);
    const b = settle([...books].reverse(), []);
    expect(b.questions.map((q) => q.points)).toEqual(a.questions.map((q) => q.points));
    const [g, h] = [own("grandmother"), own("grandfather")];
    const l = settle([g, h], []).links;
    expect(assembleFamily([h, g], [...l].reverse(), { openFamilyId: g.familyId })).toEqual(assembleFamily([g, h], l, { openFamilyId: g.familyId }));
  });
});

// И4: рассказчик назван в другой книге полным именем, но без года. Числа этих тестов — в ROD.md §3.5.
describe("И4: книги с тёзками — сколько вопросов верных и сколько ложных", () => {
  const books = namesakeBooks().map(book);
  const { auto, questions } = settle(books, []);
  const kinds = (list: typeof questions) => {
    const right = list.filter((q) => whoIs(q.a.personId) === whoIs(q.b.personId));
    return { right: right.length, wrong: list.filter((q) => !right.includes(q)).map((q) => [whoIs(q.a.personId), whoIs(q.b.personId)].sort().join(" ≠ ")) };
  };
  /** Рассказчик и он же в чужой книге — столько вопросов нужно на самом деле */
  const real = books.flatMap((b) => [...b.members.values()].filter((m) => m.node.storytellerId).flatMap((n) => books.filter((o) => o !== b).flatMap((o) => [...o.members.values()].filter((m) => whoIs(m.id) === whoIs(n.id)))));

  it("было (порог 5 баллов): ни одного вопроса; стало: 5 верных из 6 и 1 ложный — полная тёзка", () => {
    expect(auto).toEqual([]);
    expect(real).toHaveLength(6);
    expect(kinds(questions.filter((q) => q.points >= ASK_FROM))).toEqual({ right: 0, wrong: [] });
    // шестой — «Цой Нина» и «Пак Нина»: фамилия после замужества другая, это не полное имя
    expect(kinds(questions)).toEqual({ right: 5, wrong: ["anna ≠ anna-sister"] });
    expect(questions.every((q) => q.why === "narrator" && q.points === 4)).toBe(true);
  });

  it("только имя, имя с отчеством, «Чер Су» без фамилии — не спрашиваем", () => {
    const named = questions.flatMap((q) => [whoIs(q.a.personId), whoIs(q.b.personId)]).join();
    expect(named).not.toMatch(/vera|maria|cher-su/);
  });

  it("внук и племянник, названные в честь деда, моложе своих родителей — о них не спрашиваем", () => {
    expect(questions.flatMap((q) => [whoIs(q.a.personId), whoIs(q.b.personId)])).not.toContain("zahar-nephew");
    // рассказчик — сам внук: его дед-тёзка в другой книге старше собственного сына
    const young = namesakeBooks().filter((_, i) => i < 2);
    young[1]!.storytellers[0]!.birth_year = 1990;
    young[1]!.storytellers[0]!.name = "Рогов Захар";
    young[1]!.entities[0]!.name_ru = "Рогов Захар";
    young[1]!.entities[0]!.birth_year = 1990;
    young[1]!.entities = young[1]!.entities.slice(0, 1);
    young[1]!.relations = [];
    young[0]!.storytellers[0]!.birth_year = null;
    young[0]!.entities[0]!.birth_year = null;
    const asked = settle(young.map(book), []).questions.map((q) => [q.a.personId, q.b.personId].map(whoIs).join());
    expect(asked).toEqual(["stepan,zahar-grandson"]);
  });

  it("«Нет, разные» и «Да, один» закрывают вопрос; связь появляется только после «Да»", () => {
    const wrong = questions.find((q) => whoIs(q.a.personId) !== whoIs(q.b.personId))!;
    const s = settle(books, [link(wrong.a, wrong.b, { state: "rejected" })]);
    expect(s.auto).toEqual([]);
    expect(kinds(s.questions)).toEqual({ right: 5, wrong: [] });
  });
});

describe("слой поверх одной книги", () => {
  it.each([["big", bigFamily], ["kazakh", kazakhFamily], ["kim", kimFamily], ["gen7", () => generationsFamily(7)], ["brothers", () => brothersFamily("grandfather", "story")]] as const)("%s: одна книга — то же древо, что и без слоя", (_, make) => {
    for (const patch of [{}, { kin: true, ordered: true }]) {
      const b = book({ ...make(), ...patch });
      const l = assembleFamily([b], [], { openFamilyId: b.familyId })!;
      sound(l);
      expect(l.branches).toEqual([]);
      expect(all(l).map((n) => [n.id, n.name, n.label?.ru ?? null, n.years]).sort()).toEqual([...b.model.nodes, ...b.model.others].map((n) => [n.id, n.name, n.label?.ru ?? null, n.years]).sort());
      expect(l.model.width).toBe(b.model.width);
    }
  });
});

describe("Р3б: onlyBooks — человеку открыта часть книг семьи", () => {
  const books = [own("grandmother"), own("grandfather"), own("stranger")];
  const links = [link(at("grandmother", "grandson"), at("grandfather", "grandson")), link(at("grandfather", "grandson"), at("stranger", "son"))];
  const only = (...keys: BookKey[]) => onlyBooks(books, links, new Set(keys.map(bookId)));

  it("открыты все — число 0, связи прежние", () => {
    const o = only("grandmother", "grandfather", "stranger");
    expect(o.elsewhere).toBe(0);
    expect(linkedPeople(o.books, o.links)).toEqual(linkedPeople(books, links));
  });

  it("один человек в двух закрытых книгах — один; кто есть в открытой — не считается", () => {
    // дедушка: 9 человек, чужая: 3; внук — один и тот же, он есть в открытой книге
    expect(only("grandmother").elsewhere).toBe(9 - 1 + 3 - 1);
    // открыта третья: бабушка 7, дедушка 9; внук есть в открытой
    expect(only("stranger").elsewhere).toBe(7 - 1 + 9 - 1);
    expect(onlyBooks(books, [link(at("grandmother", "son"), at("grandfather", "son"))], new Set([bookId("stranger")])).elsewhere).toBe(7 + 9 - 1);
  });

  it("связь через закрытую книгу остаётся, а сама закрытая книга в ответе не названа", () => {
    const o = only("grandmother", "stranger");
    expect(o.links).toHaveLength(1);
    expect(JSON.stringify(o.links)).not.toContain(bookId("grandfather"));
    expect(linkedPeople(o.books, o.links)[0]!.map((p) => p.familyId).sort()).toEqual([bookId("grandmother"), bookId("stranger")].sort());
  });
});

describe("#1938: слой «семья» — мама записана в двух книгах, а «Это один человек?» ещё без ответа", () => {
  const uncle = uncleBook();
  const couple = coupleBook();
  const books = [book(uncle.src), book(couple.src)];
  const pair = (key: "father" | "mother", patch: Partial<LinkRow> = {}) => link({ familyId: uncle.familyId, personId: uncle.id(key) }, { familyId: couple.familyId, personId: couple.id(key) }, patch);
  const second = (links: LinkRow[]) => all(assembleFamily(books, links, { openFamilyId: uncle.familyId, opened: "all" })!).find((n) => n.name === "Вера Югай")?.label?.ru;

  it("вторая карточка — «родня»; ответили «Нет, разные люди» — «жена отца»; «Да» — одна карточка", () => {
    expect(second([pair("father")])).toBe("родня");
    expect(second([pair("father"), pair("mother", { state: "rejected" })])).toBe("жена отца");
    expect(second([pair("father"), pair("mother")])).toBeUndefined();
  });
});
