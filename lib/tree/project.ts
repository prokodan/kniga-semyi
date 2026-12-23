// Р5б (флаг rod_v1, docs/v3/ROD.md §3.3, §3.4, §3.6): что из книги видит Род. Чистые функции без базы и ИИ.
//
//   ancestorLine(book, anchors) — кто в «линии предка»: якорь, его предки, потомки, братья без общих родителей в древе и супруги;
//   rodViews(book, …)           — «не видно / имя / имя и годы» о каждом человеке: решает только lib/rod/rules.ts (personView);
//   projectBook(book, …)        — книга для чужих глаз. В ней НЕТ того, чего Роду не показывают: описания, фото, места рождения, глав,
//                                 фактов, рассказчиков, людей вне линии. Скрытый остаётся безымянной точкой (masked) — на ней держатся
//                                 линия и дальность; сборка (rod-tree.ts) её не показывает и не считает.
//
// Линия и дальность считаются по полному древу книги, и только потом убираются скрытые (§3.6).
import { personView, type DisplayRules, type PersonView } from "@/lib/rod/rules";
import type { LineStart, RodLine, RodTeller } from "@/lib/rod/state";
import type { RodMode } from "@/lib/types";
import type { TreePerson } from "./build";
import { parseKin, plainName } from "./kinship";
import { Kinship, People, stepGraph, type LayerBook, type Member, type Steps } from "./layers";
import { yearsText, type TreeNode } from "./layout";

/** Решения книги о своих людях и правила показа. Наборы — id людей: главных записей или склеенных с ними. */
export interface RodPrivacy {
  rules: DisplayRules;
  now: Date;
  hidden: ReadonlySet<string>;
  deceased: ReadonlySet<string>;
  consented: ReadonlySet<string>;
  /** «Не показывать детей Роду» у этой книги */
  hideChildren: boolean;
}

/** Книга глазами Рода */
export interface RodBook extends LayerBook {
  /** Для Рода их нет: ни имени, ни числа. Только для расчёта линии и дальности */
  masked: ReadonlySet<string>;
  /** Рассказчик, от которого считаем: id человека (может быть скрыт) */
  narrator: string | null;
  /** storytellers.id → человек: для ответов «Кто он вашему рассказчику?» */
  narrators: ReadonlyMap<string, string>;
}

/** Древо одной книги шагами */
function stepsOf(book: LayerBook): { steps: Steps; kin: Kinship } {
  const people = new People([book], []);
  const kin = new Kinship([book], people);
  return { steps: stepGraph([book], people, kin), kin };
}

/** Все, до кого доходим из start по next */
function walk(start: Iterable<string>, next: (id: string) => Iterable<string>): Set<string> {
  const seen = new Set(start);
  for (const id of seen) for (const n of next(id)) seen.add(n);
  return seen;
}

const narratorsOf = (book: LayerBook): Map<string, string> =>
  new Map(book.source.storytellers.flatMap((s) => (s.entity_id && book.members.has(book.canon(s.entity_id)) ? [[s.id, book.canon(s.entity_id)] as const] : [])));

/** Люди этой книги — главные записи; чужие и неизвестные id отброшены */
const known = (book: LayerBook, ids: Iterable<string>) => [...new Set([...ids].map((id) => book.canon(id)))].filter((id) => book.members.has(id));

/**
 * Линия предка (§3.3, §3.6). Якорей несколько — линии складываются; якоря нет — от рассказчика, который ответил «Кто он вашему
 * рассказчику?». Нет и ответа — не видно никого: линия «просто от рассказчика» показала бы второму Роду родню первого (§8.7).
 * Ответил «брат» или «сестра» — линия от него, как от якоря; любое другое слово — он сам, его потомки и супруги, без предков и братьев.
 * Так же и человек, которого соединили обычной скрепкой (joined): кто он — сказано, с чьей стороны родня — нет (#1807).
 * Свёрнуто в правила:
 *   вверх   — якоря и все их известные предки;
 *   вбок    — брат или сестра любого из них без общего родителя в древе (и брат брата): дети общих неизвестных родителей;
 *   вниз    — все потомки тех и других;
 *   супруги — всех этих людей, и второй родитель их детей. Родня супруга и известный родитель такого брата — вне линии.
 * Не ясно, входит ли человек, — не входит: брат потомка, у которого нет общего с ним родителя, остаётся за линией.
 */
export function ancestorLine(book: LayerBook, from: LineStart): Set<string> {
  const { steps, kin } = stepsOf(book);
  const by = (step: string) => (id: string) => steps(id).filter((s) => s.step === step).map((s) => s.to);
  const own = known(book, from.anchors);
  const told = narratorsOf(book);
  const tellers = own.length ? [] : (from.narrators ?? []).flatMap((n) => (told.has(n.id) ? [{ person: told.get(n.id)!, up: n.up }] : []));
  const start = own.length ? own : tellers.filter((n) => n.up).map((n) => n.person);
  const up = walk(start, by("P"));
  const related = (a: string, b: string) => kin.common(a, b).parents.length > 0;
  const side = walk(up, (id) => by("B")(id).filter((x) => !related(id, x)));
  const joined = own.length ? [] : known(book, from.joined ?? []);
  const blood = walk([...side, ...tellers.map((n) => n.person), ...joined], by("C"));
  const line = new Set(blood);
  for (const id of blood) {
    for (const s of by("S")(id)) line.add(s);
    // второй родитель ребёнка: муж или жена, даже если браком это в книге не названо
    for (const c of by("C")(id)) for (const p of by("P")(c)) line.add(p);
  }
  return new Set([...line].filter((id) => book.members.has(id)));
}

/** Поколений вниз от рассказчика (несколько рассказчиков — от старшего: так человек скорее ребёнок, а это строже). Не дойти — нет. */
function generations(book: LayerBook, steps: Steps): Map<string, number> {
  const out = new Map<string, number>();
  const starts = new Set([...narratorsOf(book).values(), ...(book.model.viewer ? [book.model.viewer] : [])]);
  for (const start of starts) {
    const gen = new Map([[start, 0]]);
    for (const [id, g] of gen) {
      for (const { to, step } of steps(id)) if (step !== "X" && !gen.has(to)) gen.set(to, g + (step === "P" ? -1 : step === "C" ? 1 : 0));
    }
    for (const [id, g] of gen) out.set(id, Math.max(out.get(id) ?? -Infinity, g));
  }
  return out;
}

/** Что видно Роду о каждом человеке книги. Сами правила — только personView. */
export function rodViews(book: LayerBook, p: RodPrivacy): Map<string, PersonView> {
  const canon = (ids: ReadonlySet<string>) => new Set([...ids].map((id) => book.canon(id)));
  const [hidden, deceased, consented] = [canon(p.hidden), canon(p.deceased), canon(p.consented)];
  const gen = generations(book, stepsOf(book).steps);
  return new Map(
    [...book.members.values()].map((m) => [
      m.id,
      personView(
        { birth_year: m.node.birthYear, death_year: m.node.deathYear, deceased: deceased.has(m.id), generation: gen.get(m.id) ?? null },
        { rules: p.rules, now: p.now, hidden: hidden.has(m.id), hideChildren: p.hideChildren, consent: consented.has(m.id) },
      ),
    ]),
  );
}

/** Люди древа: те, кто стоит на нём, и связанные с якорем или скрепкой. «Ещё в рассказах» (соседка, учитель) Роду не показываем. */
function treePeople(book: LayerBook, linked: readonly string[]): Set<string> {
  const { steps } = stepsOf(book);
  const near = walk(known(book, linked), (id) => steps(id).map((s) => s.to));
  return new Set([...book.members.values()].filter((m) => m.placed || near.has(m.id)).map((m) => m.id));
}

export interface Projection extends RodPrivacy {
  mode: RodMode;
  /** Якоря этой книги в этом Роде */
  anchors: readonly string[];
  /** Её рассказчики, ответившие «Кто он вашему рассказчику?»: линия от них, пока якоря нет */
  narrators?: readonly RodTeller[];
  /** Её люди в скрепках, пока якоря нет: линия от них — только вниз */
  joined?: readonly string[];
  /** Все её люди со скрепками этого Рода */
  linked?: readonly string[];
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function projectBook(book: LayerBook, p: Projection): RodBook {
  const tree = treePeople(book, [...p.anchors, ...(p.joined ?? []), ...(p.linked ?? [])]);
  const line = p.mode === "all" ? null : ancestorLine(book, p); // всё, кроме явного «всё древо», — линия
  const inside = (id: string) => tree.has(id) && (!line || line.has(id));
  const views = rodViews(book, p);
  const narrators = new Map([...narratorsOf(book)].filter(([, id]) => inside(id)));
  const told = new Set(narrators.values());
  const members = new Map<string, Member>();
  const masked = new Set<string>();
  for (const m of book.members.values()) {
    if (!inside(m.id)) continue;
    const view = views.get(m.id) ?? "hide";
    if (view === "hide") masked.add(m.id);
    members.set(m.id, foreign(m, view, told.has(m.id)));
  }
  const viewer = book.model.viewer;
  return {
    familyId: book.familyId,
    source: { familyId: book.familyId, storytellers: [], chapters: [], relations: [], entities: [] },
    claims: book.claims
      .map((c) => ({ ...c, person: book.canon(c.person), narrator: book.canon(c.narrator) }))
      .filter((c) => members.has(c.person) && members.has(c.narrator)),
    model: {
      viewer: null, nodes: [], hidden: [], chips: [], lines: [], capsules: [], rows: [], width: 0, height: 0, focus: null, homes: [], others: [], couples: [],
      edges: book.model.edges
        .filter((e) => members.has(e.from_entity_id) && members.has(e.to_entity_id))
        .map((e) => ({ from_entity_id: e.from_entity_id, to_entity_id: e.to_entity_id, kind: e.kind, source: "auto" as const })),
    },
    members,
    canon: book.canon,
    masked,
    narrator: viewer && members.has(viewer) ? viewer : null,
    narrators,
  };
}

/** Человек чужой книги: перечислено всё, что уходит, — остальное не копируем. */
function foreign(m: Member, view: PersonView, narrator: boolean): Member {
  const show = view !== "hide";
  const full = view === "full";
  const kin = m.node.kinOnly ? parseKin(m.entity.name_ru) : null;
  const name = !show ? "" : kin ? capital(plainName(kin.role, kin.gender ?? m.gender)) : m.entity.name_ru;
  const nameKo = show && !m.node.kinOnly ? m.node.nameKo : null;
  const [birth, death] = full ? [m.node.birthYear, m.node.deathYear] : [null, null];
  const node: TreeNode = {
    id: m.id,
    name,
    nameKo,
    realName: show ? m.node.realName : null,
    years: yearsText(birth, death),
    birthYear: birth,
    deathYear: death,
    gender: full ? m.node.gender : null,
    label: null,
    storytellerId: null,
    isViewer: false,
    loose: m.node.loose,
    kinOnly: m.node.kinOnly,
    checked: false,
    gen: 0,
    rel: null,
    x: 0,
    y: 0,
    chapters: 0,
    storyIds: [],
    photo: null,
    ownPhoto: false,
    place: null,
  };
  const entity: TreePerson & { updated_at?: string } = {
    id: m.id,
    family_id: m.familyId,
    kind: "person",
    name_ru: name,
    name_ko: nameKo,
    description: null,
    story_ids: [],
    source: m.entity.source,
    birth_year: birth,
    death_year: death,
    gender: full ? m.entity.gender : null,
    same_as: null,
    photo_url: null,
    birth_place: null,
    updated_at: (m.entity as { updated_at?: string }).updated_at,
  };
  // пол ребёнка наружу не уходит; здесь он нужен, чтобы сказать «внучка», а не «внук»
  return { familyId: m.familyId, id: m.id, node, entity, placed: true, narrator, names: show && node.realName ? [node.realName] : [], ko: nameKo ? [nameKo] : [], gender: show ? m.gender : null, birthYears: birth ? [birth] : [] };
}

/**
 * Линия книги для хранилища Рода (lib/rod/state.ts): какие её люди остаются в режиме «только линия предка» — со склеенными записями,
 * и сколько людей, которых родня видит сейчас, она видеть перестанет.
 */
export function rodLine(book: LayerBook, from: LineStart, privacy: RodPrivacy): RodLine {
  const tree = treePeople(book, [...from.anchors, ...(from.joined ?? [])]);
  const line = ancestorLine(book, from);
  const inside = new Set(book.source.entities.filter((e) => e.kind === "person" && line.has(book.canon(e.id))).map((e) => e.id));
  for (const id of line) inside.add(id);
  const views = rodViews(book, privacy);
  const outside = [...tree].filter((id) => !line.has(id) && views.get(id) !== "hide").length;
  return { inside, outside };
}
