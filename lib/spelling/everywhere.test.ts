// Р4б (флаг family_names): «Писать так во всех моих книгах». Правит только владелец и только кнопкой; остальные книги остаются
// на месте, если там это имя уже занято. Сервер без базы (память процесса), люди вымышленные.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => undefined }), headers: async () => new Headers() }));
const lock = vi.hoisted(() => ({ moving: "" }));
vi.mock("@/lib/regions/move/lock", async (orig) => {
  const real = await orig<typeof import("@/lib/regions/move/lock")>();
  return { ...real, assertFamilyWritable: async (id: string) => void (id === lock.moving && (() => { throw new real.FamilyMovingError(); })()) };
});

import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import { familySpeller } from "@/lib/spelling";
import { loadTree, treeEditor } from "@/lib/tree";
import type { TreeSource } from "@/lib/tree/build";
import { familyLayer } from "@/lib/tree/family-layer";
import { bookId, ownBook, personOf, type BookKey } from "@/lib/tree/fixtures/two-books";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import { spellEverywhere } from "./everywhere";

const g = globalThis as unknown as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore: { families: Map<string, unknown>; storytellers: Map<string, unknown> };
  __linkMemory?: unknown;
  __familySpellings?: Map<string, unknown[]>;
};

let members: { account: string; family: string; role: FamilyRole }[] = [];
const account = () => ({
  accountId: crypto.randomUUID(),
  service: {
    myFamilies: async (id: string): Promise<MyFamily[]> => members.filter((m) => m.account === id).map((m, i) => ({ family_id: m.family, name: `Книга ${i + 1}`, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
    bookOwner: async (family: string) => members.find((m) => m.family === family && m.role === "owner")?.account ?? null,
  },
});
type Me = ReturnType<typeof account>;
const join = (me: Me, family: string, role: FamilyRole = "owner") => void members.push({ account: me.accountId, family, role });

function seed(src: TreeSource): string {
  getFamilyStore();
  g.__familyMemoryStore.families.set(src.familyId, { id: src.familyId, name: "Книга", labs: [], source: "family" });
  for (const s of src.storytellers) g.__familyMemoryStore.storytellers.set(s.id, { ...s, family_id: src.familyId });
  for (const e of src.entities) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: "2026-12-01T00:00:00Z" } as FamilyEntity);
  for (const r of src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: src.familyId, created_at: "2026-12-01T00:00:00Z" } as FamilyRelation);
  return src.familyId;
}
const at = (key: BookKey, person: string) => ({ familyId: bookId(key), personId: personOf(key, person) });
const nameIn = async (key: BookKey, person: string) => {
  const { model } = await loadTree(bookId(key));
  return [...model.nodes, ...model.hidden, ...model.others].find((n) => n.id === personOf(key, person))?.realName ?? null;
};
const saved = () => [...(g.__familySpellings ?? new Map<string, unknown[]>()).values()].flat().length;
/** Обе книги целиком — чтобы проверить «ничего не записано» */
const state = () => JSON.stringify([[...(g.__entityMemory ?? new Map()).values()], [...(g.__familySpellings ?? new Map())]]);

const SON = "Лоскутов Игорь Фёдорович";
let boss: Me;

function both(patch?: (s: TreeSource) => void): void {
  seed(ownBook("grandmother"));
  const other = ownBook("grandfather");
  patch?.(other);
  seed(other);
  for (const key of ["grandmother", "grandfather"] as const) join(boss, bookId(key));
}
const named = (s: TreeSource, person: string) => s.entities.find((e) => e.id === personOf("grandfather", person))!;

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "family_tree,family_names");
  members = [];
  lock.moving = "";
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  g.__familySpellings?.clear();
  delete g.__linkMemory;
  boss = account();
});

describe("«Писать так во всех моих книгах»", () => {
  it("имя открытой книги — в остальные книги, где этот человек есть; тексты показываются с новым именем", async () => {
    both();
    expect(await spellEverywhere(boss, at("grandmother", "son"), SON)).toEqual({ kind: "ok", done: [bookId("grandfather")], left: [] });
    expect(await nameIn("grandfather", "son")).toBe(SON);
    expect(await nameIn("grandmother", "son")).toBe(SON);
    const speller = await familySpeller({ familyId: bookId("grandfather") });
    expect(speller.text("Родился Игорь Лоскутов.", "ru")).toBe(`Родился ${SON}.`);
    // остальные люди — как были
    expect(await nameIn("grandfather", "grandson")).toBe("Глеб Лоскутов");
    // и карточка больше не говорит «В других книгах: …»
    const layer = (await familyLayer(boss, bookId("grandmother")))!;
    expect(layer.cards[personOf("grandmother", "son")]!.otherNames).toEqual([]);
  });

  it("второй раз — нечего менять, новых правок нет", async () => {
    both();
    await spellEverywhere(boss, at("grandmother", "son"), SON);
    const before = saved();
    expect(await spellEverywhere(boss, at("grandmother", "son"), SON)).toEqual({ kind: "ok", done: [], left: [] });
    expect(saved()).toBe(before);
  });

  it("само ничего не переписывается: открыть древо семьи — не правка", async () => {
    both();
    await familyLayer(boss, bookId("grandmother"), { opened: "all" });
    expect(saved()).toBe(0);
    expect(await nameIn("grandfather", "son")).toBe("Игорь Лоскутов");
  });

  it("в другой книге так зовут ДРУГОГО человека — двоих не сливаем, книгу называем", async () => {
    both((s) => void (named(s, "nephew").name_ru = SON));
    expect(await spellEverywhere(boss, at("grandmother", "son"), SON)).toEqual({ kind: "ok", done: [], left: [bookId("grandfather")] });
    expect(await nameIn("grandfather", "son")).toBe("Игорь Лоскутов");
    expect(await nameIn("grandfather", "nephew")).toBe(SON);
    expect(saved()).toBe(0);
  });

  it("имя занято местом или книга переезжает — оставляем как есть", async () => {
    both((s) => void s.entities.push({ ...named(s, "nephew"), id: crypto.randomUUID(), kind: "place", name_ru: SON }));
    expect(await spellEverywhere(boss, at("grandmother", "son"), SON)).toMatchObject({ done: [], left: [bookId("grandfather")] });
    lock.moving = bookId("grandfather");
    expect(await spellEverywhere(boss, at("grandmother", "husband"), "Лоскутов Фёдор Кузьмич")).toMatchObject({ done: [], left: [bookId("grandfather")] });
    expect(saved()).toBe(0);
  });

  it("прежнее имя этого же человека — не «занято»: можно вернуть", async () => {
    both();
    await spellEverywhere(boss, at("grandmother", "son"), SON);
    await treeEditor(undefined, { spelling: true }).update(bookId("grandmother"), personOf("grandmother", "son"), { name: "Игорь Лоскутов" });
    expect(await spellEverywhere(boss, at("grandmother", "son"), "Игорь Лоскутов")).toEqual({ kind: "ok", done: [bookId("grandfather")], left: [] });
    const { model } = await loadTree(bookId("grandfather"));
    const all = [...model.nodes, ...model.hidden, ...model.others].map((n) => n.realName);
    expect(all.filter((n) => n === "Игорь Лоскутов")).toHaveLength(1);
    expect(all).not.toContain(SON);
  });

  it("имя на экране устарело — ничего не пишем", async () => {
    both();
    const before = state();
    expect(await spellEverywhere(boss, at("grandmother", "son"), "Игорь")).toEqual({ kind: "changed" });
    expect(state()).toBe(before);
  });
});

describe("СТОП-условие: правит только владелец этих книг", () => {
  it.each<[string, () => Me | null]>([
    ["без входа", () => null],
    ["чужой", () => account()],
    ["соавтор обеих книг", () => { const me = account(); join(me, bookId("grandmother"), "editor"); join(me, bookId("grandfather"), "editor"); return me; }],
    ["читатель", () => { const me = account(); join(me, bookId("grandmother"), "viewer"); return me; }],
    ["владелец другой книги, соавтор этой", () => { const me = account(); seed(ownBook("stranger")); join(me, bookId("stranger")); join(me, bookId("grandmother"), "editor"); return me; }],
  ])("%s — отказ, книги те же", async (_, who) => {
    both();
    const me = who();
    const before = state();
    expect(await spellEverywhere(me, at("grandmother", "son"), SON)).toEqual({ kind: "forbidden" });
    expect(state()).toBe(before);
  });

  it("книга, где он только соавтор, не правится", async () => {
    const other = account();
    seed(ownBook("grandmother"));
    seed(ownBook("grandfather"));
    join(boss, bookId("grandmother"));
    join(other, bookId("grandfather"));
    join(boss, bookId("grandfather"), "editor");
    const r = await spellEverywhere(boss, at("grandmother", "son"), SON);
    expect(r).toEqual({ kind: "ok", done: [], left: [] });
    expect(await nameIn("grandfather", "son")).toBe("Игорь Лоскутов");
  });

  it.each(["none", "family_tree", "family_names"])("флаги «%s» — отказ", async (flags) => {
    both();
    vi.stubEnv("FLAGS_ON", flags);
    expect(await spellEverywhere(boss, at("grandmother", "son"), SON)).toEqual({ kind: "forbidden" });
    expect(saved()).toBe(0);
  });
});
