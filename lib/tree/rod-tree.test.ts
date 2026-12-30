// Р5б (флаг rod_v1, docs/v3/ROD.md §3.3, §3.4, §3.6, §7): что Род видит из чужой книги — без базы. Главное здесь — «что не утекает»:
// описания, фото, места, главы, год ребёнка, скрытые — на всех сочетаниях настроек показа.
import { describe, expect, it } from "vitest";
import { CHILDREN_RULES, LIVING_RULES, parseRules, STRICTEST, type DisplayRules } from "@/lib/rod/rules";
import type { RodKinClaim, RodLink, RodMode } from "@/lib/types";
import { applyPlan, planTree, type TreeSource } from "./build";
import { brothersFamily } from "./fixtures/brothers";
import { coupleBook, inlawBook, rodBook, SECRET, uncleBook, type RodTestBook } from "./fixtures/rod-books";
import { withOwnIds } from "./fixtures/two-books";
import { layerBook, type LayerBook } from "./layers";
import { ancestorLine, projectBook, rodLine, type Projection } from "./project";
import { answerKin, assembleRod, type RodTree } from "./rod-tree";

const ALL: DisplayRules = { living: "all", children: "name" };
const now = new Date("2027-01-10T09:00:00Z");
const open = (src: TreeSource): LayerBook => layerBook(applyPlan(src, planTree(src)));
const project = (src: TreeSource, p: Partial<Projection> = {}) =>
  projectBook(open(src), { rules: ALL, now, hidden: new Set(), deceased: new Set(), consented: new Set(), hideChildren: false, mode: "all", anchors: [], ...p });

let n = 0;
const link = (a: [string, string], b: [string, string], state: RodLink["state"] = "active"): RodLink => ({
  id: `l${++n}`, rod_id: "rod", family_a: a[0], person_a: a[1], family_b: b[0], person_b: b[1], origin: "manual", state, proposed_family: null, created_by: null, confirmed_by: null, created_at: `2027-01-01T00:00:${String(n % 60).padStart(2, "0")}Z`,
});
const same = (a: RodTestBook, x: string, b: RodTestBook, y: string, state?: RodLink["state"]) => link([a.familyId, a.id(x)], [b.familyId, b.id(y)], state);
const claim = (from: RodTestBook, to: RodTestBook, person: string, kin: string): RodKinClaim => ({ id: `c${++n}`, rod_id: "rod", family_id: from.familyId, storyteller_id: from.storyteller, target_family: to.familyId, target_person: to.id(person), kin, created_by: null, created_at: "2027-01-01T00:00:00Z" });

const parts = (t: RodTree) => [t, ...t.islands];
const nodes = (t: RodTree) => parts(t).flatMap((p) => [...p.model.nodes, ...p.model.hidden, ...p.model.others]);
const names = (t: RodTree) => nodes(t).map((x) => x.name).sort();
const node = (t: RodTree, name: string) => nodes(t).find((x) => x.name === name || x.realName === name);
const has = (t: unknown, text: string) => JSON.stringify(t).includes(text);

interface View { mode?: RodMode; rules?: DisplayRules; hidden?: string[]; deceased?: string[]; consented?: string[]; hideChildren?: boolean; opened?: string[] | "all"; limit?: number; links?: RodLink[]; claims?: RodKinClaim[]; anchors?: string[] }
const uncle = uncleBook();
const couple = coupleBook();
const inlaw = inlawBook();
/** Род мамы: дядя Марат смотрит на книгу Оксаны; якорь — их отец Степан */
const mumRod = (v: View = {}) => {
  const set = (keys: string[] = []) => new Set(keys.map((k) => couple.id(k)));
  const guest = project(couple.src, { mode: v.mode ?? "all", rules: v.rules ?? ALL, hidden: set(v.hidden), deceased: set(v.deceased), consented: set(v.consented), hideChildren: v.hideChildren ?? false, anchors: v.anchors ?? [couple.id("father")] });
  return assembleRod(open(uncle.src), [guest], { links: v.links ?? [same(uncle, "father", couple, "father")], claims: v.claims ?? [] }, { opened: v.opened, limit: v.limit ?? 600 });
};

describe("что видно: имя, годы, родство", () => {
  it("общий предок — одна карточка; сестра и её дети раскрыты; родня её мужа свёрнута числом", () => {
    const t = mumRod();
    expect(t.islands).toEqual([]);
    expect(names(t).filter((x) => /Степан/.test(x))).toHaveLength(1);
    expect(node(t, "Цай Оксана")).toMatchObject({ years: "1964" });
    expect(node(t, "Цай Денис")).toMatchObject({ years: "1987" });
    expect(node(t, "Цай Роман")).toBeTruthy();
    expect(node(t, "Цай Борис")).toBeUndefined();
    const folded = t.branches.find((b) => b.gate === couple.id("husband"))!;
    expect(folded).toMatchObject({ count: 4, distance: 1, neutral: false });
    expect(has(t, couple.id("hfather"))).toBe(false); // ни имён, ни id свёрнутых
  });

  it("ветвь открывается по карточке; соседка из рассказов Роду не показана и не посчитана", () => {
    const t = mumRod({ opened: "all" });
    expect(node(t, "Цай Борис")).toBeTruthy();
    expect(node(t, "Омарова Сауле")).toBeTruthy();
    expect(t.branches).toEqual([]);
    expect(node(mumRod({ opened: [couple.id("husband")] }), "Цай Алла")).toBeTruthy();
    expect(has(t, "Рая")).toBe(false);
    expect(has(t, couple.id("neighbour"))).toBe(false);
  });

  it("открытая книга показана целиком, как владельцу: описания и места — только её", () => {
    const own = open(uncle.src);
    const t = mumRod();
    expect(nodes(t).filter((x) => own.members.has(x.id)).length).toBe(own.members.size);
  });
});

describe("#1938: мама из второй книги, пока не ответили «Это один человек?»", () => {
  const father = same(uncle, "father", couple, "father");
  const label = (t: RodTree, name: string) => node(t, name)?.label?.ru;

  it("«родня», а не «жена отца»; своя мама — «мама»", () => {
    const t = mumRod();
    expect(label(t, "Югай Вера")).toBe("мама");
    expect(label(t, "Вера Югай")).toBe("родня");
    expect(JSON.stringify(t)).not.toContain("жена отца");
  });

  it("спросили и ждём ответа — тоже «родня»; «Да» — одна карточка «мама»", () => {
    expect(label(mumRod({ links: [father, same(uncle, "mother", couple, "mother", "pending")] }), "Вера Югай")).toBe("родня");
    const yes = mumRod({ links: [father, same(uncle, "mother", couple, "mother")] });
    expect(names(yes).filter((x) => /Вера/.test(x))).toHaveLength(1);
  });

  it("другая жена отца — по-прежнему «жена отца»", () => {
    const step = rodBook(77, "me", { me: ["Югай Нина", "f", 1970], father: ["Степан Югай", "m", 1930, 2001], mother: ["Ли Раиса", "f", 1941] }, [["father", "parent", "me"], ["mother", "parent", "me"], ["father", "spouse", "mother"]]);
    const guest = projectBook(open(step.src), { rules: ALL, now, hidden: new Set(), deceased: new Set(), consented: new Set(), hideChildren: false, mode: "all", anchors: [] });
    const t = assembleRod(open(uncle.src), [guest], { links: [same(uncle, "father", step, "father")], claims: [] }, { limit: 600 });
    expect(label(t, "Ли Раиса")).toBe("жена отца");
  });
});

// ---------------- что не утекает ----------------

const SETTINGS: [string, DisplayRules][] = [
  ...LIVING_RULES.flatMap((living) => CHILDREN_RULES.map((children): [string, DisplayRules] => [`${living} + ${children}`, { living, children }])),
  ["не задано", parseRules(undefined, undefined)],
  ["опечатка", parseRules("al", "names")],
];
const LIVING_ADULTS = ["Цай Оксана", "Цай Роман", "Цай Денис", "Цай Леонид", "Цай Алла", "Цай Мадина", "Омарова Сауле"];
const CHILDREN = ["Цай Эвелина", "Цай Мирон"];

describe.each(SETTINGS)("что не утекает: %s", (_, rules) => {
  for (const mode of ["all", "anchor_line"] as const) {
    for (const hideChildren of [false, true]) {
      it(`режим ${mode}, «не показывать детей» ${hideChildren ? "включено" : "выключено"}`, () => {
        const hidden = ["swife", "hmother", "mother"];
        const guest = project(couple.src, { mode, rules, hideChildren, hidden: new Set(hidden.map((k) => couple.id(k))), consented: new Set([couple.id("son"), couple.id("girl")]), anchors: [couple.id("father")] });
        // 1. в самой проекции нет ни одного запретного поля
        expect(has([...guest.members.values()], SECRET)).toBe(false);
        expect(has({ ...guest, members: null }, SECRET)).toBe(false);
        for (const m of guest.members.values()) {
          expect(m.entity.description).toBeNull();
          expect(m.entity.story_ids).toEqual([]);
          expect(m.node).toMatchObject({ photo: null, place: null, chapters: 0, storyIds: [] });
        }
        // 2. и в готовом древе, со всеми открытыми ветвями и без
        for (const opened of ["all", [], [couple.id("husband"), couple.id("swife"), couple.id("hmother")]] as const) {
          const t = assembleRod(open(uncle.src), [guest], { links: [same(uncle, "father", couple, "father")], claims: [] }, { opened: opened as string[] | "all", limit: 600 });
          const foreign = [...guest.members.keys()];
          for (const c of parts(t).flatMap((p) => Object.values(p.cards))) if (foreign.includes(c.id)) expect(c.about).toEqual([]);
          for (const x of nodes(t).filter((y) => foreign.includes(y.id))) {
            expect(has(x, SECRET)).toBe(false);
            expect(x).toMatchObject({ photo: null, ownPhoto: false, place: null, storyIds: [], chapters: 0, storytellerId: null });
          }
          // скрытых нет нигде: ни имени, ни id
          for (const k of hidden) {
            expect(has(t, couple.id(k))).toBe(false);
          }
          for (const x of ["Цай Мадина", "Цай Галина", "Вера Югай"]) expect(has(t, x)).toBe(false);
          // живые — по правилу
          for (const x of LIVING_ADULTS) {
            const ok = rules.living === "all" || (rules.living === "consent" && x === "Цай Денис");
            if (!ok) expect(has(t, x)).toBe(false);
          }
          // дети: имя без года и без пола; или их нет
          for (const x of CHILDREN) {
            const may = rules.children === "name" && !hideChildren && (rules.living === "all" || (rules.living === "consent" && x === "Цай Эвелина"));
            if (!may) expect(has(t, x)).toBe(false);
            const got = node(t, x);
            if (got) expect(got).toMatchObject({ years: null, birthYear: null, deathYear: null, gender: null });
          }
          const girl = JSON.stringify([...nodes(t).filter((y) => foreign.includes(y.id)), ...parts(t).flatMap((p) => Object.values(p.cards).filter((c) => foreign.includes(c.id)))]);
          expect(girl.includes("2016")).toBe(false);
          // слово «скрыт» и безымянных карточек нет
          expect(nodes(t).every((x) => x.name.trim() !== "")).toBe(true);
          expect(/скры/i.test(JSON.stringify(t.branches) + JSON.stringify(t.dashed))).toBe(false);
        }
      });
    }
  }
});

it("настройка не задана — самый строгий вариант: только умершие", () => {
  expect(parseRules(undefined, undefined)).toEqual(STRICTEST);
  const t = mumRod({ rules: STRICTEST, opened: "all" });
  const theirs = nodes(t).filter((x) => couple.src.entities.some((e) => e.id === x.id)).map((x) => x.name).sort();
  expect(theirs).toEqual(["Вера Югай", "Цай Борис", "Цай Галина"]);
});

it("«умер, год неизвестен» — отметка книги: показан и при «только умершие»", () => {
  expect(node(mumRod({ rules: STRICTEST, opened: "all", deceased: ["husband"] }), "Цай Роман")).toBeTruthy();
});

// ---------------- скрытые (#1683) ----------------

describe("«Скрыть от Рода»", () => {
  it("скрыт крайний — о нём ничего: ни карточки, ни числа, ни пунктира", () => {
    const [was, t] = [mumRod(), mumRod({ hidden: ["girl"] })];
    expect(names(t)).toEqual(names(was).filter((x) => x !== "Цай Эвелина"));
    expect(t.branches).toEqual(was.branches);
    expect(t.dashed).toEqual([]);
    expect(has(t, couple.id("girl"))).toBe(false);
  });

  it("скрыт тот, кто соединял, — его дети остаются, связь пунктиром «родня»", () => {
    const t = mumRod({ hidden: ["son", "swife"] });
    expect(node(t, "Цай Эвелина")).toBeTruthy();
    expect(t.dashed.length).toBeGreaterThan(0);
    const cards = new Set(nodes(t).map((x) => x.id));
    for (const d of t.dashed) expect(cards.has(d.a) && cards.has(d.b)).toBe(true);
    expect(has(t, "Цай Денис")).toBe(false);
  });

  it("скрыта карточка перед ветвью — число стоит у ближайшего видимого, подпись нейтральная; самого скрытого в числе нет", () => {
    const t = mumRod({ hidden: ["husband"] });
    const b = t.branches.find((x) => x.neutral)!;
    expect(b.count).toBe(4);
    expect(b.gate).not.toBe(couple.id("husband"));
    expect(has(t, couple.id("husband"))).toBe(false);
    expect(has(t, "Роман")).toBe(false);
    expect(node(mumRod({ hidden: ["husband"], opened: [b.gate] }), "Цай Борис")).toBeTruthy(); // открывается с видимой карточки
  });

  it("скрыт общий родитель — братья не потерялись", () => {
    const t = mumRod({ hidden: ["father", "mother"], links: [same(uncle, "me", couple, "brother")], anchors: [couple.id("brother")] });
    expect(node(t, "Цай Оксана")).toBeTruthy();
    expect(t.islands).toEqual([]);
  });

  it("просьба открыть скрытого, свёрнутого, чужого и выдуманного — один и тот же ответ", () => {
    const base = JSON.stringify(mumRod({ hidden: ["husband"], links: [link([uncle.familyId, uncle.id("father")], [couple.familyId, couple.id("father")])] }));
    n -= 1;
    for (const id of [couple.id("husband"), couple.id("hfather"), inlaw.id("me"), "00000000-0000-4000-8000-000000000001", "не id"]) {
      expect(JSON.stringify(mumRod({ hidden: ["husband"], opened: [id], links: [link([uncle.familyId, uncle.id("father")], [couple.familyId, couple.id("father")])] }))).toBe(base);
      n -= 1;
    }
  });

  it("скрепка со скрытым человеком: карточка своей книги есть, о чужой записи — ничего", () => {
    const t = mumRod({ hidden: ["father"] });
    expect(node(t, "Югай Степан")!.id).toBe(uncle.id("father"));
    expect(t.cards[uncle.id("father")]!.books).toHaveLength(1);
    expect(has(t, "Степан Югай")).toBe(false);
  });
});

// ---------------- режим «только линия предка» ----------------

describe("случай 4: книга в двух Родах — каждый видит только линию своего якоря", () => {
  it("Род мамы видит папу как мужа мамы; его родителей, брата и племянницы нет даже числом", () => {
    const t = mumRod({ mode: "anchor_line", opened: "all" });
    expect(node(t, "Цай Роман")).toBeTruthy();
    expect(node(t, "Цай Мадина")).toBeTruthy(); // супруги людей линии
    for (const x of ["Борис", "Галина", "Леонид", "Алла", "Сауле"]) expect(has(t, x)).toBe(false);
    for (const k of ["hfather", "hmother", "hbrother", "hniece", "swmother"]) expect(has(t, couple.id(k))).toBe(false);
    expect(mumRod({ mode: "anchor_line" }).branches).toEqual([]);
  });

  it("Род папы видит маму как жену папы; её родителей и брата нет", () => {
    const guest = project(couple.src, { mode: "anchor_line", anchors: [couple.id("hfather")] });
    const t = assembleRod(open(inlaw.src), [guest], { links: [same(inlaw, "father", couple, "hfather")], claims: [] }, { opened: "all", limit: 600 });
    expect(node(t, "Цай Оксана")).toBeTruthy();
    expect(node(t, "Цай Эвелина")).toBeTruthy();
    for (const x of ["Степан", "Вера", "Марат"]) expect(has(t, x)).toBe(false);
  });

  it("линия для хранилища: кто внутри и сколько людей родня перестанет видеть", () => {
    const p = { rules: ALL, now, hidden: new Set<string>(), deceased: new Set<string>(), consented: new Set<string>(), hideChildren: false };
    const line = rodLine(open(couple.src), { anchors: [couple.id("father")] }, p);
    expect([...line.inside].sort()).toEqual(["me", "father", "mother", "brother", "husband", "son", "swife", "girl", "baby"].map((k) => couple.id(k)).sort());
    expect(line.outside).toBe(5);
    expect(rodLine(open(couple.src), { anchors: [couple.id("father")] }, { ...p, hidden: new Set([couple.id("hniece")]) }).outside).toBe(4); // скрытую и так не видят
  });

  it("неизвестный режим — как линия: строже", () => {
    expect(has(mumRod({ mode: "что-то новое" as RodMode, opened: "all" }), "Борис")).toBe(false);
  });

  it("два якоря — линии складываются; якоря нет — линия от рассказчика, который назвал родство; нет и его — никого", () => {
    const book = open(couple.src);
    expect(ancestorLine(book, { anchors: [couple.id("father"), couple.id("hfather")] }).has(couple.id("hniece"))).toBe(true);
    const own = ancestorLine(book, { anchors: [], narrators: [{ id: couple.src.storytellers[0]!.id, up: true }] });
    expect(own.has(couple.id("mother"))).toBe(true);
    expect(own.has(couple.id("hfather"))).toBe(false);
    expect(ancestorLine(book, { anchors: [] }).size).toBe(0);
    expect(ancestorLine(book, { anchors: ["чужой"], narrators: [{ id: "чужой", up: true }] }).size).toBe(0);
  });

  it("слово родства — не «брат» и не «сестра»: рассказчик, супруг, потомки; его родителей и братьев нет — чьей они стороны, не сказано", () => {
    const book = open(couple.src);
    const line = ancestorLine(book, { anchors: [], narrators: [{ id: couple.src.storytellers[0]!.id, up: false }] });
    expect([...line].sort()).toEqual(["me", "husband", "son", "swife", "girl", "baby"].map((k) => couple.id(k)).sort());
  });

  it("обычная скрепка на рассказчике — то же, что слово «муж» (#1807); назван предок — линию ведёт он; ответ «брат» скрепка не сужает", () => {
    const book = open(couple.src);
    const me = couple.src.storytellers[0]!;
    const down = ["me", "husband", "son", "swife", "girl", "baby"].map((k) => couple.id(k)).sort();
    for (const id of [couple.id("me"), couple.id("husband")]) expect([...ancestorLine(book, { anchors: [], joined: [id] })].sort()).toEqual(down);
    expect(ancestorLine(book, { anchors: [couple.id("hfather")], joined: [couple.id("me")] })).toEqual(ancestorLine(book, { anchors: [couple.id("hfather")] }));
    expect(ancestorLine(book, { anchors: [], narrators: [{ id: me.id, up: true }], joined: [couple.id("husband")] }).has(couple.id("mother"))).toBe(true);
    expect(ancestorLine(book, { anchors: [], joined: ["чужой"] }).size).toBe(0);
  });
});

// ---------------- случай 16 ----------------

describe("случай 16: дедушка и его брат, родителей в древе нет", () => {
  const own = (book: "grandfather" | "brother", made: "family" | "story", seed: number) => {
    const src = withOwnIds(brothersFamily(book, made), seed);
    return applyPlan(src, planTree(src));
  };
  const find = (s: TreeSource, name: string) => s.entities.find((e) => e.kind === "person" && e.name_ru === name && !e.same_as)!.id;
  for (const made of ["family", "story"] as const) {
    for (const mode of ["all", "anchor_line"] as const) {
      it(`${made}, режим ${mode}: видят друг друга и ветви друг друга`, () => {
        const [a, b] = [own("grandfather", made, 0x51), own("brother", made, 0x52)];
        const pairs = ["Тян Герасим", "Тян Платон"].map((x) => [find(a, x), find(b, x)] as const);
        const look = (home: TreeSource, guest: TreeSource, side: 0 | 1, opened?: "all") => {
          const at = (p: readonly [string, string], s: 0 | 1) => p[s];
          const g = projectBook(layerBook(guest), { rules: ALL, now, hidden: new Set(), deceased: new Set(), consented: new Set(), hideChildren: false, mode, anchors: [at(pairs[0]!, side === 0 ? 1 : 0)] });
          return assembleRod(layerBook(home), [g], { links: [link([a.familyId, pairs[0]![0]], [b.familyId, pairs[0]![1]])], claims: [] }, { opened, limit: 600 });
        };
        const fromA = look(a, b, 0);
        for (const x of ["Тян Станислав", "Тян Данияр", "Тян Камила", "Цой Маргарита", "Цой Родион", "Огай Нелли"]) expect(node(fromA, x), x).toBeTruthy();
        expect(fromA.islands).toEqual([]);
        // родня жены брата: свёрнута, а в режиме линии её нет даже числом
        expect(has(fromA, "Огай Матвей")).toBe(false);
        if (mode === "all") expect(fromA.branches.some((x) => x.count >= 2)).toBe(true);
        else expect(fromA.branches).toEqual([]);
        expect(has(look(a, b, 0, "all"), "Огай Матвей")).toBe(mode === "all");
        const fromB = look(b, a, 1);
        for (const x of ["Тян Виталий", "Тян Артём", "Тян Полина", "Ни Лариса", "Ни Кирилл"]) expect(node(fromB, x), x).toBeTruthy();
      });
    }
  }
});

// ---------------- третья семья, острова, ответы «кто он», предел ----------------

describe("семьи Рода", () => {
  const third = (v: { claims?: RodKinClaim[]; links?: RodLink[]; opened?: "all"; limit?: number } = {}) =>
    assembleRod(open(uncle.src), [project(couple.src, { anchors: [couple.id("father")], linked: [couple.id("hfather")] }), project(inlaw.src, { anchors: [inlaw.id("father")] })], { links: v.links ?? [same(uncle, "father", couple, "father"), same(couple, "hfather", inlaw, "father")], claims: v.claims ?? [] }, { opened: v.opened, limit: v.limit ?? 600 });

  it("случай 11: ветвь третьей семьи свёрнута числом за мужем; открыли — одна карточка на человека", () => {
    const t = third();
    expect(t.branches.find((b) => b.gate === couple.id("husband"))).toMatchObject({ count: 7 }); // общий отец — один раз, остальных книга Леонида знает своими записями
    expect(has(t, "Леонид")).toBe(false);
    const all = third({ opened: "all" });
    expect(names(all).filter((x) => /Борис/.test(x))).toHaveLength(1);
    expect(all.islands).toEqual([]);
  });

  it("случай 10: связи с этой книгой ещё нет — семья отдельным островом с именем рассказчика", () => {
    const t = third({ links: [same(uncle, "father", couple, "father")] });
    expect(t.islands).toHaveLength(1);
    expect(t.islands[0]).toMatchObject({ familyIds: [inlaw.familyId], narrator: inlaw.id("me") });
    expect(node(t, "Леонид Цай")).toBeTruthy();
    expect(has(t.islands, SECRET)).toBe(false);
  });

  it("скрепка ждёт ответа или на паузе — её как нет; «нет, это разные» — тоже врозь", () => {
    for (const state of ["pending", "paused", "rejected"] as const) expect(third({ links: [same(uncle, "father", couple, "father"), same(couple, "hfather", inlaw, "father", state)] }).islands, state).toHaveLength(1);
  });

  it("ответ «Кто он вашему рассказчику?» соединяет остров; непонятное слово — «родня», не угадываем", () => {
    const base = [same(uncle, "father", couple, "father")];
    const t = third({ links: base, claims: [claim(inlaw, couple, "husband", "брат")] });
    expect(t.islands).toEqual([]);
    expect(answerKin("брат").role).toBe("sibling");
    expect(answerKin("седьмая вода на киселе")).toMatchObject({ role: "far", ru: "родня" });
    expect(third({ links: base, claims: [claim(inlaw, couple, "husband", "седьмая вода")], opened: "all" }).islands).toEqual([]);
  });

  it("предел: свои — все, дальние сверх него — числом у видимой карточки, никто не пропал", () => {
    const full = third({ opened: "all" });
    const t = third({ opened: "all", limit: 9 });
    expect(open(uncle.src).members.size).toBe(6);
    expect(nodes(t)).toHaveLength(9);
    expect(nodes(third({ opened: "all", limit: 3 }))).toHaveLength(6); // своих не сворачиваем
    expect(nodes(t).length + t.branches.reduce((s, b) => s + b.count, 0)).toBe(nodes(full).length);
    const cards = new Set(nodes(t).map((x) => x.id));
    expect(t.branches.every((b) => cards.has(b.gate))).toBe(true);
  });

  it("рассказчик чужой книги скрыт: остров без подписей от его лица и без его имени", () => {
    const g = project(inlaw.src, { hidden: new Set([inlaw.id("me")]) });
    const t = assembleRod(open(uncle.src), [g], { links: [], claims: [] }, { opened: "all", limit: 600 });
    expect(has(t, "Леонид")).toBe(false);
    expect(t.islands.length).toBeGreaterThan(0);
    expect(t.islands.every((i) => i.narrator === null && i.model.nodes.every((x) => x.label === null))).toBe(true);
  });
});

it("безымянная «мама» чужой книги — «Мама» с именем рассказчика, а не её описание", () => {
  const b = rodBook(9, "me", { me: ["Ким Лев", "m", 1950], mum: ["мама", "f", 1920, 1980] }, [["mum", "parent", "me"]]);
  const t = assembleRod(open(uncle.src), [project(b.src)], { links: [], claims: [] }, { limit: 600 });
  expect(has(t.islands, SECRET)).toBe(false);
  expect(names(t).some((x) => /мама/i.test(x))).toBe(true);
});

// ---------------- случайные Роды ----------------

describe("случайные семьи: правила держатся на любом древе", () => {
  /** Своя случайность с зерном: упавший случай повторяется */
  const dice = (seed: number) => () => ((seed = (Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x9e3779b9) >>> 0) / 2 ** 32);
  const LETTERS = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ";
  function randomBook(seed: number, r: () => number): RodTestBook {
    const size = 6 + Math.floor(r() * 16);
    const people: Record<string, [string, "f" | "m", number | null, number | null]> = {};
    const edges: [string, "parent" | "spouse" | "sibling", string][] = [];
    const gen = new Map<number, number>([[0, 0]]);
    for (let i = 0; i < size; i++) {
      if (i > 0) {
        const to = Math.floor(r() * i);
        const kind = r();
        if (kind < 0.45) edges.push([`p${to}`, "parent", `p${i}`]);
        else if (kind < 0.65) edges.push([`p${i}`, "parent", `p${to}`]);
        else if (kind < 0.85) edges.push([`p${to}`, "spouse", `p${i}`]);
        else edges.push([`p${to}`, "sibling", `p${i}`]);
        gen.set(i, gen.get(to)! + (kind < 0.45 ? 1 : kind < 0.65 ? -1 : 0));
      }
      const born = 1950 + gen.get(i)! * 27 + Math.floor(r() * 6);
      const word = Array.from({ length: 7 }, () => LETTERS[Math.floor(r() * LETTERS.length)]!.toLowerCase()).join("");
      people[`p${i}`] = [`Ю${word} Щ${seed}к${i}ю`, r() < 0.5 ? "f" : "m", r() < 0.75 ? born : null, r() < 0.3 ? born + 1 + Math.floor(r() * 60) : null];
    }
    return rodBook(seed, "p0", people, edges);
  }

  it("300 Родов: скрытых и свёрнутых нет ни именем, ни id; у детей нет года; никто видимый не потерян и не повторён", () => {
    let folded = 0;
    let dashed = 0;
    for (let k = 1; k <= 300; k++) {
      const r = dice(k * 7919);
      const [h, a, b] = [randomBook(100, r), randomBook(101, r), randomBook(102, r)];
      const pick = (x: RodTestBook) => x.src.entities[Math.floor(r() * x.src.entities.length)]!.id;
      const some = (x: RodTestBook, p: number) => new Set(x.src.entities.filter(() => r() < p).map((e) => e.id));
      const rules = { living: LIVING_RULES[Math.floor(r() * 3)]!, children: CHILDREN_RULES[Math.floor(r() * 2)]! };
      const hidden = new Set([...some(a, 0.2), ...some(b, 0.2)]);
      const links = [link([h.familyId, pick(h)], [a.familyId, pick(a)]), link([a.familyId, pick(a)], [b.familyId, pick(b)])];
      const guests = [a, b].map((x) => project(x.src, { rules, hidden, consented: some(x, 0.5), deceased: some(x, 0.1), hideChildren: r() < 0.3, mode: r() < 0.5 ? "all" : "anchor_line", anchors: links.flatMap((l) => (l.family_a === x.familyId ? [l.person_a] : l.family_b === x.familyId ? [l.person_b] : [])) }));
      const home = open(h.src);
      const visible = guests.flatMap((g) => [...g.members.keys()].filter((id) => !g.masked.has(id)));
      const linked = new Map(links.map((l) => [l.person_b, l.person_a]));
      let total = 0;
      for (const opened of ["all", undefined] as const) {
        const t = assembleRod(home, guests, { links, claims: [] }, { opened, limit: 600 });
        const json = JSON.stringify({ ...t, model: { ...t.model, edges: [] } });
        const all = JSON.stringify(t);
        const shown = nodes(t).map((x) => x.id);
        expect(new Set(shown).size, `повтор, семья ${k}`).toBe(shown.length);
        for (const g of guests) {
          for (const e of [a, b].find((x) => x.familyId === g.familyId)!.src.entities) {
            const may = g.members.has(e.id) && !g.masked.has(e.id);
            if (!may) expect(all.includes(e.id) || all.includes(e.name_ru), `лишний человек, семья ${k}`).toBe(false);
          }
        }
        expect(json.includes(`${SECRET}-p`) && nodes(t).some((x) => !home.members.has(x.id) && JSON.stringify(x).includes(SECRET))).toBe(false);
        for (const x of nodes(t)) if (!home.members.has(x.id) && x.birthYear) expect(2027 - x.birthYear > 18 || x.deathYear !== null, `год ребёнка, семья ${k}`).toBe(true);
        const cards = new Set(shown);
        for (const d of parts(t).flatMap((p) => p.dashed)) expect(cards.has(d.a) && cards.has(d.b)).toBe(true);
        for (const br of parts(t).flatMap((p) => p.branches)) expect(cards.has(br.gate)).toBe(true);
        dashed += parts(t).reduce((s, p) => s + p.dashed.length, 0);
        folded += parts(t).reduce((s, p) => s + p.branches.length, 0);
        const books = parts(t).flatMap((p) => Object.values(p.cards).flatMap((c) => c.books.map((x) => x.personId)));
        for (const id of home.members.keys()) expect(cards.has(id), `пропал свой, семья ${k}`).toBe(true);
        // раскрытое и свёрнутое вместе — ровно те, кого видно, если открыть всё: число ветви не выдаёт скрытых
        const count = shown.length + parts(t).flatMap((p) => p.branches).reduce((s, x) => s + x.count, 0);
        if (opened === "all") total = count;
        else expect(count, `число, семья ${k}`).toBe(total);
        if (opened === "all") for (const id of visible) expect(books.includes(id) || linked.has(id), `пропал, семья ${k}`).toBe(true);
      }
    }
    expect(folded).toBeGreaterThan(50);
    expect(dashed).toBeGreaterThan(50);
  }, 60_000);
});
