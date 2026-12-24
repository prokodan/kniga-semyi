// Р5е (флаг rod_v1, docs/v3/ROD.md §10.5): «Этот человек просит убрать его» на настоящем древе родни. Память процесса, вступают настоящим
// rodService; кого показывают, решает rodShown — тот же, что рисует древо.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => undefined }), headers: async () => new Headers() }));

import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import { rodStore } from "@/lib/db/rod";
import { askRemoval, personRequests } from "@/lib/rod/requests";
import { rodService } from "@/lib/rod/service";
import { join, rodOf, type Bed, type TestBook } from "@/lib/rod/testing/bed";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import { coupleBook, inlawBook, uncleBook, type RodTestBook } from "./fixtures/rod-books";
import { rodLayer, rodLineOf, type RodLayerView } from "./rod-layer";

const g = globalThis as unknown as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore: { families: Map<string, Record<string, unknown>>; storytellers: Map<string, unknown> };
  __authMemory?: unknown;
  __rodMemory?: unknown;
};
let members: { family_id: string; account_id: string; role: FamilyRole }[] = [];
const service = {
  myFamilies: async (id: string): Promise<MyFamily[]> => members.filter((m) => m.account_id === id).map((m) => ({ family_id: m.family_id, name: "Книга", role: m.role, created_at: "2026-12-01T00:00:00Z" })),
  memberRoles: async (f: string) => members.filter((m) => m.family_id === f).map((m) => ({ accountId: m.account_id, role: m.role })),
};
const viewer = (accountId: string) => ({ accountId, service });
const person = (family: string, role: FamilyRole) => {
  const id = crypto.randomUUID();
  members.push({ family_id: family, account_id: id, role });
  return viewer(id);
};
function seed(b: RodTestBook, anchor: string): TestBook {
  getFamilyStore();
  g.__familyMemoryStore.families.set(b.familyId, { id: b.familyId, name: "Книга", labs: [], source: "family", access_token: b.familyId.replace(/-/g, "").padEnd(48, "0") });
  for (const s of b.src.storytellers) g.__familyMemoryStore.storytellers.set(s.id, { ...s, family_id: b.familyId });
  for (const e of b.src.entities) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: "2026-12-01T00:00:00Z" } as FamilyEntity);
  for (const r of b.src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: b.familyId, created_at: "2026-12-01T00:00:00Z" } as FamilyRelation);
  const accountId = crypto.randomUUID();
  members.push({ family_id: b.familyId, account_id: accountId, role: "owner" });
  return { accountId, familyId: b.familyId, people: [b.id(anchor)], storyteller: b.storyteller };
}
const [uncle, couple, inlaw] = [uncleBook(), coupleBook(), inlawBook()];
const rods = () => rodOf({ store: rodStore()! } as Bed, { lineOf: rodLineOf });
const cards = (v: RodLayerView | null) => (v ? [v, ...v.islands].flatMap((p) => [...p.model.nodes, ...p.model.hidden, ...p.model.others]) : []);
/** Человек книги couple, которого видно в её вкладе в древо */
const visible = (v: RodLayerView | null) => new Set(cards(v).map((n) => n.id));

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("FLAGS_ON", "family_tree,rod_v1");
  vi.stubEnv("ROD_SHOW_LIVING", "all");
  vi.stubEnv("ROD_SHOW_CHILDREN", "name");
  members = [];
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  delete g.__rodMemory;
  g.__authMemory = { get members() { return members; } }; // prettier-ignore
});
/** Книга b стоит в двух Родах: в одном с a, в другом с c */
async function stand() {
  const [a, b, c] = [seed(uncle, "father"), seed(couple, "father"), seed(inlaw, "father")];
  const s = rods();
  await join(s, a, b);
  await join(s, c, b, { separate: true, secondOk: true });
  return { a, b, c };
}

describe("просьба с экрана древа", () => {
  it("человек исчезает сразу и во всех Родах книги; в своей книге он на месте; ответ всем один", async () => {
    const { a, b, c } = await stand();
    const see = async (m: TestBook) => visible(await rodLayer(viewer(m.accountId), m.familyId, { opened: "all" }));
    const target = [...couple.src.entities].map((e) => e.id).filter((id) => id !== b.people[0]);
    const [fromA, fromC] = [await see(a), await see(c)];
    const who = target.find((id) => fromA.has(id) && fromC.has(id))!;
    expect(who).toBeDefined();
    expect(await askRemoval(viewer(a.accountId), a.familyId, { family: b.familyId, person: who })).toBe(true);
    expect((await see(a)).has(who)).toBe(false);
    expect((await see(c)).has(who)).toBe(false);
    expect((await see(b)).has(who)).toBe(true);
    // тот же ответ: его больше не видно, такого нет, чужой Род
    for (const p of [who, crypto.randomUUID()]) expect(await askRemoval(viewer(a.accountId), a.familyId, { family: b.familyId, person: p })).toBe(true);
    expect(await askRemoval(viewer(a.accountId), a.familyId, { family: c.familyId, person: c.people[0]! })).toBe(true);
    expect(await rodService()!.hidden(c.familyId)).toEqual([]);
    expect(await personRequests()!.list(b)).toHaveLength(1);
  });

  it("просит только владелец книги из этого Рода; соавтор, читатель, посторонний и гость — нет, и прямым запросом тоже (#1798)", async () => {
    const { a, b } = await stand();
    const to = { family: b.familyId, person: b.people[0]! };
    for (const me of [null, person(a.familyId, "editor"), person(a.familyId, "viewer"), viewer(b.accountId), viewer(crypto.randomUUID())]) expect(await askRemoval(me, a.familyId, to)).toBe(false);
    expect(await rodService()!.hidden(b.familyId)).toEqual([]);
    expect(await askRemoval(viewer(a.accountId), a.familyId, to)).toBe(true);
    expect(await rodService()!.hidden(b.familyId)).toEqual([b.people[0]]);
  });

  it("правила показа скрывают человека — просьбы о нём нет, и ответ этого не выдаёт", async () => {
    const { a, b } = await stand();
    const all = visible(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }));
    vi.stubEnv("ROD_SHOW_LIVING", "");
    vi.stubEnv("ROD_SHOW_CHILDREN", "");
    const strict = visible(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }));
    const masked = couple.src.entities.map((e) => e.id).filter((id) => all.has(id) && !strict.has(id));
    expect(masked.length).toBeGreaterThan(0);
    for (const p of masked) expect(await askRemoval(viewer(a.accountId), a.familyId, { family: b.familyId, person: p })).toBe(true);
    expect(await rodService()!.hidden(b.familyId)).toEqual([]);
  });

  it("флаг выключен или Род закрыт до ответа юриста — просьб нет", async () => {
    const { a, b } = await stand();
    vi.stubEnv("FLAGS_ON", "family_tree");
    expect(personRequests()).toBeNull();
    expect(await askRemoval(viewer(a.accountId), a.familyId, { family: b.familyId, person: b.people[0]! })).toBe(false);
    vi.stubEnv("FLAGS_ON", "family_tree,rod_v1");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(personRequests()).toBeNull();
  });
});
