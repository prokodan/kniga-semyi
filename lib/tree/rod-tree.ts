// Р5б (флаг rod_v1, docs/v3/ROD.md §3.2–3.4, §3.6): слой «Род» — открытая книга целиком и книги других семей в проекции (project.ts).
// Чистые функции без базы и ИИ. Чужие книги приходят сюда уже без описаний, фото, мест, глав и людей вне линии; здесь убираются
// скрытые, сворачиваются дальние ветви и собирается модель для TreeView.
//
//   assembleRod(home, books, rod, opts) — древо Рода: model, cards, branches («Ещё N человек — родня жены»), dashed («родня» пунктиром
//   там, где людей соединял скрытый), islands (семьи, у которых связи с этой книгой ещё нет, §12 случай 10).
//
// Чего в ответе нет: имён и числа скрытых, имён свёрнутых, id тех и других. Просьба открыть ветвь понимает только id карточек,
// которые сейчас видны: чужой, свёрнутый, скрытый и выдуманный id ведут себя одинаково — ничего не меняется.
import type { RodKinClaim, RodLink } from "@/lib/types";
import type { LinkRow } from "@/lib/db/links/store";
import type { Claim, TreeEdge, TreeSource } from "./build";
import { parseKin, type Kin } from "./kinship";
import { parseKinPhrase } from "./kin-phrase";
import { labelFor } from "./labels";
import { bookPeople, byDistance, cardOf, claimPath, Kinship, mainMember, mergeEntity, People, reachFrom, softStepParent, stepGraph, type FamilyBranch, type FamilyCard, type LayerBook, type Member, type PersonSide, type Step, type Steps, type TiePath } from "./layers";
import { layoutTree, type LayoutOptions, type TreeModel } from "./layout";
import type { RodBook } from "./project";

/** Связь через человека, которого в древе Рода нет: рисуем пунктиром, подпись — «родня» */
export interface RodDash {
  a: string;
  b: string;
}

export interface RodBranch extends FamilyBranch {
  /** Чья это родня, сказать нельзя (между карточкой и ветвью — скрытый или безымянный): подпись просто «родня» */
  neutral: boolean;
}

interface RodPart {
  /** Готовая модель для TreeView */
  model: TreeModel;
  cards: Record<string, FamilyCard>;
  /** Свёрнутые ветви — только число */
  branches: RodBranch[];
  dashed: RodDash[];
}

/** Семья без связи с открытой книгой: отдельное древо рядом */
export interface RodIsland extends RodPart {
  /** Книги, чьи люди на острове */
  familyIds: string[];
  /** Карточка рассказчика, от чьего лица подписи; null — подписей нет */
  narrator: string | null;
}

export interface RodTree extends RodPart {
  /** Раскрытые ветви: id карточек */
  opened: string[];
  islands: RodIsland[];
}

export interface RodTreeOptions {
  /** Рассказчик открытой книги, от чьего лица подписи (нет — первый) */
  viewer?: string | null;
  opened?: readonly string[] | "all";
  layout?: LayoutOptions;
  /** Сколько людей показываем сразу; дальние сверх этого — свёрнуты числом (lib/rod/limits.ts) */
  limit: number;
}

/** «Кто он вашему рассказчику?» — свободное слово. Не поняли — «родня»: как именно, не угадываем. */
export function answerKin(word: string): Kin {
  const got = parseKinPhrase(word);
  const kin = got === null ? parseKin(word) : got === "unclear" ? null : got.kin;
  return kin ?? { role: "far", gender: null, side: null, gen: 0, ru: "родня" };
}

const GEN: Record<Step, number> = { P: -1, C: 1, B: 0, S: 0, X: 0 };

/** Кто с кем соединён */
class Joined {
  private readonly up = new Map<string, string>();
  top(id: string): string {
    let at = id;
    for (let u = this.up.get(at); u !== undefined; u = this.up.get(at)) at = u;
    return at;
  }
  join(a: string, b: string): boolean {
    const [x, y] = [this.top(a), this.top(b)];
    if (x === y) return false;
    this.up.set(y, x);
    return true;
  }
}

export function assembleRod(home: LayerBook, others: readonly RodBook[], rod: { links: readonly RodLink[]; claims: readonly RodKinClaim[] }, opts: RodTreeOptions): RodTree {
  const guests = others.filter((b) => b.familyId !== home.familyId).sort((x, y) => (x.familyId < y.familyId ? -1 : 1));
  const books: LayerBook[] = [home, ...guests];
  const guestOf = new Map(guests.map((b) => [b.familyId, b]));
  const people = new People(books, rod.links.flatMap(linkRow));
  /** Эта запись о человеке Роду видна (люди открытой книги — всегда) */
  const seen = (m: Member) => !guestOf.get(m.familyId)?.masked.has(m.id);
  const faces = (key: string) => people.of(key).filter(seen);
  const isCard = (key: string) => faces(key).length > 0;
  const { edges: ties, paths, claims: tieClaims } = answers(home, guestOf, people, rod.claims);
  const kin = new Kinship(books, people, ties);
  const steps = stepGraph(books, people, kin, paths);

  const order = new Map(books.map((b, i) => [b.familyId, i]));
  const main = (g: readonly Member[]) => mainMember(g, home.familyId, order);
  const cardKey = (key: string) => {
    const g = faces(key);
    return (g.find((m) => m.familyId === home.familyId) ?? main(g)).id;
  };
  const visibleMember = (id: string) => {
    const m = people.members.get(id);
    return m && seen(m) ? people.key(id) : null;
  };
  const opened = opts.opened === "all" ? "all" : new Set((opts.opened ?? []).flatMap((id) => visibleMember(id) ?? []));

  const met = new Set<string>(); // группы, которые уже показаны или посчитаны
  let left = Math.max(1, opts.limit);

  /** Древо от root: own — открытая книга (её люди видны всегда), null — остров */
  const grow = (root: string | null, own: LayerBook | null): RodPart & { opened: string[]; keys: string[] } => {
    const reach = root ? reachFrom(root, steps, people, kin, opened, isCard) : { open: new Map<string, number>(), folded: new Map<string, string>(), gates: new Map<string, number>(), cards: new Map<string, string>(), opened: [], via: new Map<string, string>() };
    const mine = own ? [...own.members.keys()].map((id) => people.key(id)) : [];
    const { kept, before } = nearest({ root, reach, steps, isCard, always: mine, asked: opened === "all" ? [] : reach.opened, limit: left });
    left = Math.max(0, left - kept.size);
    for (const k of [...kept, ...reach.open.keys(), ...reach.folded.keys()]) met.add(k);

    const id = new Map([...kept].map((k) => [k, cardKey(k)]));
    const cardId = (member: string) => {
      const key = visibleMember(member);
      return key === null ? undefined : id.get(key);
    };
    const relations: TreeEdge[] = [...books.map((b) => b.model.edges), ties].flatMap((list) =>
      list.flatMap((e) => {
        const [from, to] = [cardId(e.from_entity_id), cardId(e.to_entity_id)];
        return from && to && from !== to ? [{ ...e, from_entity_id: from, to_entity_id: to }] : [];
      }),
    );
    const claims: Claim[] = [...books.flatMap((b) => b.claims.map((c) => ({ ...c, person: b.canon(c.person), narrator: b.canon(c.narrator) }))), ...tieClaims].flatMap((c) => {
      const [person, narrator] = [cardId(c.person), cardId(c.narrator)];
      return person && narrator && person !== narrator ? [{ ...c, person, narrator }] : [];
    });
    const dashes = root ? throughHidden(root, reach.open, steps, id, isCard, relations, claims) : [];

    const model = draw(home, own, root ? id.get(root)! : null, [...kept].map((k) => mergeEntity(faces(k), main(faces(k)), home, id.get(k)!)), relations, [...claims, ...dashes.map((d) => d.claim)], opts);
    const group = new Map([...kept].map((k) => [id.get(k)!, k]));
    const cards: Record<string, FamilyCard> = {};
    for (const n of [...model.nodes, ...model.hidden, ...model.others]) {
      const key = group.get(n.id)!;
      const g = faces(key);
      const m = g.find((x) => x.familyId === home.familyId) ?? null;
      n.ownPhoto = Boolean(m?.entity.photo_url);
      n.storytellerId = m?.node.storytellerId ?? null;
      softStepParent(n, key, root, people, kin, (group) => group.filter(seen));
      n.gender = g.find((x) => x.node.gender)?.node.gender ?? null; // пол ребёнка чужой книги — только внутри слова «внучка»
      if (!m) {
        const who = main(g);
        const narrator = n.kinOnly && !n.label ? narratorName(guestOf.get(who.familyId)) : null;
        if (narrator) n.name = `${n.name} (${narrator})`; // чья мама — иначе непонятно
        n.label ??= root && model.viewer ? labelFor("?", null, null) : null;
        Object.assign(n, { checked: false, loose: false, storyIds: [], chapters: 0, photo: null, place: null });
      }
      cards[n.id] = cardOf(n, g, m, main(g), reach.open.get(key) ?? 0);
    }

    // свёрнутые: родня за браком и дальние сверх предела — у ближайшей видимой карточки
    const shownBefore = (key: string): string => {
      let at = key;
      while (!id.has(at) && before.has(at)) at = before.get(at)!;
      return id.get(at) ?? id.get(root!)!;
    };
    const folds = new Map<string, RodBranch>();
    const fold = (card: string, distance: number, neutral: boolean) => {
      const b = folds.get(card);
      folds.set(card, { gate: card, count: (b?.count ?? 0) + 1, distance: Math.min(b?.distance ?? Infinity, distance), neutral: neutral || Boolean(b?.neutral) });
    };
    for (const [key, gate] of reach.folded) {
      if (kept.has(key) || !isCard(key)) continue;
      const at = reach.cards.get(gate)!;
      fold(shownBefore(at), reach.gates.get(gate)!, at !== gate || !id.has(at));
    }
    for (const [key, distance] of reach.open) if (isCard(key) && !kept.has(key)) fold(shownBefore(key), distance, true);
    return {
      model,
      cards,
      branches: [...folds.values()].sort(byDistance),
      dashed: dashes.map(({ a, b }) => ({ a, b })),
      opened: reach.opened.flatMap((k) => id.get(k) ?? []),
      keys: [...kept],
    };
  };

  const st = home.source.storytellers.find((s) => s.id === opts.viewer && s.entity_id) ?? home.source.storytellers.find((s) => s.id === home.model.nodes.find((n) => n.isViewer)?.storytellerId);
  const root = st?.entity_id ? home.canon(st.entity_id) : null;
  const top = grow(root && people.members.has(root) ? people.key(root) : null, home);

  const islands: RodIsland[] = [];
  const empty = new Set<string>();
  for (const b of guests) {
    // первым — рассказчик; скрыт — ближайший к нему видимый; потом те, до кого и от него не дойти
    for (const start of [...(b.narrator ? [b.narrator] : []), ...[...b.members.keys()].sort()]) {
      if (left <= 0) break;
      const at = firstVisible(people.key(start), steps, isCard, empty);
      if (!at || met.has(at)) continue;
      const told = b.narrator !== null && visibleMember(b.narrator) === at;
      const { opened: more, keys, ...part } = grow(at, null);
      top.opened.push(...more.filter((x) => !top.opened.includes(x)));
      const familyIds = [...new Set(keys.flatMap((k) => faces(k).map((m) => m.familyId)))].sort();
      islands.push({ ...(told ? part : unnamed(part)), familyIds, narrator: told ? cardKey(at) : null });
    }
  }
  return { model: top.model, cards: top.cards, branches: top.branches, dashed: top.dashed, opened: top.opened, islands };
}

/** Человек Рода глазами книги */
export interface RodPerson {
  /** Есть и в открытой книге */
  mine: boolean;
  /** Его видимые записи — id людей */
  ids: string[];
  /** Чужая запись: имя и годы, как их разрешила её книга */
  side: PersonSide;
}

/** Все, кого Род показывает этой книге (свёрнутые — тоже), без раскладки: числа «что исчезнет» и имена для вопросов. */
export function rodPeople(home: LayerBook, others: readonly RodBook[], links: readonly RodLink[]): RodPerson[] {
  const guests = others.filter((b) => b.familyId !== home.familyId);
  const people = new People([home, ...guests], links.flatMap(linkRow));
  const sides = new Map<string, { mine: boolean; ids: string[]; side: PersonSide }>();
  for (const b of guests) {
    for (const side of bookPeople(b)) {
      if (b.masked.has(side.personId)) continue;
      const key = people.key(side.personId);
      const at = sides.get(key);
      if (at) at.ids.push(side.personId);
      else sides.set(key, { mine: people.of(key).some((m) => m.familyId === home.familyId), ids: [side.personId], side });
    }
  }
  return [...sides.values()];
}

/** Скрепка Рода → скрепка сборки. Ждёт ответа или на паузе — её как нет. */
export function linkRow(l: RodLink): LinkRow[] {
  if (l.state !== "active" && l.state !== "rejected") return [];
  return [{ family_a: l.family_a, person_a: l.person_a, family_b: l.family_b, person_b: l.person_b, origin: "manual", state: l.state, created_at: l.created_at }];
}

/** Ответы «Кто он вашему рассказчику?»: ближняя родня — связью, дальше — словом по пути. Брат и сестра — то же, что sibling (§3.6). */
function answers(home: LayerBook, guests: ReadonlyMap<string, RodBook>, people: People, claims: readonly RodKinClaim[]) {
  const edges: TreeEdge[] = [];
  const paths: TiePath[] = [];
  const said: Claim[] = [];
  const narratorOf = (family: string, storyteller: string) => {
    if (family !== home.familyId) return guests.get(family)?.narrators.get(storyteller);
    const id = home.source.storytellers.find((s) => s.id === storyteller)?.entity_id;
    return id ? home.canon(id) : undefined;
  };
  for (const c of [...claims].sort((x, y) => x.created_at.localeCompare(y.created_at) || (x.id < y.id ? -1 : 1))) {
    const narrator = narratorOf(c.family_id, c.storyteller_id);
    const target = (c.target_family === home.familyId ? home : guests.get(c.target_family))?.canon(c.target_person);
    if (!narrator || !target || !people.members.has(narrator) || !people.members.has(target) || people.same(narrator, target)) continue;
    const claim: Claim = { person: target, narrator, kin: answerKin(c.kin) };
    const path = claimPath(claim);
    const edge = (from: string, to: string, kind: TreeEdge["kind"]) => edges.push({ from_entity_id: from, to_entity_id: to, kind, source: "auto" });
    if (path.length === 1 && path[0] === "P") edge(target, narrator, "parent");
    else if (path.length === 1 && path[0] === "C") edge(narrator, target, "parent");
    else if (path.length === 1 && path[0] === "S") edge(narrator, target, "spouse");
    else if (path.length === 1 && path[0] === "B") edge(narrator, target, "sibling");
    else {
      paths.push({ from: people.key(narrator), to: people.key(target), path });
      said.push(claim);
    }
  }
  return { edges, paths, claims: said };
}

interface Reached {
  open: ReadonlyMap<string, number>;
  via: ReadonlyMap<string, string>;
}

/**
 * Кого показать сразу: люди открытой книги — всех; остальных — ближайших к рассказчику и к открытым карточкам, пока хватает предела.
 * asked — карточки, чьи ветви попросили открыть; before — через кого дошли: за кем сворачивать тех, кому места не хватило.
 */
function nearest(i: { root: string | null; reach: Reached; steps: Steps; isCard: (id: string) => boolean; always: readonly string[]; asked: readonly string[]; limit: number }): { kept: Set<string>; before: Map<string, string> } {
  const kept = new Set(i.always);
  const before = new Map<string, string>();
  if (!i.root) return { kept, before };
  // дорога от рассказчика до открытой карточки не сворачивается: иначе карточка повисла бы без связи
  for (const id of [i.root, ...i.asked]) for (let at: string | undefined = id; at !== undefined; at = i.reach.via.get(at)) if (i.isCard(at)) kept.add(at);
  const queue = [i.root, ...i.asked];
  const seen = new Set(queue);
  for (const id of seen) {
    if (i.isCard(id) && kept.size < i.limit) kept.add(id);
    for (const { to } of i.steps(id)) {
      if (seen.has(to) || !i.reach.open.has(to)) continue;
      before.set(to, id);
      seen.add(to);
    }
  }
  return { kept, before };
}

/**
 * Скрытый человек соединял тех, кого Род видит: чтобы древо не распалось, такие части связаны пунктиром «родня» — по одной связи на
 * часть. Скрыт крайний человек или его родня соединена и без него — пунктира нет, и заметить пропуск не по чему.
 */
function throughHidden(root: string, open: ReadonlyMap<string, number>, steps: Steps, id: ReadonlyMap<string, string>, isCard: (id: string) => boolean, relations: readonly TreeEdge[], claims: readonly Claim[]): (RodDash & { claim: Claim })[] {
  const joined = new Joined();
  for (const e of relations) joined.join(e.from_entity_id, e.to_entity_id);
  for (const c of claims) joined.join(c.narrator, c.person);
  const out: (RodDash & { claim: Claim })[] = [];
  const from = new Map<string, { card: string; gen: number }>([[root, { card: id.get(root)!, gen: 0 }]]);
  for (const [at, near] of from) {
    const here = id.get(at);
    if (here && at !== root && joined.join(near.card, here)) {
      out.push({ a: near.card, b: here, claim: { person: here, narrator: near.card, kin: { role: "far", gender: null, side: null, gen: near.gen, ru: "родня", path: "?" } } });
    }
    for (const { to, step } of steps(at)) {
      if (from.has(to) || !open.has(to) || (isCard(to) && !id.has(to))) continue;
      from.set(to, here ? { card: here, gen: GEN[step] } : { card: near.card, gen: near.gen + GEN[step] });
    }
  }
  return out;
}

/** Раскладка. Из глав открытой книги факты не берём: год «Анны» из её рассказа — не год Анны из чужой книги с тем же именем. */
function draw(home: LayerBook, own: LayerBook | null, root: string | null, entities: TreeSource["entities"], relations: TreeEdge[], claims: Claim[], opts: RodTreeOptions): TreeModel {
  const { assembler, kin, ordered } = home.source;
  const flags = { assembler, kin, ordered };
  if (own) {
    const ids = new Set(entities.map((e) => e.id));
    const storytellers = own.source.storytellers.flatMap((s) => (s.entity_id && ids.has(own.canon(s.entity_id)) ? [{ ...s, entity_id: own.canon(s.entity_id) }] : []));
    const viewer = storytellers.find((s) => s.entity_id === root)?.id ?? null;
    return layoutTree({ ...flags, familyId: own.familyId, entities, relations, storytellers, chapters: own.source.chapters.map((c) => ({ ...c, facts: null })), unclear: own.source.unclear }, claims, viewer, opts.layout);
  }
  const name = entities.find((e) => e.id === root)?.name_ru ?? "";
  const storytellers = [{ id: "island", name, name_ko: null, birth_year: null, death_year: null, photo_url: null, created_at: "", entity_id: root }];
  const model = layoutTree({ ...flags, familyId: home.familyId, entities, relations, storytellers, chapters: [] }, claims, "island", opts.layout);
  return model;
}

/** Остров, чей рассказчик скрыт: подписей «мама», «брат» нет — от чьего они лица, сказать нельзя. */
function unnamed(part: RodPart): RodPart {
  const bare = (list: TreeModel["nodes"]) => list.map((n) => ({ ...n, label: null, isViewer: false, rel: null }));
  const { model } = part;
  return { ...part, model: { ...model, viewer: null, nodes: bare(model.nodes), hidden: bare(model.hidden), others: bare(model.others), rows: model.rows.map((r) => ({ ...r, rel: null })) } };
}

/** Ближайший видимый к start, начиная с него самого. empty — где уже искали и никого нет. */
function firstVisible(start: string, steps: Steps, isCard: (id: string) => boolean, empty: Set<string>): string | null {
  if (empty.has(start)) return null;
  const seen = new Set([start]);
  for (const id of seen) {
    if (isCard(id)) return id;
    for (const { to } of steps(id)) seen.add(to);
  }
  for (const id of seen) empty.add(id);
  return null;
}

/** Имя рассказчика чужой книги — только если Роду его видно. */
function narratorName(book: RodBook | undefined): string | null {
  const m = book?.narrator && !book.masked.has(book.narrator) ? book.members.get(book.narrator) : null;
  return m?.node.realName ?? null;
}
