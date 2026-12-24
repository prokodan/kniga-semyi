// Р3а (флаг family_tree): кому слой «семья» отдаётся и когда пишется скрепка. Сервер без базы (память процесса); книги создаются
// тем же POST /api/families, что у людей. Главное: владельцев сверяет сервер, имя из книги без доступа не уходит никому.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
type Claim = "claimed" | "already" | "has_owner" | "reserved";
const auth = vi.hoisted(() => ({ me: null as null | { accountId: string; service: unknown }, link: null as unknown }));
vi.mock("@/lib/auth/server", async (orig) => {
  const real = await orig<typeof import("@/lib/auth/server")>();
  return { ...real, currentAccount: async () => auth.me, accountsOn: () => Boolean(auth.link) || real.accountsOn(), authService: () => (auth.link ? { ok: true, service: auth.link } : real.authService()) };
});

import { POST as createFamily } from "@/app/api/families/route";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import { centerStore } from "@/lib/db/centers";
import { linkStore, type LinkRow } from "@/lib/db/links";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import type { TreeSource } from "./build";
import { brothersFamily } from "./fixtures/brothers";
import { bookId, bookStoryteller, ownBook, personOf, withOwnIds, type BookKey } from "./fixtures/two-books";
import { answerSamePerson, familyLayer, familyLayerByLink, familyLinks, linkNewBook, narratorTree, separatePerson, setNarratorTree, type FamilyLayerView, type LayerViewer } from "./family-layer";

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
    bookOwner: async (family: string) => members.find((m) => m.family === family && m.role === "owner")?.account ?? null,
    role: async (family: string, id: string) => members.find((m) => m.family === family && m.account === id)?.role ?? null,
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
  auth.link = null;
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

/** Все люди, которых видно на древе: карточки, «Ещё в рассказах» и скрытые */
const seen = (l: FamilyLayerView) => [...l.model.nodes, ...l.model.hidden, ...l.model.others].map((n) => n.name);

describe("СТОП-условие: имя из книги без доступа не уходит никому", () => {
  const CLOSED = /Кузьма|Аким|Савва|Сафонова/; // названы только в книге дедушки
  /** Владелец двух книг и приглашённый в книгу бабушки */
  function invited(role: FamilyRole) {
    const boss = account();
    join(boss, book("grandmother"));
    join(boss, book("grandfather"));
    const guest = account();
    join(guest, bookId("grandmother"), role);
    return { boss, guest };
  }

  it("чужой, без входа, книга без владельца — null: ни имён, ни числа", async () => {
    const { boss, guest } = invited("editor");
    for (const me of [account(), null] as (LayerViewer | null)[]) {
      expect(await familyLayer(me, bookId("grandmother"), { opened: "all" })).toBeNull();
      expect(await familyLinks(me).then((l) => l?.books ?? [])).toEqual([]);
    }
    const nobody = account();
    join(nobody, book("stranger"), "editor");
    expect(await familyLayer(nobody, bookId("stranger"))).toBeNull();
    // книга владельца, куда приглашённого не звали
    expect(await familyLayer(guest, bookId("grandfather"), { opened: "all" })).toBeNull();
    expect(await familyLayer(boss, bookId("grandmother"))).toMatchObject({ elsewhere: 0, canLink: true });
  });

  it.each<FamilyRole>(["editor", "viewer"])("случай 7 без Рода, %s: люди своей книги, остальные книги семьи — числом без имён", async (role) => {
    const { boss, guest } = invited(role);
    for (const opened of [[], "all", [personOf("grandmother", "husband"), personOf("grandfather", "me"), personOf("grandfather", "father")]] as const) {
      const layer = (await familyLayer(guest, bookId("grandmother"), { opened }))!;
      const text = JSON.stringify(layer);
      expect(text).not.toMatch(CLOSED);
      // ни id книги, ни id её людей
      expect(text).not.toContain(bookId("grandfather"));
      for (const who of ["me", "wife", "father", "brother", "nephew", "son", "daughter"]) expect(text).not.toContain(personOf("grandfather", who));
      expect(seen(layer)).toHaveLength(7);
      // отец, брат и племянник дедушки, а ещё «Римма Сафонова» и внуки: владелец пока не сказал, что это те же люди
      expect(layer).toMatchObject({ elsewhere: 6, branches: [], apart: [], skipped: [], questions: 0, canLink: false, bookNames: { [bookId("grandmother")]: expect.any(String) } });
    }
    expect(await rows()).toEqual([]); // чужой просмотр скрепок не пишет

    // владелец ответил на вопросы — одни и те же люди больше не считаются дважды
    for (const [a, b] of [["daughter", "daughter"], ["grandson", "grandson"], ["granddaughter", "granddaughter"]] as const) await answerSamePerson(boss, at("grandmother", a), at("grandfather", b), true);
    expect((await familyLayer(guest, bookId("grandmother")))!.elsewhere).toBe(3);
  });

  it.each<FamilyRole>(["editor", "viewer"])("%s приглашён в обе книги — видит обе, но не связывает", async (role) => {
    const { guest } = invited(role);
    join(guest, bookId("grandfather"), "viewer");
    const layer = (await familyLayer(guest, bookId("grandmother"), { opened: "all" }))!;
    expect(seen(layer).join()).toMatch(/Кузьма/);
    expect(layer).toMatchObject({ elsewhere: 0, canLink: false, questions: 0 });
    expect(Object.keys(layer.bookNames)).toHaveLength(2);
    expect(await answerSamePerson(guest, at("grandmother", "daughter"), at("grandfather", "daughter"), true)).toBe("forbidden");
    expect(await separatePerson(guest, at("grandmother", "husband"))).toBe("forbidden");
    expect(await rows()).toEqual([]);
  });

  it("доступ сняли — книга сразу уходит в число", async () => {
    const { guest } = invited("editor");
    join(guest, bookId("grandfather"), "editor");
    expect((await familyLayer(guest, bookId("grandmother")))!.elsewhere).toBe(0);
    members = members.filter((m) => !(m.account === guest.accountId && m.family === bookId("grandfather")));
    const layer = (await familyLayer(guest, bookId("grandmother"), { opened: "all" }))!;
    expect(layer.elsewhere).toBeGreaterThan(0);
    expect(JSON.stringify(layer)).not.toMatch(CLOSED);
  });

  it("связаны только через закрытую книгу — в открытых это один человек, а закрытая не названа", async () => {
    const { boss, guest } = invited("viewer");
    join(boss, book("stranger"));
    join(guest, bookId("stranger"), "viewer");
    await answerSamePerson(boss, at("grandmother", "grandson"), at("grandfather", "grandson"), true);
    await answerSamePerson(boss, at("grandfather", "grandson"), at("stranger", "son"), true);
    const layer = (await familyLayer(guest, bookId("grandmother"), { opened: "all" }))!;
    expect(layer.cards[personOf("grandmother", "grandson")]!.books.map((b) => b.familyId).sort()).toEqual([bookId("grandmother"), bookId("stranger")].sort());
    expect(JSON.stringify(layer)).not.toContain(bookId("grandfather"));
    expect(JSON.stringify(layer)).not.toMatch(CLOSED);
  });

  it("книга не прочиталась — приглашённый не узнаёт о закрытой книге даже по skipped", async () => {
    const { boss, guest } = invited("viewer");
    g.__entityMemory!.get(personOf("grandfather", "me"))!.name_ru = null as never;
    expect((await familyLayer(boss, bookId("grandmother")))!.skipped).toEqual([bookId("grandfather")]);
    expect(JSON.stringify(await familyLayer(guest, bookId("grandmother")))).not.toContain(bookId("grandfather"));
  });

  it("случай 16 для соавтора: брат из своей книги виден, его ветвь из книги брата — только числом", async () => {
    const boss = account();
    const [a, b] = [withOwnIds(brothersFamily("grandfather", "family"), 1), withOwnIds(brothersFamily("brother", "family"), 2)];
    join(boss, seed(a));
    join(boss, seed(b));
    for (const q of (await familyLinks(boss))!.questions) await answerSamePerson(boss, q.a, q.b, true);
    const guest = account();
    join(guest, a.familyId, "editor");
    const layer = (await familyLayer(guest, a.familyId, { opened: "all" }))!;
    expect(seen(layer).join()).toMatch(/Тян Платон/);
    expect(JSON.stringify(layer)).not.toMatch(/Огай|Станислав|Алия|Данияр|Камила|Цой/);
    expect(JSON.stringify(layer)).not.toContain(b.familyId);
    expect(layer.elsewhere).toBe(11); // вся книга брата, кроме самих братьев
    // пригласили и в книгу брата — ветвь брата раскрыта, родня его жены — числом с именами по нажатию, как у владельца
    join(guest, b.familyId, "viewer");
    const both = (await familyLayer(guest, a.familyId))!;
    expect(seen(both).join()).toMatch(/Станислав/);
    expect(both.elsewhere).toBe(0);
  });

  it("соавтор начал книгу с древа: в семью владельца она не входит, и книги владельца — не в его семью", async () => {
    const { boss, guest } = invited("editor");
    auth.me = guest;
    const made = await start({ storytellerName: "Фёдор Лоскутов", birthYear: "1938", storytellerGender: "m", person: personOf("grandmother", "husband") });
    expect(members).toContainEqual({ account: guest.accountId, family: made.familyId, role: "owner" });
    expect(await rows()).toEqual([]);
    for (const [me, open] of [[boss, bookId("grandmother")], [guest, bookId("grandmother")]] as const) {
      const layer = (await familyLayer(me, open, { opened: "all" }))!;
      expect(JSON.stringify(layer)).not.toContain(made.familyId);
    }
    const his = (await familyLayer(guest, made.familyId, { opened: "all" }))!;
    expect(his).toMatchObject({ elsewhere: 0, canLink: true, apart: [] });
    expect(Object.keys(his.bookNames)).toEqual([made.familyId]);
    expect(JSON.stringify(his)).not.toContain(bookId("grandmother"));
    expect(JSON.stringify(his)).not.toMatch(CLOSED);
    expect((await familyLinks(boss))!.books.map((b) => b.familyId).sort()).toEqual([bookId("grandmother"), bookId("grandfather")].sort());
  });

  it("нет bookOwner (старый вызывающий) или сбой — приглашённому слой не отдаём", async () => {
    const { guest } = invited("editor");
    expect(await familyLayer({ accountId: guest.accountId, service: { myFamilies: guest.service.myFamilies } }, bookId("grandmother"))).toBeNull();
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

describe("рассказчик по ссылке: переключатель владельца", () => {
  const TOKEN = "c3b0".repeat(12);
  /** Две книги владельца; ссылка семьи — от книги бабушки */
  function linked() {
    const boss = account();
    join(boss, book("grandmother"));
    join(boss, book("grandfather"));
    const fam = g.__familyMemoryStore.families.get(bookId("grandmother")) as { access_token?: string };
    fam.access_token = TOKEN;
    auth.link = boss.service;
    return boss;
  }

  it("по умолчанию выключено — null; владелец включил — древо из его книг без текстов и историй; выключил — снова null", async () => {
    const boss = linked();
    g.__entityMemory!.get(personOf("grandfather", "me"))!.description = "Чинил трактора, секрет семьи";
    expect(await narratorTree(boss, bookId("grandmother"))).toBe(false);
    expect(await familyLayerByLink(TOKEN, { opened: "all" })).toBeNull();

    expect(await setNarratorTree(boss, bookId("grandmother"), true)).toBe(true);
    expect(await narratorTree(boss, bookId("grandmother"))).toBe(true);
    expect(await narratorTree(boss, bookId("grandfather"))).toBe(false); // у каждой книги своё решение
    const folded = (await familyLayerByLink(TOKEN))!;
    expect(folded.branches).toHaveLength(1);
    expect(JSON.stringify(folded)).not.toMatch(/Кузьма|Аким|Савва/); // ветвь ещё не открыли
    const layer = (await familyLayerByLink(TOKEN, { opened: "all" }))!;
    expect(seen(layer).join()).toMatch(/Кузьма/);
    expect(JSON.stringify(layer)).not.toMatch(/секрет семьи/);
    for (const c of Object.values(layer.cards)) for (const b of c.books) if (b.familyId !== bookId("grandmother")) expect(b.storyIds).toEqual([]);
    expect(layer).toMatchObject({ elsewhere: 0, questions: 0, canLink: false, apart: [], skipped: [] });
    expect(await rows()).toEqual([]);

    await setNarratorTree(boss, bookId("grandmother"), false);
    expect(await familyLayerByLink(TOKEN)).toBeNull();
  });

  it("включить может только владелец этой книги", async () => {
    linked();
    const editor = account();
    join(editor, bookId("grandmother"), "editor");
    for (const me of [editor, account(), null] as (LayerViewer | null)[]) {
      expect(await setNarratorTree(me, bookId("grandmother"), true)).toBe(false);
      expect(await narratorTree(me, bookId("grandmother"))).toBeNull();
    }
    expect(await familyLayerByLink(TOKEN)).toBeNull();
  });

  it.each<FamilyRole>(["editor", "viewer"])("переключатель включён, по той же ссылке пришёл %s — по-прежнему только свои книги", async (role) => {
    const boss = linked();
    await setNarratorTree(boss, bookId("grandmother"), true);
    const guest = account();
    join(guest, bookId("grandmother"), role);
    auth.me = guest;
    const layer = (await familyLayerByLink(TOKEN, { opened: "all" }))!;
    expect(layer.elsewhere).toBe(6);
    expect(JSON.stringify(layer)).not.toMatch(/Кузьма|Аким|Савва|Сафонова/);
    auth.me = boss;
    expect(await familyLayerByLink(TOKEN)).toMatchObject({ canLink: true });
  });

  it("книгу передали другому — переключатель прежнего владельца не открывает книги нового", async () => {
    const boss = linked();
    await setNarratorTree(boss, bookId("grandmother"), true);
    expect(await familyLayerByLink(TOKEN)).not.toBeNull();
    const heir = account();
    members = members.map((m) => (m.family === bookId("grandmother") ? { ...m, account: heir.accountId } : m));
    join(heir, book("father-side"));
    expect(await familyLayerByLink(TOKEN, { opened: "all" })).toBeNull();
    expect(await narratorTree(heir, bookId("grandmother"))).toBe(false);
  });

  it("книга осталась без владельца, ссылка неверная, флаг выключен — null", async () => {
    const boss = linked();
    await setNarratorTree(boss, bookId("grandmother"), true);
    expect(await familyLayerByLink("c3b1".repeat(12))).toBeNull();
    expect(await familyLayerByLink(null)).toBeNull();
    vi.stubEnv("FLAGS_ON", "none");
    expect(await familyLayerByLink(TOKEN)).toBeNull();
    expect(await narratorTree(boss, bookId("grandmother"))).toBeNull();
    expect(await setNarratorTree(boss, bookId("grandmother"), true)).toBe(false);
    vi.stubEnv("FLAGS_ON", "family_tree");
    expect(await familyLayerByLink(TOKEN)).not.toBeNull();
    members = [];
    expect(await familyLayerByLink(TOKEN)).toBeNull();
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

// Ц1 (centers_v1, docs/v3/CENTERS.md §10.1): руководитель центра — не родня всем, кого записал центр
describe("книги центра в древо руководителя не попадают", () => {
  it("две свои и десять книг центра — в слое две", async () => {
    vi.stubEnv("FLAGS_ON", "family_tree,centers_v1");
    const me = account();
    join(me, book("grandmother"));
    join(me, book("grandfather"));
    const store = centerStore()!;
    for (let i = 0; i < 10; i++)
      await store.createBook("aknc", {
        family: { name: "Книга центра", gift_date: null, contact: null, photo: null, storyteller: { name: "Гость Центров", name_ko: null, birth_year: null, birth_place: null } },
        origin: "kiosk",
        actor: { kind: "manager", ref: null },
      });
    const layer = (await familyLayer(me, bookId("grandmother")))!;
    expect(Object.keys(layer.bookNames).sort()).toEqual([bookId("grandmother"), bookId("grandfather")].sort());
    expect(seen(layer)).not.toContain("Гость Центров");
  });
});
