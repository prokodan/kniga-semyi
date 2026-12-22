// #235 → #277 → #415: древо в книге — вариант 4 «ядро + ветви + лесенка» (решения Данила 01.12, комментарий в #415).
// 1. «Наша семья» — всегда одна страница A5: бабушки и дедушки → родители → рассказчик с супругом (братья и сёстры —
//    плашками) → дети с супругами (до 8 карточек, двумя подрядами) → внуки списком имён под своим родителем.
// 2. «Ветвь <имя>» — страница на ребёнка, только если у него есть правнуки рассказчика или детей больше 8; на ядре —
//    «семья — стр. N».
// 3. «Лесенка» — родословная по одной линии, только имена (жеті ата у kz), если известно ≥ 3 предков.
// Печатные карточки без фото. Экранное древо (layout.ts) не меняется.
import type { BookTree, BookTreeBranch, BookTreeChild, BookTreeLadder, BookTreePerson, BookTreeRow } from "@/lib/book/pdf/model";
import { byAlphabet } from "@/lib/book/level/alphabet";
import { isKinOnlyName } from "./kinship";
import type { TreeSource } from "./build";
import type { TreeModel, TreeNode } from "./layout";
import { byAge, inOrder } from "./order";
import { rowLang, rowTitle, type RowLang } from "./rows";

/** Карточек в ряду на A5 (рабочая ширина ≈ 330 pt, карточка ≈ 74 pt) */
export const PER_ROW = 4;
/** Карточек детей с супругами на ядре — два подряда */
export const CHILD_CARDS = 8;
/** Детей у ребёнка рассказчика больше — своя страница «Ветвь» */
export const BRANCH_KIDS = 8;
/** Предков по линии не меньше — «лесенка» */
export const LADDER_MIN = 3;

const PARENT = /^(мама|папа|родитель)$/;
const IN_LAW = /^(свекровь|свёкор|тёща|тесть|родитель супруга)$/;
const GRAND = /^(бабушка|дедушка|дедушка или бабушка)$/;
const SIBLING = /^(сестра|брат|брат или сестра)$/;
const CHILD = /^(дочь|сын|ребёнок)$/;
const GRANDCHILD = /^(внучка|внук)$/;
const ANCESTOR = /(предок|предки|ата-баба|арғы ата|жеті ата)/i;

export function treeForBook(model: TreeModel, langs: readonly string[], opts: { source?: TreeSource } = {}): BookTree | null {
  if (model.nodes.length + model.hidden.length < 2) return null;
  const lang = rowLang(langs);
  const all = inOrder([...model.nodes, ...model.hidden]);
  const byId = new Map(all.map((n) => [n.id, n]));
  const root = model.viewer && byId.has(model.viewer) ? model.viewer : null;
  if (!root) return null;
  const has = (id: string) => byId.has(id);
  const edges = model.edges.filter((e) => has(e.from_entity_id) && has(e.to_entity_id));
  const uniq = (ids: string[]) => [...new Set(ids)].filter(has);
  const parents = (id: string) => uniq(edges.filter((e) => e.kind === "parent" && e.to_entity_id === id).map((e) => e.from_entity_id));
  const children = (id: string) => uniq(edges.filter((e) => e.kind === "parent" && e.from_entity_id === id).map((e) => e.to_entity_id));
  const spouses = (id: string) =>
    uniq(edges.filter((e) => e.kind === "spouse" && (e.from_entity_id === id || e.to_entity_id === id)).map((e) => (e.from_entity_id === id ? e.to_entity_id : e.from_entity_id)));
  const siblings = (id: string) =>
    uniq(edges.filter((e) => e.kind === "sibling" && (e.from_entity_id === id || e.to_entity_id === id)).map((e) => (e.from_entity_id === id ? e.to_entity_id : e.from_entity_id)));
  const byBirth = (a: string, b: string) => byAge(byId.get(a)!, byId.get(b)!);
  /** Люди без связей, стоящие в ряду по слову родства («бабушка» из рассказа) */
  const loose = (rel: number, label: RegExp) => all.filter((n) => n.loose && n.rel === rel && label.test(n.label?.ru ?? "")).map((n) => n.id);

  const viewerFemale = byId.get(root)!.gender === "f";
  const card = (id: string, extra?: string): BookTreePerson => {
    const n = byId.get(id)!;
    const label = n.isViewer ? null : (n.label?.ru ?? null);
    return {
      name: n.name,
      nameKo: lang === "ko" ? n.nameKo : null,
      years: n.years,
      label: extra ? [label, extra].filter(Boolean).join(" · ") : label,
      viewer: n.isViewer,
      // #457: место рождения человека древа (не рассказчика) — вписала семья; нет — карточка как была
      ...(!n.storytellerId && n.place ? { place: n.place } : {}),
    };
  };
  /** Пара: мужчина слева (если известно) */
  const pair = (id: string, sp: string[]): string[] => {
    if (!sp.length) return [id];
    const s = sp[0]!;
    return byId.get(id)!.gender === "f" && byId.get(s)!.gender !== "f" ? [s, id] : [id, s];
  };
  /** Капсулы из списка людей: супруги из этого же списка — одной капсулой */
  const units = (ids: string[]): string[][] => {
    const left = new Set(ids);
    const out: string[][] = [];
    for (const id of ids) {
      if (!left.has(id)) continue;
      left.delete(id);
      const sp = spouses(id).filter((s) => left.has(s));
      for (const s of sp.slice(0, 1)) left.delete(s);
      out.push(pair(id, sp.slice(0, 1)));
    }
    return out;
  };
  const title = (rel: number) => rowTitle(rel, lang, viewerFemale);
  const row = (rel: number, us: string[][]): BookTreeRow => ({ title: title(rel)?.ru ?? null, second: title(rel)?.second ?? null, units: us.map((u) => u.map((id) => card(id))) });

  // ---------------- ядро: старшие ----------------
  const sp = spouses(root);
  const myParents = uniq([...parents(root), ...loose(-1, PARENT)]);
  const inLaws = uniq([...sp.flatMap(parents), ...loose(-1, IN_LAW)]);
  const parentIds = [...myParents, ...inLaws.filter((id) => !myParents.includes(id))].slice(0, PER_ROW);
  const grandIds = uniq([...myParents.flatMap(parents), ...loose(-2, GRAND)])
    .sort((a, b) => (byId.get(a)!.gender === "m" ? 0 : 1) - (byId.get(b)!.gender === "m" ? 0 : 1))
    .slice(0, PER_ROW);
  const rows: BookTreeRow[] = [];
  if (grandIds.length) rows.push(row(-2, units(grandIds)));
  if (parentIds.length) rows.push(row(-1, units(parentIds)));

  // ---------------- рассказчик ----------------
  const sibIds = uniq([...siblings(root), ...myParents.flatMap(children), ...loose(0, SIBLING)])
    .filter((id) => id !== root && !sp.includes(id))
    .sort(byBirth);
  const narratorTitle = title(0);
  const narrator = {
    title: narratorTitle?.ru ?? (viewerFemale ? "Рассказчица и семья" : "Рассказчик и семья"),
    second: narratorTitle?.second ?? null,
    unit: pair(root, sp).map((id) => card(id)),
    siblings: sibIds.map((id) => byId.get(id)!.name),
  };

  // ---------------- дети, внуки, ветви ----------------
  const kidIds = uniq([...children(root), ...sp.flatMap(children), ...loose(1, CHILD)]).sort(byBirth);
  const kidSpouse = (id: string) => spouses(id).filter((s) => s !== root && !sp.includes(s));
  const cardsWithSpouses = kidIds.reduce((a, id) => a + 1 + Math.min(1, kidSpouse(id).length), 0);
  const spouseCards = cardsWithSpouses <= CHILD_CARDS; // не влезают — супруг строкой в карточке ребёнка
  const placedGk = new Set<string>();
  const branches: BookTreeBranch[] = [];
  const list: BookTreeChild[] = kidIds.map((id) => {
    const ks = kidSpouse(id);
    const gk = uniq([...children(id), ...ks.flatMap(children)]).sort(byBirth);
    gk.forEach((g) => placedGk.add(g));
    const ggk = uniq(gk.flatMap((g) => [...children(g), ...spouses(g).flatMap(children)]));
    const branch = ggk.length > 0 || gk.length > BRANCH_KIDS ? `tree-branch:${id}` : null;
    if (branch) branches.push(branchOf(id, branch));
    const unit = spouseCards ? pair(id, ks.slice(0, 1)).map((x) => card(x)) : [card(id, ks[0] ? `+ ${byId.get(ks[0])!.name}` : undefined)];
    return { unit, grandchildren: gk.length > BRANCH_KIDS ? [] : gk.map((g) => byId.get(g)!.name), branch };
  });
  const childTitle = title(1);
  const looseGrandchildren = loose(2, GRANDCHILD)
    .filter((id) => !placedGk.has(id))
    .map((id) => byId.get(id)!.name);

  function branchOf(id: string, key: string): BookTreeBranch {
    const out: BookTreeRow[] = [row(1, [pair(id, kidSpouse(id).slice(0, 1))])];
    let gen = [id, ...kidSpouse(id)];
    for (let rel = 2; rel <= 6; rel++) {
      const next = uniq(gen.flatMap(children)).sort(byBirth);
      if (!next.length) break;
      const withSp = uniq([...next, ...next.flatMap((x) => spouses(x).slice(0, 1))]);
      out.push(row(rel, units(withSp)));
      gen = withSp;
    }
    return { key, name: byId.get(id)!.name, rows: out };
  }

  return {
    core: {
      rows,
      narrator,
      children: list.length ? { title: childTitle?.ru ?? "Дети", second: childTitle?.second ?? null, list } : null,
      looseGrandchildren,
    },
    branches,
    ladder: ladderFor(root, byId, parents, model, lang, opts.source, langs[0]),
  };
}

/**
 * «Лесенка»: от рассказчика вверх по одной линии (сначала отец, нет отца — мать), дальше люди без связей того же
 * поколения («дедушка» из рассказа) и «предки» по порядку упоминания (жеті ата: «Дальше Байжан… Потом Есім и Төлеу»).
 * Предков меньше трёх — null.
 */
function ladderFor(
  root: string,
  byId: Map<string, TreeNode>,
  parents: (id: string) => string[],
  model: TreeModel,
  lang: RowLang,
  source?: TreeSource,
  /** основной язык книги — алфавит для «предков» без порядка упоминания (A-15, #1407) */
  main?: string,
): BookTreeLadder | null {
  const chain: string[] = [];
  const seen = new Set([root]);
  let cur = root;
  for (;;) {
    const ps = parents(cur).filter((p) => !seen.has(p));
    const next = ps.find((p) => byId.get(p)!.gender === "m") ?? (chain.length === 0 ? ps[0] : ps.find((p) => byId.get(p)!.gender !== "f"));
    if (!next) break;
    chain.push(next);
    seen.add(next);
    cur = next;
  }
  // дальше — человек из рассказа без связей на следующем поколении той же линии (мужчина, если линия по отцу)
  const male = chain.length === 0 || byId.get(chain.at(-1)!)!.gender === "m";
  for (let rel = -(chain.length + 1); rel >= -6; rel--) {
    const cand = [...byId.values()].filter((n) => n.loose && n.rel === rel && !seen.has(n.id) && !n.kinOnly && (male ? n.gender !== "f" : n.gender === "f"));
    if (cand.length !== 1) break;
    chain.push(cand[0]!.id);
    seen.add(cand[0]!.id);
  }
  const names = chain.map((id) => byId.get(id)!.name);
  // «предки» без родства — по порядку упоминания в главах
  const order = new Map<string, number>();
  if (source) {
    let i = 0;
    for (const ch of source.chapters) for (const f of ch.facts ?? []) if (f.type === "person") order.set(f.value.trim().toLowerCase(), i++);
  }
  const elders = model.others
    .filter((n) => ANCESTOR.test(n.label?.ru ?? "") && !isKinOnlyName(n.name))
    .sort((a, b) => (order.get(a.name.toLowerCase()) ?? 1e9) - (order.get(b.name.toLowerCase()) ?? 1e9) || byAlphabet(main)(a.name, b.name));
  for (const e of elders) if (!names.includes(e.name)) names.push(e.name);
  if (names.length < LADDER_MIN) return null;
  return {
    title: "Родословная",
    second: lang === "kk" ? "Жеті ата" : lang === "ko" ? "족보" : null,
    // от самого старшего к рассказчику
    names: [...names].reverse().concat(byId.get(root)!.name),
  };
}
