// Р-контроль (docs/v3/ROD.md §7, §15.4): проверка «Рода» свежими глазами — на семьях, которых авторы кода не видели. Семья
// придумывается случайно (но одинаково при каждом запуске): книги разных рассказчиков об одной родне, тёзки деда и внука, годы,
// вписанные не везде, вторая семья с теми же людьми у другого владельца. У каждой книги есть человек, названный только в ней.
// Условия остановки волны 2: ложная автосвязь; имя (id, название, ссылка) закрытой книги у соавтора или читателя.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import type { LinkRow } from "@/lib/db/links";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import { familyLayer, familyLinks, separatePerson } from "./family-layer";

const g = globalThis as unknown as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore: { families: Map<string, unknown>; storytellers: Map<string, unknown> };
  __linkMemory?: { rows: Map<string, LinkRow> };
};

// ---------------- люди ----------------

/** Случайные числа с зерном: тот же запуск — та же семья */
function dice(seed: number) {
  let s = seed * 2654435761;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { chance: (p: number) => next() < p, pick: <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]! };
}

interface Real {
  first: string;
  last: string;
  gender: "f" | "m";
  born: number;
  parents: number[];
  spouse?: number;
}
const MEN = ["Глеб", "Тимур", "Игорь", "Павел", "Марк", "Фома"] as const;
const WOMEN = ["Вера", "Нина", "Зоя", "Дина", "Рита", "Инна"] as const;

/** Две супружеские пары старших, их дети поженились, внуки; внука часто зовут как деда */
function realFamily(r: ReturnType<typeof dice>): Real[] {
  const all: Real[] = [];
  const add = (p: Real) => all.push(p) - 1;
  const couple = (last: string, y: number) => {
    const [h, w] = [add({ first: r.pick(MEN), last, gender: "m", born: y, parents: [] }), add({ first: r.pick(WOMEN), last: `${last}а`, gender: "f", born: y + 3, parents: [] })];
    all[h]!.spouse = w;
    all[w]!.spouse = h;
    return [h, w] as const;
  };
  const [a, b] = [couple("Орлов", 1938), couple("Белов", 1940)];
  const son = add({ first: r.pick(MEN), last: "Орлов", gender: "m", born: 1964, parents: [...a] });
  const daughter = add({ first: r.pick(WOMEN), last: "Орлова", gender: "f", born: 1966, parents: [...b] });
  all[son]!.spouse = daughter;
  all[daughter]!.spouse = son;
  add({ first: r.pick(WOMEN), last: "Орлова", gender: "f", born: 1969, parents: [...a] });
  add({ first: r.pick(MEN), last: "Белов", gender: "m", born: 1971, parents: [...b] });
  // внук — тёзка деда, брат внука, внучка — тёзка бабушки
  add({ first: all[a[0]]!.first, last: "Орлов", gender: "m", born: 1990, parents: [son, daughter] });
  add({ first: r.pick(MEN), last: "Орлов", gender: "m", born: 1993, parents: [son, daughter] });
  add({ first: all[a[1]]!.first, last: "Орлова", gender: "f", born: 1996, parents: [son, daughter] });
  // ещё двое сыновей старшей пары, один назван как первый: в книге деда мог быть один брат, в книге бабушки — другой
  add({ first: all[son]!.first, last: "Орлов", gender: "m", born: 1973, parents: [...a] });
  add({ first: r.pick(MEN), last: "Орлов", gender: "m", born: 1976, parents: [...a] });
  return all;
}

// ---------------- книги ----------------

interface Planted {
  id: string;
  title: string;
  token: string;
  /** Запись книги → кто это на самом деле */
  who: Map<string, number>;
  /** Человек, которого знает только эта книга */
  secret: string;
}
let members: { account: string; family: string; role: FamilyRole }[] = [];
const titles = new Map<string, string>();
const service = {
  myFamilies: async (id: string): Promise<MyFamily[]> => members.filter((m) => m.account === id).map((m, i) => ({ family_id: m.family, name: titles.get(m.family)!, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
  bookOwner: async (family: string) => members.find((m) => m.family === family && m.role === "owner")?.account ?? null,
};
const account = () => ({ accountId: crypto.randomUUID(), service });
type Me = ReturnType<typeof account>;
const join = (me: Me, b: Planted, role: FamilyRole = "owner") => void members.push({ account: me.accountId, family: b.id, role });

let made = 0;
function plant(people: readonly Real[], narrator: number, r: ReturnType<typeof dice>, unique: number): Planted {
  const n = ++made;
  const id = crypto.randomUUID();
  const at = "2026-12-01T00:00:00Z";
  const b: Planted = { id, title: `Названиекниги${n}`, token: `ссылка${n}`.padEnd(40, "0"), who: new Map(), secret: `Тайный${String.fromCharCode(1072 + (n % 30))}${String.fromCharCode(1072 + (Math.floor(n / 30) % 30))}ш` };
  const ids = new Map<number, string>();
  const entity = (key: number, name: string, gender: "f" | "m", born: number | null) => {
    const e = crypto.randomUUID();
    ids.set(key, e);
    b.who.set(e, key);
    (g.__entityMemory ??= new Map()).set(e, { id: e, family_id: id, kind: "person", name_ru: name, name_ko: null, description: null, story_ids: [], source: "family", birth_year: born, death_year: null, gender, same_as: null, updated_at: at } as unknown as FamilyEntity);
  };
  people.forEach((p, i) => {
    if (i !== narrator && !r.chance(0.8)) return; // в этой книге о нём не рассказывали
    const name = r.pick([`${p.last} ${p.first}`, `${p.first} ${p.last}`, i === narrator ? `${p.first} ${p.last}` : p.first]);
    entity(i, name, p.gender, i === narrator || r.chance(0.6) ? p.born : null);
  });
  entity(unique, `Орлов ${b.secret}`, "m", 1950);
  const edge = (from: string, kind: "parent" | "spouse" | "sibling", to: string) => void (g.__treeMemory ??= []).push({ from_entity_id: from, to_entity_id: to, kind, source: "family", id: crypto.randomUUID(), family_id: id, created_at: at } as unknown as FamilyRelation);
  people.forEach((p, i) => {
    const me = ids.get(i);
    if (!me) return;
    for (const x of p.parents) if (ids.has(x)) edge(ids.get(x)!, "parent", me);
    if (p.spouse !== undefined && i < p.spouse && ids.has(p.spouse)) edge(me, "spouse", ids.get(p.spouse)!);
  });
  edge(ids.get(narrator)!, "sibling", ids.get(unique)!);
  getFamilyStore();
  const p = people[narrator]!;
  g.__familyMemoryStore.families.set(id, { id, name: b.title, labs: [], source: "family", access_token: b.token });
  const st = crypto.randomUUID();
  g.__familyMemoryStore.storytellers.set(st, { id: st, family_id: id, name: `${p.first} ${p.last}`, name_ko: null, birth_year: p.born, death_year: null, photo_url: null, created_at: at, gender: p.gender, entity_id: ids.get(narrator)! });
  titles.set(id, b.title);
  return b;
}

/** Семья одного владельца и та же родня у другого: книги о людях seed */
function world(seed: number) {
  clean(); // каждая семья — на чистой памяти
  const r = dice(seed);
  const people = realFamily(r);
  const boss = account();
  const other = account();
  const narrators = [0, 1, r.pick([2, 3]), r.pick([4, 5, 7])];
  const mine = narrators.map((n, i) => plant(people, n, r, 1000 + i));
  const foreign = [0, 1].map((n, i) => plant(people, n, r, 2000 + i));
  mine.forEach((b) => join(boss, b));
  foreign.forEach((b) => join(other, b));
  return { r, people, boss, other, mine, foreign, all: [...mine, ...foreign] };
}

const rows = () => [...(g.__linkMemory?.rows.values() ?? [])];
/** Всё, по чему книгу можно узнать: название, ссылка, id книги и её людей, человек только из неё */
const traces = (b: Planted) => [b.title, b.token, b.id, b.secret, ...b.who.keys()];
const leaked = (answer: unknown, closed: readonly Planted[]) => {
  const text = JSON.stringify(answer);
  return closed.flatMap(traces).filter((x) => text.includes(x));
};

const FLAGS = ["family_tree", "family_tree,kin_phrases", "family_tree,tree_order", "family_tree,family_names", "family_tree,kin_phrases,tree_order,family_names,books_nav,country_gate_v1"];
/** Больше семей — руками: CONTROL_SEEDS=300 npx vitest run lib/tree/control-rod.test.ts */
const SEEDS = Array.from({ length: Number(process.env.CONTROL_SEEDS ?? 12) }, (_, i) => i + 1);
const LONG = 20_000 + SEEDS.length * 1000;

function clean() {
  members = [];
  titles.clear();
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  delete g.__linkMemory;
}

describe.each(FLAGS)("случайные семьи, флаги %s", (flags) => {
  beforeEach(() => void vi.stubEnv("FLAGS_ON", flags));

  it("автосвязь соединяет только одного и того же человека и только в книгах одного владельца", async () => {
    let links = 0;
    for (const seed of SEEDS) {
      const w = world(seed);
      for (const b of w.mine) await familyLayer(w.boss, b.id, { opened: "all" });
      for (const b of w.foreign) await familyLayer(w.other, b.id, { opened: "all" });
      const owner = new Map([...w.mine.map((b) => [b.id, "boss"] as const), ...w.foreign.map((b) => [b.id, "other"] as const)]);
      const who = new Map(w.all.flatMap((b) => [...b.who]));
      for (const l of rows().filter((l) => owner.has(l.family_a))) {
        links++;
        expect(owner.get(l.family_a), `семья ${seed}: разные владельцы`).toBe(owner.get(l.family_b));
        expect(who.get(l.person_a), `семья ${seed}: ложная автосвязь`).toBe(who.get(l.person_b));
      }
    }
    expect(links).toBeGreaterThan(SEEDS.length); // связи были: проверка не пустая
  }, LONG);

  it("соавтор и читатель: из закрытых книг — только число, ни имени, ни id, ни названия, ни ссылки", async () => {
    let hidden = 0;
    for (const seed of SEEDS) {
      const w = world(seed);
      if (w.r.chance(0.5)) await familyLayer(w.boss, w.mine[0]!.id); // владелец уже заходил — скрепки в базе
      for (const role of ["editor", "viewer"] as const) {
        const guest = account();
        const open = w.mine.filter((_, i) => i === 0 || w.r.chance(0.4));
        open.forEach((b) => join(guest, b, role));
        const closed = w.all.filter((b) => !open.includes(b));
        const before = rows().length;
        for (const b of open)
          for (const opened of ["all", [], closed.flatMap((c) => [...c.who.keys()])] as const) {
            const layer = (await familyLayer(guest, b.id, { opened }))!;
            expect(leaked(layer, closed), `семья ${seed}, ${role}`).toEqual([]);
            expect(layer.canLink).toBe(false);
            hidden += layer.elsewhere;
          }
        for (const b of closed) expect(await familyLayer(guest, b.id, { opened: "all" })).toBeNull();
        const links = await familyLinks(guest);
        expect(leaked(links, w.all)).toEqual([]);
        expect(rows()).toHaveLength(before);
      }
    }
    expect(hidden).toBeGreaterThan(0);
  }, LONG);

  it("случай 6: разъединили любого — он отдельно, автосвязь не возвращается, люди и связи книг те же", async () => {
    let apart = 0;
    for (const seed of SEEDS) {
      const w = world(seed);
      const linked = (await familyLinks(w.boss))!.linked;
      if (!linked.length) continue;
      const data = () => JSON.stringify([[...g.__entityMemory!.values()], g.__treeMemory]);
      const before = data();
      const p = w.r.pick(w.r.pick(linked));
      expect(await separatePerson(w.boss, p)).toBe("ok");
      apart++;
      for (const b of w.mine) {
        const layer = (await familyLayer(w.boss, b.id, { opened: "all" }))!;
        for (const c of Object.values(layer.cards)) if (c.books.some((x) => x.personId === p.personId)) expect(c.books, `семья ${seed}`).toHaveLength(1);
      }
      expect((await familyLinks(w.boss))!.linked.flat().map((x) => x.personId)).not.toContain(p.personId);
      expect(data()).toBe(before);
    }
    expect(apart).toBeGreaterThan(0);
  }, LONG);
});
