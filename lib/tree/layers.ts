// Р3а (флаг family_tree, docs/v3/ROD.md §3.2, §3.6): слой «семья» — книги одного владельца одним древом. Чистые функции без базы и ИИ.
// Слой стоит НАД древом книги: читает готовые люди и связи каждой книги и ничего в книги не пишет. Хранятся только скрепки
// «это один человек» (person_links); что собирать и кому показывать, решает вызывающий (lib/tree/family-layer.ts):
// сюда приходят только книги, которые этому человеку можно видеть.
// Книги закрыты частично (соавтор, читатель — Р3б) — сначала onlyBooks: в сборку идут открытые, остальное — одно число.
//
//   layerBook(source)              — книга для сборки: её люди, связи, слова родства;
//   settle(books, links)           — автосвязь (правила Б и В) и вопросы «Это один человек?»;
//   linkedPeople(books, links)     — кто с кем уже связан (экран «Как связаны»);
//   assembleFamily(books, links)   — одно древо: готовая модель для TreeView, карточки людей и свёрнутые ветви числом.
//
// Дальность ветви — число переходов через брак от рассказчика открытой книги: кровная линия и супруги — 0, раскрыты; родня
// супруга и дальше — свёрнута в число, без имён, пока ветвь не открыли. Люди самой открытой книги видны всегда.
import type { LinkRow } from "@/lib/db/links/store";
import type { FamilyEntity, FamilySpelling } from "@/lib/types";
import { applyPlan, canonical, planTree, type Claim, type TreeEdge, type TreePerson, type TreeSource } from "./build";
import { isKinOnlyName, parseKin, plainName } from "./kinship";
import { labelFor } from "./labels";
import { layoutTree, ROLE_PATH, type LayoutOptions, type TreeModel, type TreeNode } from "./layout";
import { askWithoutYear, scoreMatch, sureName, type Around, type MatchPerson, type MatchScore } from "./match";

// ---------------- книга ----------------

/** Человек книги (главная запись — с учётом «это один человек» внутри книги). */
export interface Member extends MatchPerson {
  familyId: string;
  id: string;
  node: TreeNode;
  entity: TreePerson;
  /** Стоит на древе; false — «Ещё в рассказах» (соседка, учитель): в дереве семьи не показываем */
  placed: boolean;
  /** Р5б: рассказчик своей книги, когда storytellerId в node наружу не отдаём (чужая книга Рода) */
  narrator?: boolean;
}

export interface LayerBook {
  familyId: string;
  source: TreeSource;
  claims: Claim[];
  /** Древо книги целиком, без свёртки */
  model: TreeModel;
  members: Map<string, Member>;
  /** Любая запись словаря → главная запись человека */
  canon: (id: string) => string;
}

export type SpellingRow = Pick<FamilySpelling, "entity_id" | "from_ru" | "to_ru" | "from_ko" | "to_ko">;

/** Книга для сборки. source — из loadTree (люди уже записаны: у них постоянные id). viewer — рассказчик, от чьего лица подписи. */
export function layerBook(source: TreeSource, opts: { viewer?: string | null; spellings?: readonly SpellingRow[] } = {}): LayerBook {
  const plan = planTree(source);
  const src = applyPlan(source, plan);
  const model = layoutTree(src, plan.claims, opts.viewer);
  const byId = new Map(src.entities.map((e) => [e.id, e]));
  const canon = (id: string) => canonical(byId, id);
  const written = new Map<string, { names: string[]; ko: string[] }>();
  const names = (id: string) => written.get(id) ?? (written.set(id, { names: [], ko: [] }), written.get(id)!);
  for (const e of src.entities as (TreePerson & Partial<Pick<FamilyEntity, "name_kk">>)[]) {
    if (e.kind !== "person") continue;
    const w = names(canon(e.id));
    w.names.push(...[e.name_ru, e.name_kk].filter((x): x is string => Boolean(x?.trim())));
    if (e.name_ko?.trim()) w.ko.push(e.name_ko);
  }
  for (const s of opts.spellings ?? []) {
    if (!s.entity_id || !byId.has(s.entity_id)) continue;
    const w = names(canon(s.entity_id));
    w.names.push(...[s.from_ru, s.to_ru].filter((x): x is string => Boolean(x?.trim())));
    w.ko.push(...[s.from_ko, s.to_ko].filter((x): x is string => Boolean(x?.trim())));
  }
  // имя рассказчика — со /start: на древе он мог остаться «мамой» или просто «Анной»
  for (const st of src.storytellers) if (st.entity_id && byId.has(st.entity_id)) names(canon(st.entity_id)).names.push(st.name);

  const members = new Map<string, Member>();
  const add = (node: TreeNode, placed: boolean) => {
    const w = names(node.id);
    members.set(node.id, { familyId: src.familyId, id: node.id, node, entity: byId.get(node.id)!, placed, names: w.names, ko: w.ko, gender: node.gender, birthYears: node.birthYear ? [node.birthYear] : [] });
  };
  for (const n of [...model.nodes, ...model.hidden]) add(n, true);
  for (const n of model.others) add(n, false);
  return { familyId: src.familyId, source: src, claims: plan.claims, model, members, canon };
}

// ---------------- кто один и тот же человек ----------------

const pairKey = (a: string, b: string) => (a < b ? `${a} ${b}` : `${b} ${a}`);

/** Люди всех книг, сгруппированные скрепками. Группа — один человек; двух людей одной книги в группе не бывает. */
export class People {
  readonly members = new Map<string, Member>();
  private readonly group = new Map<string, Member[]>();
  private readonly no = new Set<string>();

  constructor(books: readonly LayerBook[], links: readonly LinkRow[]) {
    const canon = new Map(books.map((b) => [b.familyId, b.canon]));
    for (const b of books) for (const m of b.members.values()) {
      this.members.set(m.id, m);
      this.group.set(m.id, [m]);
    }
    const ends = (l: LinkRow) => [canon.get(l.family_a)?.(l.person_a), canon.get(l.family_b)?.(l.person_b)].map((id) => (id && this.members.has(id) ? id : null));
    for (const l of links) {
      const [a, b] = ends(l);
      if (l.state === "rejected" && a && b) this.no.add(pairKey(a, b));
    }
    // сначала решения владельца, потом автосвязи, старые раньше: что с чем не сходится, не зависит от порядка строк базы
    const rank = (l: LinkRow) => (l.origin === "manual" ? 0 : 1);
    const active = links.filter((l) => l.state === "active").sort((x, y) => rank(x) - rank(y) || x.created_at.localeCompare(y.created_at) || (pairKey(x.person_a, x.person_b) < pairKey(y.person_a, y.person_b) ? -1 : 1));
    for (const l of active) {
      const [a, b] = ends(l);
      if (a && b) this.join(a, b);
    }
  }

  of(id: string): Member[] {
    return this.group.get(id) ?? [];
  }
  /** Постоянное имя группы */
  key(id: string): string {
    return this.of(id)[0]!.id;
  }
  same(a: string, b: string): boolean {
    return this.key(a) === this.key(b);
  }
  /** Нельзя: два человека одной книги или пара, про которую сказали «Нет, разные» */
  canJoin(a: string, b: string): boolean {
    if (this.same(a, b)) return false;
    return !this.of(a).some((x) => this.of(b).some((y) => x.familyId === y.familyId || this.no.has(pairKey(x.id, y.id))));
  }
  join(a: string, b: string): boolean {
    if (!this.canJoin(a, b)) return false;
    const all = [...this.of(a), ...this.of(b)].sort((x, y) => (x.id < y.id ? -1 : 1));
    for (const m of all) this.group.set(m.id, all);
    return true;
  }
  groups(): Member[][] {
    return [...new Set(this.group.values())];
  }
}

const first = <T>(list: readonly (T | null | undefined)[]): T | null => list.find((x): x is T => x !== null && x !== undefined && x !== "") ?? null;

/** Имена, пол и годы человека по всем его книгам — для сравнения. */
function matchOf(group: readonly Member[]): MatchPerson {
  const genders = new Set(group.map((m) => m.gender).filter(Boolean));
  return {
    names: [...new Set(group.flatMap((m) => m.names))],
    ko: [...new Set(group.flatMap((m) => m.ko))],
    gender: genders.size === 1 ? [...genders][0]! : null,
    birthYears: [...new Set(group.flatMap((m) => m.birthYears))],
  };
}

/** Моложе этого родителями не становятся */
const PARENT_FROM = 12;

/** Связи всех книг между группами. */
export class Kinship {
  readonly parents = new Map<string, Set<string>>();
  readonly children = new Map<string, Set<string>>();
  readonly spouses = new Map<string, Set<string>>();
  readonly siblings = new Map<string, Set<string>>();

  /** ties — связи, которых нет ни в одной книге (Р5б: ответы «Кто он вашему рассказчику?») */
  constructor(books: readonly LayerBook[], people: People, ties: readonly TreeEdge[] = []) {
    const add = (m: Map<string, Set<string>>, a: string, b: string) => m.set(a, (m.get(a) ?? new Set()).add(b));
    for (const edges of [...books.map((b) => b.model.edges), ties]) {
      for (const e of edges) {
        if (!people.members.has(e.from_entity_id) || !people.members.has(e.to_entity_id)) continue;
        const [a, b] = [people.key(e.from_entity_id), people.key(e.to_entity_id)];
        if (a === b) continue;
        if (e.kind === "parent") {
          add(this.children, a, b);
          add(this.parents, b, a);
        } else {
          const m = e.kind === "spouse" ? this.spouses : this.siblings;
          add(m, a, b);
          add(m, b, a);
        }
      }
    }
  }
  private static meet(m: Map<string, Set<string>>, a: string, b: string): string[] {
    return [...(m.get(a) ?? [])].filter((x) => m.get(b)?.has(x));
  }
  common(a: string, b: string) {
    return { parents: Kinship.meet(this.parents, a, b), spouses: Kinship.meet(this.spouses, a, b), children: Kinship.meet(this.children, a, b) };
  }
  around(a: string, b: string): Around {
    const c = this.common(a, b);
    return { parents: c.parents.length > 0, spouse: c.spouses.length > 0, children: c.children.length > 0 };
  }
  /**
   * Года рождения нет, но это точно другой человек: у него есть предок не старше того, с кем сравниваем, или потомок не моложе.
   * Так внук, названный в честь деда, не становится вопросом о самом деде.
   */
  otherAge(person: string, years: readonly number[], yearsOf: (id: string) => readonly number[]): boolean {
    if (!years.length) return false;
    const line = (next: Map<string, Set<string>>, clash: (year: number) => boolean) => {
      const seen = new Set([person]);
      for (const id of seen) {
        if (id !== person && yearsOf(id).some(clash)) return true;
        for (const n of next.get(id) ?? []) seen.add(n);
      }
      return false;
    };
    return line(this.parents, (y) => years.every((own) => y > own - PARENT_FROM)) || line(this.children, (y) => years.every((own) => y < own + PARENT_FROM));
  }
  /** Братья и сёстры: по связи и по общему родителю */
  brothers(id: string): Set<string> {
    const out = new Set(this.siblings.get(id));
    for (const p of this.parents.get(id) ?? []) for (const c of this.children.get(p) ?? []) if (c !== id) out.add(c);
    return out;
  }
}

const STEP_PARENT = (["f", "m"] as const).map((g) => labelFor("PS", g, null));
const everyone = (group: readonly Member[]) => group;
/**
 * #1938: мама записана в двух книгах, и пока на «Это один человек?» не ответили, её вторая карточка — «жена отца» (на других языках
 * прямо «мачеха»). Пока она похожа на родителя смотрящего, пишем нейтрально — «родня». Ответили «Нет» или обе записаны в одной
 * книге — это другой человек, подпись точная. seen — какие записи о человеке здесь видны: скрытые на подпись не влияют.
 */
export function softStepParent(n: TreeNode, key: string, root: string | null, people: People, kin: Kinship, seen: (group: readonly Member[]) => readonly Member[] = everyone): void {
  if (!root || !n.label || !STEP_PARENT.includes(n.label)) return;
  const mine = seen(people.of(key));
  const maybe = [...(kin.parents.get(root) ?? [])].some((parent) => {
    const known = seen(people.of(parent));
    return known.length > 0 && people.canJoin(key, parent) && scoreMatch(matchOf(mine), matchOf(known), { spouse: true }).ask;
  });
  if (maybe) n.label = labelFor("?", null, null);
}

export interface PersonRef {
  familyId: string;
  personId: string;
}

/** Человек с одной стороны вопроса или скрепки — чем его показать владельцу. */
export interface PersonSide extends PersonRef {
  name: string;
  years: string | null;
  /** Кем он приходится рассказчику своей книги («брат») */
  label: string | null;
  /** Рассказчик своей книги */
  narrator: boolean;
}

export interface SamePersonQuestion {
  a: PersonSide;
  b: PersonSide;
  points: number;
  /** narrator — рассказчик одной книги назван в другой; relative — родня уже связанного человека */
  why: "narrator" | "relative";
}

export const sideOf = (m: Member): PersonSide => ({ familyId: m.familyId, personId: m.id, name: m.node.name, years: m.node.years, label: m.node.label?.ru ?? null, narrator: Boolean(m.node.storytellerId || m.narrator) });
/** Кем представить группу в вопросе: рассказчиком, иначе тем, у кого есть имя */
const teller = (m: Member) => Boolean(m.node.storytellerId || m.narrator);
export const faceOf = (group: readonly Member[]) => group.find(teller) ?? group.find((m) => !m.node.kinOnly) ?? group[0]!;

/** Правило Б: рассказчики двух книг взаимно названы супругами. Совпало с двумя книгами сразу — не угадываем. */
function mutualSpouses(books: readonly LayerBook[], people: People, kin: Kinship): [string, string][] {
  const narrators = books.flatMap((b) => [...b.members.values()].filter((m) => m.node.storytellerId && m.placed));
  const score = (a: string, b: string) => scoreMatch(matchOf(people.of(a)), matchOf(people.of(b)));
  /** Супруг a, который по имени и есть b; двое подходящих — неясно */
  const named = (a: Member, b: Member): string | null => {
    const fit = [...(kin.spouses.get(people.key(a.id)) ?? [])].filter((s) => people.same(s, b.id) || sureName(score(s, b.id)));
    return fit.length === 1 ? fit[0]! : null;
  };
  const found: { a: Member; b: Member; aSpouse: string; bSpouse: string }[] = [];
  narrators.forEach((a, i) => {
    for (const b of narrators.slice(i + 1)) {
      if (a.familyId === b.familyId || people.same(a.id, b.id)) continue;
      const [aSpouse, bSpouse] = [named(a, b), named(b, a)];
      if (aSpouse && bSpouse) found.push({ a, b, aSpouse, bSpouse });
    }
  });
  const partners = (m: Member) => new Set(found.flatMap((f) => (people.same(f.a.id, m.id) ? [people.key(f.b.id)] : people.same(f.b.id, m.id) ? [people.key(f.a.id)] : []))).size;
  return found
    .filter((f) => partners(f.a) === 1 && partners(f.b) === 1)
    .filter((f) => [[f.aSpouse, f.b.id], [f.bSpouse, f.a.id]].every(([x, y]) => people.same(x!, y!) || people.canJoin(x!, y!)))
    .flatMap((f): [string, string][] => [[f.aSpouse, f.b.id], [f.bSpouse, f.a.id]]);
}

/** Правило В: полное имя и год рождения совпали, пол не противоречит, оба родителя уже связаны скрепками. */
function sameChildren(people: People, kin: Kinship): [string, string][] {
  const linked = (id: string) => people.of(id).length > 1;
  const fits: [string, string][] = [];
  for (const [parent, kids] of kin.children) {
    if (!linked(parent)) continue;
    const list = [...kids].sort();
    list.forEach((a, i) => {
      for (const b of list.slice(i + 1)) {
        if (fits.some(([x, y]) => x === a && y === b) || !people.canJoin(a, b)) continue;
        if (kin.common(a, b).parents.filter(linked).length < 2) continue;
        const s = scoreMatch(matchOf(people.of(a)), matchOf(people.of(b)));
        if (sureName(s) && s.yearGap === 0) fits.push([a, b]);
      }
    });
  }
  const times = (id: string) => fits.filter((p) => p.includes(id)).length;
  // три книги с одним ребёнком: каждый с каждым — это согласие, а не путаница; два похожих человека в ОДНОЙ книге — путаница
  const twins = (id: string) => {
    const others = fits.filter((p) => p.includes(id)).map(([x, y]) => (x === id ? y : x));
    return times(id) > 1 && others.some((x, i) => others.slice(i + 1).some((y) => people.of(x).some((m) => people.of(y).some((n) => m.familyId === n.familyId))));
  };
  return fits.filter(([a, b]) => !twins(a) && !twins(b));
}

/** fits — о каких парах вообще спрашивать (Р5б: между своей книгой и чужой) */
export function questionsOf(books: readonly LayerBook[], people: People, kin: Kinship, fits: (a: readonly Member[], b: readonly Member[]) => boolean = () => true): SamePersonQuestion[] {
  const asked = new Map<string, SamePersonQuestion>();
  const ask = (a: string, b: string, why: SamePersonQuestion["why"]) => {
    const [x, y] = [people.key(a), people.key(b)];
    const key = pairKey(x, y);
    if (asked.has(key) || !fits(people.of(x), people.of(y)) || !people.canJoin(x, y)) return;
    const [first, second] = [matchOf(people.of(x)), matchOf(people.of(y))];
    const s: MatchScore = scoreMatch(first, second, kin.around(x, y));
    if (!s.ask) {
      if (why !== "narrator" || !askWithoutYear(first, second, s)) return;
      const yearsOf = (id: string) => people.of(id).flatMap((m) => m.birthYears);
      if (kin.otherAge(x, second.birthYears, yearsOf) || kin.otherAge(y, first.birthYears, yearsOf)) return;
    }
    const [p, q] = [faceOf(people.of(x)), faceOf(people.of(y))].sort((m, n) => Number(teller(n)) - Number(teller(m)) || (m.id < n.id ? -1 : 1));
    asked.set(key, { a: sideOf(p!), b: sideOf(q!), points: s.points, why });
  };
  // рассказчик одной книги, названный в другой, — даже если книги ещё ничем не связаны (#1682) и года рождения нет (И4)
  for (const book of books) {
    for (const n of book.members.values()) {
      if (!teller(n) || !n.placed) continue;
      for (const other of books) if (other !== book) for (const m of other.members.values()) if (m.placed) ask(n.id, m.id, "narrator");
    }
  }
  // родня уже связанной пары: родители с родителями, супруги с супругами, дети с детьми, братья с братьями
  for (const g of people.groups()) {
    if (g.length < 2) continue;
    const id = people.key(g[0]!.id);
    for (const set of [kin.parents.get(id), kin.spouses.get(id), kin.children.get(id), kin.brothers(id)]) {
      const list = [...(set ?? [])].sort();
      list.forEach((a, i) => list.slice(i + 1).forEach((b) => ask(a, b, "relative")));
    }
  }
  return [...asked.values()].sort((x, y) => y.points - x.points || x.a.name.localeCompare(y.a.name, "ru") || pairKey(x.a.personId, x.b.personId).localeCompare(pairKey(y.a.personId, y.b.personId)));
}

export interface Settled {
  /** Новые автосвязи (правила Б и В) — записать */
  auto: [PersonRef, PersonRef][];
  /** Все скрепки вместе с новыми */
  links: LinkRow[];
  questions: SamePersonQuestion[];
}

/** Автосвязи и вопросы. Связали родителей — правило В берётся за детей, потом за внуков: повторяем, пока есть что связывать. */
export function settle(books: readonly LayerBook[], stored: readonly LinkRow[]): Settled {
  const links = [...stored];
  const auto: Settled["auto"] = [];
  for (;;) {
    const people = new People(books, links);
    const kin = new Kinship(books, people);
    const added = [...mutualSpouses(books, people, kin), ...sameChildren(people, kin)].filter(([a, b]) => people.join(a, b));
    if (!added.length) return { auto, links, questions: questionsOf(books, people, kin) };
    for (const [x, y] of added) {
      const [a, b] = [people.members.get(x)!, people.members.get(y)!].map((m) => ({ familyId: m.familyId, personId: m.id })) as [PersonRef, PersonRef];
      auto.push([a, b]);
      links.push({ family_a: a.familyId, person_a: a.personId, family_b: b.familyId, person_b: b.personId, origin: "auto", state: "active", created_at: "9999" });
    }
  }
}

/** Люди, которые уже считаются одним человеком в двух и более книгах — для «Как связаны» и «Разъединить». */
export function linkedPeople(books: readonly LayerBook[], links: readonly LinkRow[]): PersonSide[][] {
  return new People(books, links)
    .groups()
    .filter((g) => g.length > 1)
    .map((g) => [...g].sort((x, y) => Number(Boolean(y.node.storytellerId)) - Number(Boolean(x.node.storytellerId)) || (x.id < y.id ? -1 : 1)).map(sideOf))
    .sort((x, y) => x[0]!.name.localeCompare(y[0]!.name, "ru") || (x[0]!.personId < y[0]!.personId ? -1 : 1));
}

/** Люди книги для выбора руками: «Указать, кто здесь один человек». По имени, рассказчик первым. */
export const bookPeople = (book: LayerBook): PersonSide[] =>
  [...book.members.values()].map(sideOf).sort((x, y) => Number(y.narrator) - Number(x.narrator) || x.name.localeCompare(y.name, "ru") || (x.personId < y.personId ? -1 : 1));

/** Все, кто сейчас считается этим же человеком (вместе с ним). Человека нет — пусто. */
export function samePerson(books: readonly LayerBook[], links: readonly LinkRow[], ref: PersonRef): PersonRef[] {
  const book = books.find((b) => b.familyId === ref.familyId);
  const id = book?.canon(ref.personId);
  if (!book || !id || !book.members.has(id)) return [];
  return new People(books, links).of(id).map((m) => ({ familyId: m.familyId, personId: m.id }));
}

/**
 * Р3б: человеку открыта только часть книг семьи (visible). Скрепки считаются по всем книгам, а дальше идут только открытые:
 *   books, links — открытые книги и связи между ними (в том числе те, что держатся через закрытую книгу), готово для assembleFamily;
 *   elsewhere    — «Ещё N человек — в других книгах семьи»: люди древа, которых нет ни в одной открытой книге. Один человек в двух
 *                  закрытых книгах — один. Кроме этого числа из закрытых книг не выходит ничего: ни имён, ни id, ни подписей.
 */
export function onlyBooks(all: readonly LayerBook[], links: readonly LinkRow[], visible: ReadonlySet<string>): { books: LayerBook[]; links: LinkRow[]; elsewhere: number } {
  const kept: LinkRow[] = [];
  let elsewhere = 0;
  for (const g of new People(all, links).groups()) {
    const mine = g.filter((m) => visible.has(m.familyId));
    if (!mine.length && g.some((m) => m.placed)) elsewhere++;
    mine.slice(1).forEach((m, i) => kept.push({ family_a: mine[i]!.familyId, person_a: mine[i]!.id, family_b: m.familyId, person_b: m.id, origin: "auto", state: "active", created_at: "" }));
  }
  return { books: all.filter((b) => visible.has(b.familyId)), links: kept, elsewhere };
}

// ---------------- дальность ветвей ----------------

/** up — рассказчик и его предки, down — потомки кровной линии, side — братья без общих родителей в древе (§3.6), spouse — супруги */
type Mode = "up" | "down" | "side" | "spouse";
export type Step = "P" | "C" | "B" | "S" | "X";
/** Соседи человека (группы): к кому и каким шагом. Порядок постоянный */
export type Steps = (id: string) => { to: string; step: Step }[];
/** Родство словом, которое рёбрами не выразить: от одного человека к другому по пути */
export interface TiePath {
  from: string;
  to: string;
  path: readonly Step[];
}

interface Reach {
  /** Человек (группа) → дальность; только раскрытые */
  open: Map<string, number>;
  /** Свёрнутые: человек → за кем он */
  folded: Map<string, string>;
  /** За кем свёрнуто → дальность ветви */
  gates: Map<string, number>;
  /** За кем свёрнуто → чья карточка это показывает: он сам, а безымянный или скрытый — ближайший видимый перед ним */
  cards: Map<string, string>;
  /** Открытые по просьбе ветви (карточки) */
  opened: string[];
  /** Через кого дошли */
  via: Map<string, string>;
}

/** Шаги между людьми всех книг: рёбра и слова родства — люди без рёбер («двоюродный дед») стоят по пути слова через безымянных. */
export function stepGraph(books: readonly LayerBook[], people: People, kin: Kinship, ties: readonly TiePath[] = []): Steps {
  const extra = new Map<string, { to: string; step: Step }[]>();
  const link = (a: string, b: string, step: Step) => {
    const back: Record<Step, Step> = { P: "C", C: "P", B: "B", S: "S", X: "X" };
    extra.set(a, [...(extra.get(a) ?? []), { to: b, step }]);
    extra.set(b, [...(extra.get(b) ?? []), { to: a, step: back[step] }]);
  };
  let blank = 0;
  const walk = (from: string, to: string, path: readonly Step[]) => {
    let at = from;
    path.forEach((step, i) => {
      const next = i === path.length - 1 ? to : `?${blank++}`;
      if (next !== at) link(at, next, step);
      at = next;
    });
  };
  for (const book of books) {
    for (const c of book.claims) {
      const [p, n] = [book.members.get(book.canon(c.person)), book.members.get(book.canon(c.narrator))];
      if (!p?.placed || !n?.placed || !p.node.loose || p.id === n.id) continue;
      walk(people.key(n.id), people.key(p.id), claimPath(c));
    }
  }
  for (const t of ties) walk(t.from, t.to, t.path);
  const known = new Map<string, { to: string; step: Step }[]>();
  return (id) => {
    const had = known.get(id);
    if (had) return had;
    const list = [
      ...[...(kin.parents.get(id) ?? [])].map((to) => ({ to, step: "P" as const })),
      ...[...(kin.children.get(id) ?? [])].map((to) => ({ to, step: "C" as const })),
      ...[...(kin.siblings.get(id) ?? [])].map((to) => ({ to, step: "B" as const })),
      ...[...(kin.spouses.get(id) ?? [])].map((to) => ({ to, step: "S" as const })),
      ...(extra.get(id) ?? []),
    ].sort((x, y) => (x.to < y.to ? -1 : x.to > y.to ? 1 : x.step < y.step ? -1 : 1));
    known.set(id, list);
    return list;
  };
}

/** Путь слова родства. «Дальняя родня»: как именно — неизвестно (X), раскрываем только по просьбе */
export function claimPath(c: Claim): Step[] {
  const path = [...(c.kin.path ?? ROLE_PATH[c.kin.role])] as Step[];
  return path.length ? path : ["X"];
}

/**
 * Кто раскрыт и кто свёрнут, если смотреть от root. card — у кого есть карточка: у безымянного по пути слова и (Р5б) у скрытого от
 * Рода её нет, поэтому его ветвь держит ближайший видимый человек перед ним и открывается ветвь тоже через него.
 */
export function reachFrom(root: string, steps: Steps, people: People, kin: Kinship, opened: ReadonlySet<string> | "all", card: (id: string) => boolean = (id) => people.members.has(id)): Reach {
  const open = new Map<string, number>();
  const gates = new Map<string, number>();
  const cards = new Map<string, string>();
  const via = new Map<string, string>();
  const openedHere = new Set<string>();
  const seen = new Set<string>();
  const crossed = new Set<string>();
  let level: [string, Mode, string?][] = [[root, "up"]];
  for (let k = 0; level.length; k++) {
    const next: [string, Mode, string?][] = [];
    const queue = [...level];
    const cross = (id: string) => {
      if (crossed.has(id)) return;
      crossed.add(id);
      let at = id;
      while (!card(at) && via.has(at)) at = via.get(at)!;
      cards.set(id, at);
      if (opened === "all" || opened.has(at)) {
        openedHere.add(at);
        next.push([id, "up"]); // дальше — кровная линия самого супруга
      } else gates.set(id, k + 1);
    };
    while (queue.length) {
      const [id, mode, from] = queue.shift()!;
      if (seen.has(`${id} ${mode}`)) continue;
      seen.add(`${id} ${mode}`);
      if (!open.has(id)) {
        open.set(id, k);
        if (from !== undefined) via.set(id, from);
      }
      const go = (to: string, m: Mode) => queue.push([to, m, id]);
      for (const { to, step } of steps(id)) {
        if (step === "X") {
          // «родня», а какая — не сказано: сам переход и есть ветвь — свёрнут, пока не попросили
          cross(id);
          if (openedHere.has(cards.get(id)!)) next.push([to, "up", id]);
        } else if (mode === "spouse") {
          // ребёнок, у которого в книгах назван только этот родитель, — ребёнок пары, а не чужая ветвь
          if (step === "C" && kin.parents.get(to)?.size === 1) go(to, "down");
        } else if (step === "S") go(to, "spouse");
        else if (step === "C") go(to, "down");
        else if (step === "B") go(to, mode === "up" ? "side" : mode);
        else go(to, mode === "up" ? "up" : "spouse"); // второй родитель племянника или известный родитель брата — виден, его родня — нет
      }
      if (mode === "spouse") cross(id);
    }
    level = next;
  }
  // за каждым нераскрытым переходом — все, до кого дошли только через него
  const folded = new Map<string, string>();
  const queue = [...gates].sort((x, y) => x[1] - y[1]).map(([id]) => [id, id] as const);
  const walked = new Set<string>();
  while (queue.length) {
    const [id, gate] = queue.shift()!;
    for (const { to } of steps(id)) {
      if (open.has(to) || walked.has(to)) continue;
      walked.add(to);
      if (people.members.has(to)) folded.set(to, gate);
      queue.push([to, gate]);
    }
  }
  return { open, folded, gates, cards, opened: [...openedHere], via };
}

// ---------------- одно древо ----------------

export interface FamilyCard {
  /** id карточки в model.nodes */
  id: string;
  /** Книги, где этот человек есть; storytellerId — он рассказчик этой книги («есть книга») */
  books: (PersonRef & { storytellerId: string | null; storyIds: string[] })[];
  /** В открытой книге человека нет — карточка из этой книги («из книги …»); null — есть */
  from: string | null;
  /** Как его зовут в других книгах, если иначе: «В других книгах: Мария Сергеевна» */
  otherNames: string[];
  /** Годы рождения и смерти по книгам, если расходятся: «годы 1931 / 1932». Сходятся — пусто */
  birthYears: number[];
  deathYears: number[];
  /** Кто он, словами рассказов других книг (только экран) */
  about: { familyId: string; text: string }[];
  /** Дальность: 0 — кровная линия и супруги, 1 — родня супруга… */
  distance: number;
}

export interface FamilyBranch {
  /** Карточка, за которой ветвь: «Ещё 12 человек — линия папы» */
  gate: string;
  count: number;
  distance: number;
}

export const byDistance = (x: FamilyBranch, y: FamilyBranch): number => x.distance - y.distance || y.count - x.count || (x.gate < y.gate ? -1 : 1);

export interface FamilyLayer {
  /** Готовая модель для TreeView: та же, что у древа книги */
  model: TreeModel;
  cards: Record<string, FamilyCard>;
  /** Свёрнутые ветви — только число: ни имён, ни id в ответе нет */
  branches: FamilyBranch[];
  /** Ветви, раскрытые по opened */
  opened: string[];
  /** Книги, до которых от открытой не дойти: «Эти книги пока не связаны» */
  apart: string[];
  /** Р4а: люди без связей, которых рассказчик СВОЕЙ книги назвал словом родства («внучка Алина»): карточки обоих и слово */
  said: SaidKin[];
}

/** Кем приходится person рассказчику narrator (id карточек): ряд от него (+2 — внуки) и слово по-русски */
export interface SaidKin {
  person: string;
  narrator: string;
  rel: number;
  word: string;
}

export interface AssembleOptions {
  /** Какую книгу открыли */
  openFamilyId: string;
  /** Рассказчик открытой книги, от чьего лица подписи (нет — первый) */
  viewer?: string | null;
  /** За кем раскрыть свёрнутые ветви (id карточек), "all" — всё */
  opened?: readonly string[] | "all";
  layout?: LayoutOptions;
}

export function assembleFamily(list: readonly LayerBook[], links: readonly LinkRow[], opts: AssembleOptions): FamilyLayer | null {
  const home = list.find((b) => b.familyId === opts.openFamilyId);
  if (!home) return null;
  // открытая книга первой, остальные — по id: древо не зависит от порядка, в котором книги прочитали
  const books = [home, ...list.filter((b) => b !== home).sort((x, y) => (x.familyId < y.familyId ? -1 : 1))];
  const people = new People(books, links);
  const kin = new Kinship(books, people);
  const st = home.source.storytellers.find((s) => s.id === opts.viewer && s.entity_id) ?? home.source.storytellers.find((s) => s.id === home.model.nodes.find((n) => n.isViewer)?.storytellerId);
  const root = st?.entity_id ? home.canon(st.entity_id) : null;

  const known = (ids: readonly string[]) => new Set(ids.filter((id) => people.members.has(id)).map((id) => people.key(id)));
  const reach: Reach = root && people.members.has(root)
    ? reachFrom(people.key(root), stepGraph(books, people, kin), people, kin, opts.opened === "all" ? "all" : known(opts.opened ?? []))
    : { open: new Map(), folded: new Map(), gates: new Map(), cards: new Map(), opened: [], via: new Map() };

  // видны: раскрытые и все люди открытой книги; остальные — числом
  const order = new Map(books.map((b, i) => [b.familyId, i]));
  const main = (group: readonly Member[]) => mainMember(group, home.familyId, order);
  const id = new Map<string, string>(); // группа → id карточки
  const shown: Member[][] = [];
  for (const g of people.groups()) {
    const key = people.key(g[0]!.id);
    const mine = g.find((m) => m.familyId === home.familyId);
    if (!mine && !(reach.open.has(key) && g.some((m) => m.placed))) continue;
    id.set(key, (mine ?? main(g)).id);
    shown.push(g);
  }
  const cardId = (member: string) => (people.members.has(member) ? id.get(people.key(member)) : undefined);

  const entities = shown.map((g) => mergeEntity(g, main(g), home, id.get(people.key(g[0]!.id))!));
  const relations: TreeEdge[] = books.flatMap((b) =>
    b.model.edges.flatMap((e) => {
      const [from, to] = [cardId(e.from_entity_id), cardId(e.to_entity_id)];
      return from && to && from !== to ? [{ ...e, from_entity_id: from, to_entity_id: to }] : [];
    }),
  );
  const others = books.slice(1);
  // у рассказчика двух книг карточку подписывает открытая: её рассказчики — последними
  const storytellers = [...others, home].flatMap((b) => b.source.storytellers.flatMap((s) => (s.entity_id && cardId(b.canon(s.entity_id)) ? [{ ...s, entity_id: cardId(b.canon(s.entity_id))! }] : [])));
  const claims: Claim[] = books.flatMap((b) =>
    b.claims.flatMap((c) => {
      const [person, narrator] = [cardId(b.canon(c.person)), cardId(b.canon(c.narrator))];
      return person && narrator && person !== narrator ? [{ ...c, person, narrator }] : [];
    }),
  );
  const src: TreeSource = { ...home.source, entities, relations, storytellers, chapters: home.source.chapters };
  const model = layoutTree(src, claims, st?.id ?? null, opts.layout);

  const cards: Record<string, FamilyCard> = {};
  const group = new Map(shown.map((g) => [id.get(people.key(g[0]!.id))!, g]));
  for (const n of [...model.nodes, ...model.hidden, ...model.others]) {
    const g = group.get(n.id)!;
    const mine = g.find((m) => m.familyId === home.familyId);
    n.ownPhoto = Boolean(mine?.entity.photo_url); // «Убрать фото» — только у фото этой книги
    softStepParent(n, people.key(n.id), root && people.members.has(root) ? people.key(root) : null, people, kin);
    if (n.kinOnly && !n.label && !mine) n.name = `${n.name} (${narratorName(books, main(g))})`; // чья мама — иначе непонятно
    cards[n.id] = cardOf(n, g, mine ?? null, main(g), reach.open.get(people.key(n.id)) ?? 0);
  }
  const counts = new Map<string, FamilyBranch>();
  for (const [key, gate] of reach.folded) {
    if (id.has(key) || !people.of(key).some((m) => m.placed)) continue;
    const card = id.get(reach.cards.get(gate)!)!;
    const b = counts.get(card);
    counts.set(card, { gate: card, count: (b?.count ?? 0) + 1, distance: Math.min(b?.distance ?? Infinity, reach.gates.get(gate)!) });
  }
  const branches = [...counts.values()].sort(byDistance);
  const met = (b: LayerBook) => [...b.members.values()].some((m) => m.placed && (reach.open.has(people.key(m.id)) || reach.folded.has(people.key(m.id))));
  // в общей модели подпись даёт только рассказчик открытой книги; слова остальных — отсюда, каждое от лица своего рассказчика
  const said = books.flatMap((b) => {
    const narrator = b.model.viewer ? cardId(b.model.viewer) : undefined;
    if (!narrator) return [];
    return [...b.model.nodes, ...b.model.hidden].flatMap((n): SaidKin[] => {
      const person = n.loose && n.rel !== null && n.label ? cardId(n.id) : undefined;
      return person ? [{ person, narrator, rel: n.rel!, word: n.label!.ru }] : [];
    });
  });
  return { model, cards, branches, opened: reach.opened.map((k) => id.get(k)!), apart: others.filter((b) => !met(b)).map((b) => b.familyId), said };
}

const updatedAt = (m: Member) => (m.entity as TreePerson & Partial<Pick<FamilyEntity, "updated_at">>).updated_at ?? "";

/** Чьё написание главное (§3.2): открытая книга → книга, где он рассказчик → последняя правка семьи. «Отец» — не написание. */
export function mainMember(group: readonly Member[], home: string, order: ReadonlyMap<string, number>): Member {
  const rank = (m: Member) => [m.node.kinOnly ? 1 : 0, m.familyId === home ? 0 : 1, m.node.storytellerId || m.narrator ? 0 : 1, m.entity.source === "family" ? 0 : 1];
  return [...group].sort((x, y) => {
    const [a, b] = [rank(x), rank(y)];
    const i = a.findIndex((v, k) => v !== b[k]);
    return i >= 0 ? a[i]! - b[i]! : updatedAt(y).localeCompare(updatedAt(x)) || order.get(x.familyId)! - order.get(y.familyId)!;
  })[0]!;
}

export function mergeEntity(g: readonly Member[], main: Member, home: Pick<LayerBook, "familyId">, id: string): TreePerson {
  const mine = g.find((m) => m.familyId === home.familyId) ?? null;
  const inOrder = [mine, main, ...g].filter((m): m is Member => m !== null);
  const kin = main.node.kinOnly && !mine ? parseKin(main.entity.name_ru) : null; // «апа» чужой книги — не «апа» нашего рассказчика
  return {
    ...(mine ?? main).entity,
    id,
    family_id: home.familyId,
    name_ru: kin ? plainName(kin.role, kin.gender ?? main.gender) : main.entity.name_ru,
    name_ko: first([main.node.kinOnly ? null : main.node.nameKo, ...inOrder.filter((m) => !m.node.kinOnly).map((m) => m.node.nameKo)]),
    birth_year: first(inOrder.map((m) => m.node.birthYear)),
    death_year: first(inOrder.map((m) => m.node.deathYear)),
    gender: first(inOrder.map((m) => m.gender)),
    description: mine?.entity.description ?? null,
    story_ids: mine?.node.storyIds ?? [],
    same_as: null,
    photo_url: first(inOrder.map((m) => m.node.photo)),
    birth_place: first(inOrder.map((m) => m.node.place)),
  };
}

function narratorName(books: readonly LayerBook[], m: Member): string {
  const book = books.find((b) => b.familyId === m.familyId)!;
  return [...book.model.nodes, ...book.model.hidden].find((n) => n.isViewer)?.name ?? book.source.storytellers[0]?.name ?? "";
}

export function cardOf(n: TreeNode, g: readonly Member[], mine: Member | null, main: Member, distance: number): FamilyCard {
  const fold = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  const seen = new Set([fold(n.name), fold(n.realName ?? "")]);
  const otherNames: string[] = [];
  for (const m of g) {
    const name = m.node.realName;
    if (!name || isKinOnlyName(name) || seen.has(fold(name))) continue;
    seen.add(fold(name));
    otherNames.push(name);
  }
  const apart = (years: (number | null)[]) => {
    const all = [...new Set(years.filter((y): y is number => y !== null))].sort((a, b) => a - b);
    return all.length > 1 ? all : [];
  };
  return {
    id: n.id,
    books: g.map((m) => ({ familyId: m.familyId, personId: m.id, storytellerId: m.node.storytellerId, storyIds: m.node.storyIds })),
    from: mine ? null : main.familyId,
    otherNames,
    birthYears: apart(g.map((m) => m.node.birthYear)),
    deathYears: apart(g.map((m) => m.node.deathYear)),
    about: g.filter((m) => m !== mine && m.entity.description?.trim()).map((m) => ({ familyId: m.familyId, text: m.entity.description!.trim() })),
    distance,
  };
}
