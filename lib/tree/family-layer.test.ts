// Р3а (флаг family_tree): кому слой «семья» отдаётся и когда пишется скрепка. Сервер без базы (память процесса); книги создаются
// тем же POST /api/families, что у людей. Главное: владельцев сверяет сервер, имя из книги без доступа не уходит никому.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
type Claim = "claimed" | "already" | "has_owner" | "reserved";
const auth = vi.hoisted(() => ({ me: null as null | { accountId: string; service: unknown } }));
vi.mock("@/lib/auth/server", async (orig) => ({ ...(await orig<typeof import("@/lib/auth/server")>()), currentAccount: async () => auth.me }));

import { POST as createFamily } from "@/app/api/families/route";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import { linkStore, type LinkRow } from "@/lib/db/links";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import type { TreeSource } from "./build";
import { brothersFamily } from "./fixtures/brothers";
import { bookId, bookStoryteller, ownBook, personOf, withOwnIds, type BookKey } from "./fixtures/two-books";
import { answerSamePerson, familyLayer, familyLinks, linkNewBook, separatePerson, type LayerViewer } from "./family-layer";

const g = globalThis as unknown as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore: { families: Map<string, unknown>; storytellers: Map<string, unknown> };
  __linkMemory?: unknown;
};

/** Кто в какой книге кто: family_members */
let members: { account: string; family: string; role: FamilyRole }[] = [];
const account = (claim: Claim = "claimed") => {
  const accountId = crypto.randomUUID();
  const service = {
    myFamilies: async (id: string): Promise<MyFamily[]> => members.filter((m) => m.account === id).map((m, i) => ({ family_id: m.family, name: `Книга ${i + 1}`, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
    claimForSession: async (_: unknown, family: string) => {
      if (claim === "claimed") members.push({ account: accountId, family, role: "owner" });
      return claim;
    },
  };
  return { accountId, service };
};
type Me = ReturnType<typeof account>;
const join = (me: Me, family: string, role: FamilyRole = "owner") => void members.push({ account: me.accountId, family, role });

/** Готовая вымышленная книга — в память процесса */
function seed(src: TreeSource): string {
  getFamilyStore();
  g.__familyMemoryStore.families.set(src.familyId, { id: src.familyId, name: "Книга", labs: [], source: "family" });
  for (const s of src.storytellers) g.__familyMemoryStore.storytellers.set(s.id, { ...s, family_id: src.familyId });
  for (const e of src.entities) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: "2026-12-01T00:00:00Z" } as FamilyEntity);
  for (const r of src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: src.familyId, created_at: "2026-12-01T00:00:00Z" } as FamilyRelation);
  return src.familyId;
}
const book = (key: BookKey) => seed(ownBook(key));
const at = (key: BookKey, person: string) => ({ familyId: bookId(key), personId: personOf(key, person) });
const rows = async (): Promise<LinkRow[]> => [...((g.__linkMemory as { rows: Map<string, LinkRow> } | undefined)?.rows.values() ?? [])];

async function start(fields: Record<string, string>): Promise<{ familyId: string; storytellerId: string }> {
  const form = new FormData();
  form.set("name", "Новая книга");
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as { familyId: string; storytellerId: string };
}

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "family_tree");
  members = [];
  auth.me = null;
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  delete g.__linkMemory;
});

describe("правило А: «Записать историю …» на древе", () => {
  const father = { storytellerName: "Пётр Орлов", birthYear: "1940", storytellerGender: "m" };
  const husband = () => personOf("grandmother", "husband");
  const fedor = { storytellerName: "Фёдор Лоскутов", birthYear: "1938", storytellerGender: "m" };

  it("владелец обеих книг — скрепка есть, и слой собирает обе книги", async () => {
    const me = account();
    join(me, book("grandmother"));
    auth.me = me;
    const made = await start({ ...fedor, person: husband() });
    const [l, ...rest] = await rows();
    expect(rest).toEqual([]);
    expect(l).toMatchObject({ origin: "auto", state: "active" });
    expect([l!.family_a, l!.family_b].sort()).toEqual([bookId("grandmother"), made.familyId].sort());
    expect([l!.person_a, l!.person_b]).toContain(husband());
    const layer = (await familyLayer(me, bookId("grandmother")))!;
    expect(layer.cards[husband()]!.books).toHaveLength(2);
    expect(layer.apart).toEqual([]);
  });

  it("на древе «мама» без имени, имя вписали на /start — скрепка есть", async () => {
    const s = ownBook("grandmother");
    s.entities.find((e) => e.id === personOf("grandmother", "mother"))!.name_ru = "Мама";
    seed(s);
    const me = account();
    join(me, s.familyId);
    auth.me = me;
    await start({ storytellerName: "Аграфена Петрова", birthYear: "1915", person: personOf("grandmother", "mother") });
    expect(await rows()).toHaveLength(1);
  });

  it.each<[string, () => { me: Me | null; person?: string; extra?: Record<string, string> }]>([
    ["соавтор книги 1 — новая книга его, книги 1 — нет", () => { const me = account(); join(me, bookId("grandmother"), "editor"); return { me }; }],
    ["читатель книги 1", () => { const me = account(); join(me, bookId("grandmother"), "viewer"); return { me }; }],
    ["рассказчик по ссылке, без входа", () => ({ me: null })],
    ["вошедший без единой своей книги (подменил id человека)", () => ({ me: account() })],
    ["у книги 1 нет владельца", () => { const me = account(); join(me, book("stranger")); return { me }; }],
    ["новая книга досталась другому владельцу", () => { const me = account("has_owner"); join(me, bookId("grandmother")); return { me }; }],
    ["новая книга зарезервирована", () => { const me = account("reserved"); join(me, bookId("grandmother")); return { me }; }],
    ["id человека, которого нет", () => { const me = account(); join(me, bookId("grandmother")); return { me, person: crypto.randomUUID() }; }],
    ["не id", () => { const me = account(); join(me, bookId("grandmother")); return { me, person: "'; drop table person_links" }; }],
    ["id человека из чужой книги при своей книге в payer", () => { const me = account(); join(me, bookId("grandmother")); book("grandfather"); return { me, person: personOf("grandfather", "me"), extra: { payer: "forged-token", from: "forged-token" } }; }],
  ])("%s — скрепки нет, книга создана", async (_, make) => {
    book("grandmother");
    const { me, person, extra } = make();
    auth.me = me;
    await start({ ...fedor, person: person ?? husband(), ...extra });
    expect(await rows()).toEqual([]);
  });

  it("на /start вписали другого человека (имя, пол или годы) — не связываем молча", async () => {
    book("grandmother");
    const me = account();
    join(me, bookId("grandmother"));
    auth.me = me;
    await start({ ...father, person: husband() });
    await start({ ...fedor, storytellerGender: "f", person: husband() });
    await start({ ...fedor, birthYear: "1960", person: husband() });
    expect(await rows()).toEqual([]);
  });

  it("флаг выключен — id человека не читаем, скрепок нет", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    book("grandmother");
    const me = account();
    join(me, bookId("grandmother"));
    auth.me = me;
    const made = await start({ ...fedor, person: husband() });
    expect(await linkNewBook(me, { personId: husband(), ...made })).toBe(false);
    expect(await rows()).toEqual([]);
  });
});

describe("СТОП-условие: слой «семья» — только владельцу", () => {
  const NAMES = /Кузьма|Аким|Савва|Сафонова|Лоскутов/;
  it("соавтор, читатель, чужой, без входа, книга без владельца — null: ни имён, ни числа", async () => {
    const boss = account();
    join(boss, book("grandmother"));
    join(boss, book("grandfather"));
    const guest = account();
    join(guest, bookId("grandmother"), "editor");
    const reader = account();
    join(reader, bookId("grandmother"), "viewer");
    for (const me of [guest, reader, account(), null] as (LayerViewer | null)[]) {
      expect(await familyLayer(me, bookId("grandmother"))).toBeNull();
      expect(await familyLayer(me, bookId("grandmother"), { opened: "all" })).toBeNull();
      expect(await familyLayer(me, bookId("grandfather"), { opened: "all" })).toBeNull();
      const links = await familyLinks(me);
      expect(JSON.stringify(links)).not.toMatch(NAMES);
      expect(await answerSamePerson(me, at("grandmother", "husband"), at("grandfather", "me"), true)).toBe("forbidden");
      expect(await separatePerson(me, at("grandmother", "husband"))).toBe("forbidden");
    }
    expect(await rows()).toEqual([]);
    expect(await familyLayer(boss, bookId("grandmother"))).not.toBeNull();
  });

  it("владелец одной книги и соавтор другой: чужая книга в его слой не входит — ни имён, ни связей", async () => {
    const me = account();
    join(me, book("grandmother"));
    join(me, book("grandfather"), "editor");
    const layer = (await familyLayer(me, bookId("grandmother"), { opened: "all" }))!;
    expect(JSON.stringify(layer)).not.toContain(bookId("grandfather"));
    expect(JSON.stringify(layer)).not.toMatch(/Кузьма|Аким|Савва|Сафонова/);
    expect((await familyLinks(me))!.books.map((b) => b.familyId)).toEqual([bookId("grandmother")]);
    expect(await answerSamePerson(me, at("grandmother", "husband"), at("grandfather", "me"), true)).toBe("forbidden");
    expect(await rows()).toEqual([]);
  });

  it("книги разных владельцев с одними и теми же людьми — автосвязи нет", async () => {
    const [a, b] = [account(), account()];
    join(a, book("grandmother"));
    join(b, book("grandfather"));
    await familyLayer(a, bookId("grandmother"));
    await familyLayer(b, bookId("grandfather"));
    expect(await rows()).toEqual([]);
  });

  it("свёрнутая ветвь — только число, пока её не открыли", async () => {
    const me = account();
    join(me, book("grandmother"));
    join(me, book("grandfather"));
    const layer = (await familyLayer(me, bookId("grandmother")))!;
    expect(layer.branches).toHaveLength(1);
    expect(JSON.stringify(layer)).not.toMatch(/Кузьма|Аким|Савва/);
  });

  it("флаг выключен — null и ничего не записано", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const me = account();
    join(me, book("grandmother"));
    join(me, book("grandfather"));
    expect(await familyLayer(me, bookId("grandmother"))).toBeNull();
    expect(await familyLinks(me)).toBeNull();
    expect(await answerSamePerson(me, at("grandmother", "husband"), at("grandfather", "me"), true)).toBe("forbidden");
    expect(await rows()).toEqual([]);
  });
});

describe("ответы владельца", () => {
  async function couple(): Promise<Me> {
    const me = account();
    join(me, book("grandmother"));
    join(me, book("grandfather"));
    return me;
  }

  it("автосвязь пишется один раз; «Разъединить» — не возвращается; «Да, один» руками — возвращает", async () => {
    const me = await couple();
    await familyLayer(me, bookId("grandmother"));
    await familyLayer(me, bookId("grandfather"));
    expect((await rows()).filter((r) => r.state === "active")).toHaveLength(3);

    expect(await separatePerson(me, at("grandfather", "son"))).toBe("ok");
    const after = (await familyLinks(me))!;
    const son = [personOf("grandmother", "son"), personOf("grandfather", "son")];
    expect(after.linked.flat().map((p) => p.personId)).not.toEqual(expect.arrayContaining(son));
    expect(after.questions.some((q) => son.includes(q.a.personId) && son.includes(q.b.personId))).toBe(false);

    expect(await answerSamePerson(me, at("grandmother", "son"), at("grandfather", "son"), true)).toBe("ok");
    expect((await familyLinks(me))!.linked.flat().map((p) => p.personId)).toEqual(expect.arrayContaining(son));
  });

  it("дедушка и его брат: вопрос → «Нет, разные» → больше не спрашиваем, экран «не связаны»; руками связать можно", async () => {
    const me = account();
    const [a, b] = [withOwnIds(brothersFamily("grandfather", "family"), 1), withOwnIds(brothersFamily("brother", "family"), 2)];
    join(me, seed(a));
    join(me, seed(b));
    const first = (await familyLinks(me))!;
    expect(first).toMatchObject({ unlinked: false, linked: [] });
    expect(first.questions).toHaveLength(2);
    expect(await rows()).toEqual([]); // вопрос — не связь
    for (const q of first.questions) expect(await answerSamePerson(me, q.a, q.b, false)).toBe("ok");
    expect(await familyLinks(me)).toMatchObject({ unlinked: true, questions: [], linked: [] });
    expect((await familyLayer(me, a.familyId))!.apart).toEqual([b.familyId]);
    for (const q of first.questions) await answerSamePerson(me, q.a, q.b, true);
    expect((await familyLinks(me))!.linked).toHaveLength(2);
  });

  it("два разных человека одной книги — не один: conflict", async () => {
    const me = await couple();
    await familyLayer(me, bookId("grandmother"));
    expect(await answerSamePerson(me, at("grandmother", "son"), at("grandfather", "me"), true)).toBe("conflict");
  });

  it("три книги держались через среднюю — после «Разъединить» две остальные связаны между собой", async () => {
    const me = await couple();
    join(me, book("stranger"));
    await familyLayer(me, bookId("grandmother"));
    expect(await answerSamePerson(me, at("grandmother", "grandson"), at("stranger", "son"), true)).toBe("ok");
    expect(await answerSamePerson(me, at("grandmother", "grandson"), at("grandfather", "grandson"), true)).toBe("ok");
    expect(await separatePerson(me, at("grandmother", "grandson"))).toBe("ok");
    const ids = (await familyLinks(me))!.linked.map((l) => l.map((p) => p.personId).sort());
    expect(ids).toContainEqual([personOf("grandfather", "grandson"), personOf("stranger", "son")].sort());
  });

  it("слой ничего не меняет в книгах: рассказчики и люди те же", async () => {
    const me = await couple();
    const snap = () => JSON.stringify([[...g.__entityMemory!.values()].map((e) => [e.id, e.name_ru, e.birth_year, e.same_as]), [...(g.__treeMemory ?? [])].length, g.__familyMemoryStore.storytellers.get(bookStoryteller("grandmother"))]);
    const before = snap();
    await familyLayer(me, bookId("grandmother"), { opened: "all" });
    await answerSamePerson(me, at("grandmother", "son"), at("grandfather", "son"), false);
    expect(snap()).toBe(before);
    expect(linkStore()).not.toBeNull();
  });
});
