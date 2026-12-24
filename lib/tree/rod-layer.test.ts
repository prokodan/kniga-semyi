// Р5б (флаг rod_v1, docs/v3/ROD.md §3, §4, §7): кому и что отдаёт слой «Род» на сервере. Книги, люди и Роды — в памяти процесса,
// вступают настоящим rodService. Главное: Род видят только владелец и соавтор этой книги; после выхода и исключения чужого не осталось;
// прямой запрос отдаёт не больше страницы.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
const auth = vi.hoisted(() => ({ me: null as null | { accountId: string; fresh: boolean; service: unknown } }));
vi.mock("@/lib/auth/server", async (orig) => {
  const real = await orig<typeof import("@/lib/auth/server")>();
  return { ...real, currentAccount: async () => auth.me, accountsOn: () => true };
});

import type { MyFamily } from "@/lib/auth/store";
import { can, type FamilyRole } from "@/lib/authz";
import { rodActor } from "@/lib/authz/server";
import { getFamilyStore } from "@/lib/db/access";
import { rodStore } from "@/lib/db/rod";
import { rodService } from "@/lib/rod/service";
import { join, rodOf, type Bed, type TestBook } from "@/lib/rod/testing/bed";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import { coupleBook, inlawBook, rodBook, SECRET, uncleBook, type RodTestBook } from "./fixtures/rod-books";
import { rodFaces, rodLayer, rodLayerByLink, rodLineOf, rodLoss, rodOwn, rodShown, rodsOf, type RodLayerView } from "./rod-layer";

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
  role: async (f: string, id: string) => members.find((m) => m.family_id === f && m.account_id === id)?.role ?? null,
};
const viewer = (accountId: string) => ({ accountId, fresh: false, service });
const person = (family: string, role: FamilyRole) => {
  const id = crypto.randomUUID();
  members.push({ family_id: family, account_id: id, role });
  return viewer(id);
};

/** Книга в памяти процесса; первый в people — якорь */
function seed(b: RodTestBook, anchor: string, owner?: TestBook): TestBook {
  getFamilyStore();
  g.__familyMemoryStore.families.set(b.familyId, { id: b.familyId, name: "Книга", labs: [], source: "family", access_token: b.familyId.replace(/-/g, "").padEnd(48, "0") });
  for (const s of b.src.storytellers) g.__familyMemoryStore.storytellers.set(s.id, { ...s, family_id: b.familyId });
  for (const e of b.src.entities) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: "2026-12-01T00:00:00Z" } as FamilyEntity);
  for (const r of b.src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: b.familyId, created_at: "2026-12-01T00:00:00Z" } as FamilyRelation);
  const accountId = owner?.accountId ?? crypto.randomUUID();
  members.push({ family_id: b.familyId, account_id: accountId, role: "owner" });
  return { accountId, familyId: b.familyId, people: [b.id(anchor)], storyteller: b.storyteller };
}
const [uncle, couple, inlaw] = [uncleBook(), coupleBook(), inlawBook()];
const token = (b: RodTestBook) => b.familyId.replace(/-/g, "").padEnd(48, "0");
const rods = () => rodOf({ store: rodStore()! } as Bed, { lineOf: rodLineOf });
const text = (v: unknown) => JSON.stringify(v);
const names = (v: RodLayerView | null) => (v ? [v, ...v.islands].flatMap((p) => [...p.model.nodes, ...p.model.hidden, ...p.model.others].map((x) => x.name)) : []);
const FOREIGN = /Оксана|Роман|Борис|Галина|Леонид|Алла|Мадина|Эвелина/;

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("FLAGS_ON", "family_tree,rod_v1");
  vi.stubEnv("ROD_SHOW_LIVING", "all");
  vi.stubEnv("ROD_SHOW_CHILDREN", "name");
  members = [];
  auth.me = null;
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  delete g.__rodMemory;
  g.__authMemory = { get members() { return members; } }; // prettier-ignore
});

/** Марат пригласил Оксану: общий предок — Степан */
async function mumRod() {
  const [a, b] = [seed(uncle, "father"), seed(couple, "father")];
  const rod = await join(rods(), a, b);
  return { a, b, rod };
}

describe("кто видит Род (§4)", () => {
  it("владелец и соавтор этой книги — да; читатель, посторонний, владелец другой книги и гость — нет", async () => {
    const { a, b } = await mumRod();
    for (const me of [viewer(a.accountId), person(a.familyId, "editor")]) expect(names(await rodLayer(me, a.familyId)).join()).toMatch(/Цай Оксана/);
    for (const me of [person(a.familyId, "viewer"), viewer(crypto.randomUUID()), viewer(b.accountId), null]) {
      expect(await rodLayer(me, a.familyId, { opened: "all" })).toBeNull();
      expect(await rodsOf(me, a.familyId)).toBeNull();
    }
  });

  it("по ссылке: сама ссылка и читатель не видят ничего; вошли владелец или соавтор — слой есть", async () => {
    const { a } = await mumRod();
    expect(await rodActor(token(uncle))).toBeNull();
    expect(await rodLayerByLink(token(uncle), { opened: "all" })).toBeNull();
    auth.me = person(a.familyId, "viewer");
    expect(await rodLayerByLink(token(uncle), { opened: "all" })).toBeNull();
    for (const role of ["editor", "owner"] as const) {
      auth.me = role === "owner" ? viewer(a.accountId) : person(a.familyId, role);
      expect(await rodActor(token(uncle))).toMatchObject({ familyId: a.familyId, actor: { kind: "member", role } });
      expect(names(await rodLayerByLink(token(uncle))).join()).toMatch(/Цай Оксана/);
    }
    expect(await rodLayerByLink(token(couple))).toBeNull(); // чужая ссылка своему аккаунту ничего не открывает
    for (const bad of [null, undefined, "", "0".repeat(48)]) expect(await rodLayerByLink(bad)).toBeNull();
  });

  it("управляет владелец со свежим кодом; соавтор — нет", async () => {
    const { a } = await mumRod();
    expect(await rodLayer(viewer(a.accountId), a.familyId)).toMatchObject({ canManage: true });
    expect(await rodLayer(person(a.familyId, "editor"), a.familyId)).toMatchObject({ canManage: false });
    const owner = { kind: "member" as const, familyId: a.familyId, role: "owner" as const, accountId: a.accountId, fresh: false };
    expect(can(owner, { action: "rod_manage", family: { id: a.familyId } })).not.toBe("ok");
  });

  it("«Древо видят»: владельцы и соавторы, без читателей; один человек с двумя книгами — один; почт и аккаунтов в ответе нет", async () => {
    const { a, b, rod } = await mumRod();
    person(a.familyId, "editor");
    const reader = person(b.familyId, "viewer");
    const both = person(b.familyId, "editor");
    members.push({ family_id: a.familyId, account_id: both.accountId, role: "editor" });
    const v = (await rodLayer(viewer(a.accountId), a.familyId))!;
    expect(v).toMatchObject({ rodId: rod, rodIds: [rod], watchers: 4, unread: 0 });
    expect(v.families).toEqual([
      { mine: true, familyIds: [a.familyId], narrators: ["Югай Марат"], watchers: 3, paused: false },
      { mine: false, familyIds: [b.familyId], narrators: ["Цай Оксана"], watchers: 2, paused: false },
    ]);
    for (const id of [a.accountId, b.accountId, reader.accountId, both.accountId]) expect(text(v)).not.toContain(id);
  });

  it("флаг выключен — слоя нет, хранилище Рода не спрашиваем; то же в Production без ответа юриста", async () => {
    const { a } = await mumRod();
    vi.stubEnv("FLAGS_ON", "family_tree");
    auth.me = viewer(a.accountId);
    expect(await rodLayer(auth.me as never, a.familyId)).toBeNull();
    expect(await rodLayerByLink(token(uncle))).toBeNull();
    expect(await rodActor(token(uncle))).toBeNull();
    expect(await rodLineOf(a.familyId, a.people)).toBeNull();
    vi.stubEnv("FLAGS_ON", "family_tree,rod_v1");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("ROD_LEGAL_OK", "");
    expect(await rodActor(token(uncle))).toBeNull();
    expect(await rodLayer(auth.me as never, a.familyId)).toBeNull();
  });
});

describe("что уходит с сервера", () => {
  it("описаний, фото, мест и глав чужой книги нет; года ребёнка нет; ссылок на истории нет", async () => {
    const { a } = await mumRod();
    const v = (await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))!;
    const own = new Set(uncle.src.entities.map((e) => e.id));
    const foreign = [...v.model.nodes, ...v.model.hidden, ...v.model.others].filter((x) => !own.has(x.id));
    expect(foreign.length).toBeGreaterThan(8);
    expect(text(foreign)).not.toMatch(new RegExp(`${SECRET}|2016`));
    expect(text(v.islands) + text(v.families) + text(v.branches)).not.toContain(SECRET);
    for (const c of Object.values(v.cards)) {
      expect(c.about).toEqual([]);
      for (const b of c.books) if (b.familyId !== a.familyId) expect(b.storyIds).toEqual([]);
    }
  });

  it("настройка показа не задана — только умершие", async () => {
    const { a } = await mumRod();
    vi.stubEnv("ROD_SHOW_LIVING", "");
    vi.stubEnv("ROD_SHOW_CHILDREN", "");
    const v = (await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))!;
    expect(text(v)).not.toMatch(/Оксана|Роман|Леонид|Алла|Мадина|Эвелина|Мирон/);
    expect(names(v).join()).toMatch(/Борис/);
    expect(v.families[1]!.narrators).toEqual([]); // рассказчица жива — её имени нет и в списке семей
  });

  it("«Скрыть от Рода» и согласие действуют сразу; «не показывать детей» — тоже", async () => {
    const { a, b, rod } = await mumRod();
    const look = async () => text(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }));
    await rods().setHidden(b, couple.id("husband"), true);
    expect(await look()).not.toMatch(/Роман/);
    expect(await look()).not.toContain(couple.id("husband"));
    expect(text(await rodLayer(viewer(b.accountId), b.familyId))).toMatch(/Роман/); // в своей книге он есть
    await rods().setHideChildren(b, rod, true);
    expect(await look()).not.toMatch(/Эвелина|Мирон/);
    vi.stubEnv("ROD_SHOW_LIVING", "consent");
    expect(await look()).not.toMatch(/Денис/);
    await rods().setPersonConsent(b, couple.id("son"), true);
    expect(await look()).toMatch(/Денис/);
    await rods().setPersonConsent(b, couple.id("son"), false);
    expect(await look()).not.toMatch(/Денис/);
  });

  it("прямой запрос: чужой Род, id скрытого, свёрнутого и выдуманного — ничего сверх страницы", async () => {
    const { a, b } = await mumRod();
    await rods().setHidden(b, couple.id("husband"), true);
    const me = viewer(a.accountId);
    const page = text(await rodLayer(me, a.familyId));
    expect(text(await rodLayer(me, a.familyId, { rodId: crypto.randomUUID() }))).toBe(page);
    for (const id of [couple.id("husband"), couple.id("hfather"), couple.id("neighbour"), "x"]) expect(text(await rodLayer(me, a.familyId, { opened: [id] }))).toBe(page);
  });
});

describe("прямой запрос о человеке: сервер отвечает тем, что показывает древо (#1683)", () => {
  it("скрытый, живой, ребёнок, вне линии предка, из книги не этого Рода и выдуманный — один ответ; кого показывают — можно", async () => {
    const { a, b, rod } = await mumRod();
    const other = seed(inlaw, "me");
    const second = seed(rodBook(9, "me", { me: ["Югай Марат", "m", 1960] }, []), "me", a);
    const s = rodService()!;
    await s.acceptWarning({ accountId: a.accountId, familyId: second.familyId });
    const answers = async (family: string, person: string) => {
      const to = { family, person };
      const said = (p: Promise<unknown>) => p.then(() => "ok", (e: unknown) => (e as { code?: string }).code ?? "сбой");
      return [
        await said(s.proposeLink(a, rod, uncle.id("me"), to)),
        await said(s.setKin(a, rod, a.storyteller, to, "дядя")),
        await said(s.preview((dry) => dry.addBook(a, rod, second.familyId, { person: second.people[0]!, to }))),
      ];
    };
    const no = ["wrong_person", "wrong_person", "wrong_person"];
    expect(await answers(b.familyId, crypto.randomUUID())).toEqual(no);
    expect(await answers(other.familyId, inlaw.id("me")), "книга не из этого Рода").toEqual(no);
    await s.setHidden(b, couple.id("husband"), true);
    expect(await answers(b.familyId, couple.id("husband")), "скрыт").toEqual(no);
    vi.stubEnv("ROD_SHOW_LIVING", "deceased");
    expect(await answers(b.familyId, couple.id("hbrother")), "живой").toEqual(no);
    vi.stubEnv("ROD_SHOW_LIVING", "all");
    vi.stubEnv("ROD_SHOW_CHILDREN", "none");
    expect(await answers(b.familyId, couple.id("girl")), "ребёнок").toEqual(no);
    vi.stubEnv("ROD_SHOW_CHILDREN", "name");
    expect(await answers(b.familyId, couple.id("brother")), "этого родне показывают").toEqual(["ok", "ok", "ok"]);
    await s.setMode(b, rod, "anchor_line");
    expect(await answers(b.familyId, couple.id("hbrother")), "вне линии предка").toEqual(no);
  });

  it("свои книги владелец знает и без Рода: вторую книгу ставят к человеку первой", async () => {
    const { a, rod } = await mumRod();
    const second = seed(rodBook(9, "me", { me: ["Югай Марат", "m", 1960] }, []), "me", a);
    const s = rodService()!;
    await s.acceptWarning({ accountId: a.accountId, familyId: second.familyId });
    vi.stubEnv("ROD_SHOW_LIVING", "deceased");
    await s.addBook(a, rod, second.familyId, { person: second.people[0]!, to: { family: a.familyId, person: uncle.id("me") } });
    expect((await s.forBook(second.familyId)).map((r) => r.rodId)).toEqual([rod]);
  });
});

describe("rodShown — видят ли этого человека (подсказки «Что уточнить?»)", () => {
  it("то же, что в древе: скрытый, вне линии, сосед, выдуманный, своя книга и чужой Род — нет; после выхода — никого", async () => {
    const { a, b, rod } = await mumRod();
    const sees = (key: string) => rodShown(a.familyId, { family: b.familyId, person: couple.id(key) });
    const layer = text(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }));
    for (const e of couple.src.entities) {
      const glued = e.id === couple.id("father"); // Степан — та же карточка, что у Марата
      expect(await rodShown(a.familyId, { family: b.familyId, person: e.id }), e.name_ru).toBe(glued || layer.includes(e.id));
    }
    expect(await sees("neighbour")).toBe(false);
    expect(await rodShown(a.familyId, { family: b.familyId, person: crypto.randomUUID() })).toBe(false);
    expect(await rodShown(a.familyId, { family: b.familyId, person: uncle.id("son") })).toBe(false);
    expect(await rodShown(a.familyId, { family: a.familyId, person: uncle.id("father") })).toBe(false);
    expect(await rodShown(crypto.randomUUID(), { family: b.familyId, person: couple.id("son") })).toBe(false);
    await rods().setHidden(b, couple.id("husband"), true);
    expect(await sees("husband")).toBe(false);
    await rods().setMode(b, rod, "anchor_line");
    expect([await sees("son"), await sees("hbrother")]).toEqual([true, false]);
    vi.stubEnv("ROD_SHOW_LIVING", "deceased");
    expect(await sees("son")).toBe(false);
    vi.stubEnv("ROD_SHOW_LIVING", "all");
    await rods().leave(b, rod);
    expect(await sees("son")).toBe(false);
    vi.stubEnv("FLAGS_ON", "family_tree");
    expect(await sees("son")).toBe(false);
  });
});

describe("состав Рода меняется — показ меняется сразу", () => {
  it("запрос ещё не подтвердили — не видно ничего", async () => {
    const [a, b] = [seed(uncle, "father"), seed(couple, "father")];
    const s = rods();
    await s.acceptWarning(a);
    await s.acceptWarning(b);
    const { token: t } = await s.invite(a, { anchor: a.people[0]! });
    await s.request(b, t);
    expect(await rodLayer(viewer(b.accountId), b.familyId)).toBeNull();
    expect(text(await rodLayer(viewer(a.accountId), a.familyId))).not.toMatch(FOREIGN);
  });

  it("вышла или исключили — чужих карточек нет ни у кого, даже по старым id", async () => {
    for (const how of ["leave", "exclude"] as const) {
      members = [];
      delete g.__rodMemory;
      const { a, b, rod } = await mumRod();
      if (how === "leave") await rods().leave(b, rod);
      else await rods().exclude(a, rod, b.familyId);
      const old = Object.values(couple.src.entities).map((e) => e.id).slice(0, 10);
      for (const opts of [{}, { opened: "all" as const }, { opened: old, rodId: rod }]) {
        expect(text(await rodLayer(viewer(a.accountId), a.familyId, opts))).not.toMatch(FOREIGN);
        expect(text(await rodLayer(viewer(b.accountId), b.familyId, opts))).not.toMatch(/Марат|Динара|Тимур|Арсен/);
      }
    }
  });

  it("случай 4: Оксана вступила во второй Род — каждый видит только свою линию; она выбирает, какой Род смотреть", async () => {
    const { a, b, rod } = await mumRod();
    const c = seed(inlaw, "father");
    const second = await join(rods(), c, { ...b, people: [couple.id("hfather")] }, { secondOk: true });
    const mum = await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" });
    expect(text(mum)).toMatch(/Роман/);
    expect(text(mum)).not.toMatch(/Борис|Галина|Леонид|Алла/);
    const dad = await rodLayer(viewer(c.accountId), c.familyId, { opened: "all" });
    expect(text(dad)).toMatch(/Оксана/);
    expect(text(dad)).not.toMatch(/Степан|Вера|Марат|Тимур/);
    const me = viewer(b.accountId);
    expect((await rodsOf(me, b.familyId))!.map((r) => r.rodId).sort()).toEqual([rod, second].sort());
    const first = (await rodLayer(me, b.familyId, { rodId: rod, opened: "all" }))!;
    expect(first).toMatchObject({ rodId: rod, mode: "anchor_line" });
    expect(text(first)).toMatch(/Тимур/);
    expect(text(first)).not.toMatch(/Леонид Цай/);
    expect(text(await rodLayer(me, b.familyId, { rodId: second, opened: "all" }))).toMatch(/Леонид Цай/);
  });

  it("второй Род, общий предок не выбран: по слову «муж» или «дядя» родню первого Рода не показываем; «сестра» — родители общие (§3.6)", async () => {
    const { a, b } = await mumRod();
    const c = seed(inlaw, "father");
    const second = await join(rods(), c, b, { secondOk: true, anchor: false });
    const dad = async () => text(await rodLayer(viewer(c.accountId), c.familyId, { opened: "all" }));
    const to = { family: c.familyId, person: inlaw.id("me") };
    expect(await dad()).not.toMatch(/Оксана|Марат/);
    for (const word of ["муж", "дядя", "мама", "внук", "двоюродный брат", "родня"]) {
      await rods().setKin(b, second, b.storyteller, to, word);
      expect(await dad(), word).toMatch(/Цай Оксана/);
      expect(await dad(), word).toMatch(/Цай Эвелина/);
      expect(await dad(), word).not.toMatch(/Степан|Вера|Марат|Тимур/);
      for (const key of ["father", "mother", "brother"]) expect(await rodShown(c.familyId, { family: b.familyId, person: couple.id(key) }), word).toBe(false);
    }
    await rods().setKin(b, second, b.storyteller, to, "сестра");
    expect(await dad()).toMatch(/Степан/);
    expect(text(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))).not.toMatch(/Борис|Леонид/);
  });

  it("второй Род, вместо предка — скрепка на рассказчике: родню первого Рода не показываем ни на экране, ни по прямому запросу; назвали предка — его линия (#1807)", async () => {
    const { a, b } = await mumRod();
    const c = seed(inlaw, "father");
    const second = await join(rods(), c, b, { secondOk: true, anchor: false });
    const s = rodService()!;
    await s.proposeLink(b, second, couple.id("me"), { family: c.familyId, person: inlaw.id("mother") });
    const seen = async () => text(await rodLayer(viewer(c.accountId), c.familyId, { opened: "all" }));
    const closed = async (when: string) => {
      expect(await seen(), when).toMatch(/Цай Эвелина/);
      expect(await seen(), when).not.toMatch(/Степан|Вера|Марат|Тимур/);
      const old = couple.src.entities.map((e) => e.id);
      expect(text(await rodLayer(viewer(c.accountId), c.familyId, { opened: old, rodId: second })), when).not.toMatch(/Степан|Вера|Марат|Тимур/);
      for (const key of ["father", "mother", "brother"]) expect(await rodShown(c.familyId, { family: b.familyId, person: couple.id(key) }), when).toBe(false);
    };
    await closed("предложена");
    await s.confirmLink(c, (await s.forBook(c.familyId))[0]!.links.find((l) => l.state === "pending")!.id);
    await closed("подтверждена");
    expect((await rodOwn(viewer(b.accountId), b.familyId))!.rods).toContainEqual({ rodId: second, anchors: [couple.id("me")], paused: false });
    await s.attachAnchor(b, second, couple.id("father"));
    expect(await seen()).toMatch(/Степан/);
    expect(text(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))).toMatch(/Роман/);
  });

  it("случай 14: Марат исключил Леонида, Оксана связана с обоими — друг друга не видят и через неё; прямой запрос — тоже", async () => {
    const { a, b, rod } = await mumRod();
    const c = seed(inlaw, "mother");
    await join(rods(), { ...a, people: [uncle.id("wife")] }, c);
    const s = rodService()!;
    await s.proposeLink(b, rod, couple.id("hfather"), { family: c.familyId, person: inlaw.id("father") });
    await s.confirmLink(c, (await s.forBook(c.familyId))[0]!.links.find((l) => l.state === "pending")!.id);
    expect(text(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))).toMatch(/Алла/);
    await s.exclude(a, rod, c.familyId);
    const [left, right] = [await s.forBook(a.familyId), await s.forBook(c.familyId)];
    expect([left.length, right.length]).toEqual([1, 1]);
    const all = (ids: string[]) => [{ opened: "all" as const }, { opened: ids, rodId: left[0]!.rodId }, { opened: ids, rodId: right[0]!.rodId }];
    for (const o of all(inlaw.src.entities.map((e) => e.id))) expect(text(await rodLayer(viewer(a.accountId), a.familyId, o))).not.toMatch(/Леонид|Алла|Борис|Галина/);
    for (const o of all(uncle.src.entities.map((e) => e.id))) expect(text(await rodLayer(viewer(c.accountId), c.familyId, o))).not.toMatch(/Марат|Динара|Тимур|Арсен|Степан|Вера/);
    for (const e of inlaw.src.entities) expect(await rodShown(a.familyId, { family: c.familyId, person: e.id })).toBe(false);
    for (const e of uncle.src.entities) expect(await rodShown(c.familyId, { family: a.familyId, person: e.id })).toBe(false);
    await expect(s.proposeLink(a, left[0]!.rodId, uncle.id("me"), { family: c.familyId, person: inlaw.id("me") })).rejects.toMatchObject({ code: "wrong_person" });
  });

  it("книга на паузе — её людей нет; своя на паузе — родни нет; книга осталась без владельца — её нет", async () => {
    const { a, b } = await mumRod();
    const store = g.__rodMemory as { world: (s: unknown) => Promise<{ members: { family_id: string; state: string }[] }> };
    const real = store.world.bind(store);
    const pause = (id: string) =>
      vi.spyOn(store, "world").mockImplementation(async (s) => {
        const w = await real(s);
        return { ...w, members: w.members.map((m) => (m.family_id === id ? { ...m, state: "paused" } : m)) };
      });
    pause(b.familyId);
    const v = (await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))!;
    expect(text(v)).not.toMatch(FOREIGN);
    expect(v.families[1]).toMatchObject({ paused: true, narrators: [] });
    pause(a.familyId);
    expect(text(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))).not.toMatch(FOREIGN);
    vi.restoreAllMocks();
    members = members.filter((m) => m.account_id !== b.accountId);
    expect(text(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))).not.toMatch(FOREIGN);
  });

  it("чужая книга не прочиталась — остальное древо есть, книга не названа", async () => {
    const { a, b } = await mumRod();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const index = await import("./index");
    const real = index.loadTree;
    vi.spyOn(index, "loadTree").mockImplementation(async (id, o) => {
      if (id === b.familyId) throw new Error("нет связи");
      return real(id, o);
    });
    const v = (await rodLayer(viewer(a.accountId), a.familyId))!;
    expect(v.unread).toBe(1);
    expect(names(v)).toContain("Югай Марат");
    expect(warn.mock.calls.flat().join()).not.toContain(b.familyId);
    vi.restoreAllMocks();
  });
});

describe("«что исчезнет» равно тому, что исчезло (Р5г)", () => {
  /** Чужие карточки книги во всех её Родах: ветви раскрыты, предел не мешает */
  async function foreign(me: TestBook): Promise<Map<string, string[]>> {
    const out = new Map<string, string[]>();
    for (const r of (await rodsOf(viewer(me.accountId), me.familyId)) ?? []) {
      const v = (await rodLayer(viewer(me.accountId), me.familyId, { rodId: r.rodId, opened: "all" }))!;
      for (const part of [v, ...v.islands]) for (const c of Object.values(part.cards)) if (c.from !== null) out.set(c.id, c.books.map((x) => x.personId));
    }
    return out;
  }
  const gone = (was: Map<string, string[]>, is: Map<string, string[]>) => {
    const left = new Set([...is.values()].flat());
    return [...was.values()].filter((ids) => !ids.some((id) => left.has(id))).length;
  };

  it("выход и исключение, у обеих сторон; скрытый в число не входит", async () => {
    for (const hide of [false, true])
      for (const how of ["leave", "exclude"] as const) {
        members = [];
        delete g.__rodMemory;
        const { a, b, rod } = await mumRod();
        if (hide) await rods().setHidden(b, couple.id("mother"), true);
        const [wasA, wasB] = [await foreign(a), await foreign(b)];
        const by = how === "leave" ? b : a;
        const loss = (await rodLoss(by, [b.familyId], (s) => (how === "leave" ? s.leave(b, rod) : s.exclude(a, rod, b.familyId))))!;
        expect([await foreign(a), await foreign(b)]).toEqual([wasA, wasB]); // подсчёт ничего не записал
        if (how === "leave") await rods().leave(b, rod);
        else await rods().exclude(a, rod, b.familyId);
        const [lostA, lostB] = [gone(wasA, await foreign(a)), gone(wasB, await foreign(b))];
        expect(lostA).toBeGreaterThan(2);
        expect(loss).toEqual({ mine: how === "leave" ? lostB : lostA, theirs: how === "leave" ? lostA : lostB, split: false });
      }
  });

  it("книга в двух Родах выходит из одного: второй Род в число не входит", async () => {
    const { a, b, rod } = await mumRod();
    const c = seed(inlaw, "father");
    await join(rods(), c, { ...b, people: [couple.id("hfather")] }, { secondOk: true });
    const [wasB, wasA, wasC] = [await foreign(b), await foreign(a), await foreign(c)];
    const loss = (await rodLoss(b, [b.familyId], (s) => s.leave(b, rod)))!;
    await rods().leave(b, rod);
    expect(loss).toEqual({ mine: gone(wasB, await foreign(b)), theirs: gone(wasA, await foreign(a)), split: false });
    expect(await foreign(c)).toEqual(wasC);
  });

  it("имена для вопросов — те же, что на древе: скрытого, вне линии и чужого Рода нет", async () => {
    const { a, b, rod } = await mumRod();
    await rods().setHidden(b, couple.id("mother"), true);
    const faces = await rodFaces(a.familyId, rod);
    const cards = await foreign(a);
    expect([...cards.values()].flat().every((id) => faces.list.some((p) => p.personId === id) || [...uncle.src.entities].some((e) => e.id === id))).toBe(true);
    expect(faces.of({ family: b.familyId, person: couple.id("mother") })).toBeNull();
    expect(faces.of({ family: b.familyId, person: couple.id("father") })?.personId).toBe(couple.id("father"));
    expect(text(faces.list)).not.toContain(SECRET);
    expect((await rodFaces(a.familyId, crypto.randomUUID())).list).toEqual([]);
    expect((await rodFaces(crypto.randomUUID(), rod)).list).toEqual([]);
  });
});

it("rodService() сам считает линию предка: родне сообщают, сколько людей она перестанет видеть", async () => {
  const { a, b, rod } = await mumRod();
  const line = (await rodLineOf(b.familyId, [couple.id("father")]))!;
  expect(line.inside.has(couple.id("son"))).toBe(true);
  expect(line.inside.has(couple.id("hbrother"))).toBe(false);
  expect(line.outside).toBe(5);
  const s = rodService()!;
  await s.setMode(b, rod, "anchor_line");
  expect((await s.events(a.familyId)).find((e) => e.type === "line_only")).toMatchObject({ people: 5 });
  expect(text(await rodLayer(viewer(a.accountId), a.familyId, { opened: "all" }))).not.toMatch(/Борис|Леонид/);
});
