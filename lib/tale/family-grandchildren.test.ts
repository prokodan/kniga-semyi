// Р4а (флаг family_names, docs/v3/ROD.md §3.6, §4): внуки рассказчика из других книг семьи — в сказке этой книги. Главное: имя из
// закрытой книги не видит тот, кому она закрыта; внуки брата не попадают; готовая сказка сама не меняется. Семьи вымышленные,
// ИИ — заглушка. Путь — как у страницы: книги в памяти → вход → слой → writeTale → getTaleView → taleForPdf.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
const auth = vi.hoisted(() => ({ me: null as null | { accountId: string; service: unknown }, link: null as unknown }));
vi.mock("@/lib/auth/server", async (orig) => {
  const real = await orig<typeof import("@/lib/auth/server")>();
  return { ...real, currentAccount: async () => auth.me, accountsOn: () => true, authService: () => ({ ok: true, service: auth.link }) };
});

import { ai } from "@/lib/ai";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { DEMO_STORIES } from "@/lib/book/pdf/demo";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { answerSamePerson, separatePerson, setNarratorTree } from "@/lib/tree/family-layer";
import { MemoryTreeRepo } from "@/lib/tree/repo";
import type { Story } from "@/lib/types";
import { grantTaleAccess } from "./access";
import { buyTale, continueTale2, createTale, getTaleView, taleForPdf, TALE2_SERVER_GRACE_MS, writeTale } from "./index";
import type { TaleKind, TaleView } from "./types";

// ---------------- люди и книги ----------------

let members: { account: string; family: string; role: FamilyRole }[] = [];
const service = {
  myFamilies: async (id: string): Promise<MyFamily[]> => members.filter((m) => m.account === id).map((m, i) => ({ family_id: m.family, name: `Книга ${i + 1}`, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
  bookOwner: async (family: string) => members.find((m) => m.family === family && m.role === "owner")?.account ?? null,
  role: async (family: string, id: string) => members.find((m) => m.family === family && m.account === id)?.role ?? null,
};
const account = () => ({ accountId: crypto.randomUUID(), service });
type Me = ReturnType<typeof account>;

type Person = [name: string, g: "f" | "m", year?: number, ko?: string];
interface Family {
  gender: "f" | "m";
  /** Первый — рассказчик */
  people: Record<string, Person>;
  rels: [from: string, kind: "parent" | "spouse" | "sibling", to: string][];
  /** Кого рассказчик только назвал: «внучка Яна» */
  said?: [name: string, relation: string][];
}

/** Бабушка: внук Тимур на древе */
const GRANDMOTHER: Family = {
  gender: "f",
  people: { vera: ["Орлова Вера", "f", 1941], gleb: ["Орлов Глеб", "m", 1938], zoya: ["Лугова Зоя", "f", 1944], pavel: ["Орлов Павел", "m", 1965], timur: ["Орлов Тимур", "m", 1992] },
  rels: [["vera", "spouse", "gleb"], ["vera", "sibling", "zoya"], ["vera", "parent", "pavel"], ["gleb", "parent", "pavel"], ["pavel", "parent", "timur"]],
};
/** Дедушка, её муж: тот же Тимур, внучка Дина от дочери, а внучку Яну только назвал. И свой брат с внуком */
const GRANDFATHER: Family = {
  gender: "m",
  people: {
    gleb: ["Орлов Глеб", "m", 1938],
    vera: ["Орлова Вера", "f", 1941],
    pavel: ["Орлов Павел", "m", 1965],
    timur: ["Орлов Тимур", "m", 1992],
    nina: ["Ким Нина", "f", 1968],
    dina: ["Ким Дина", "f", 1990, "김디나"],
    brother: ["Орлов Фома", "m", 1935],
    brotherSon: ["Орлов Лука", "m", 1960],
    brotherGrand: ["Орлов Савва", "m", 1988],
  },
  rels: [
    ["gleb", "spouse", "vera"],
    ["gleb", "parent", "pavel"],
    ["vera", "parent", "pavel"],
    ["pavel", "parent", "timur"],
    ["gleb", "parent", "nina"],
    ["vera", "parent", "nina"],
    ["nina", "parent", "dina"],
    ["gleb", "sibling", "brother"],
    ["brother", "parent", "brotherSon"],
    ["brotherSon", "parent", "brotherGrand"],
  ],
  said: [["Яна", "внучка"], ["Денис", "племянник"]],
};
/** Сестра бабушки: свой внук Марк, а внука Егора только назвала */
const SISTER: Family = {
  gender: "f",
  people: { zoya: ["Лугова Зоя", "f", 1944], vera: ["Орлова Вера", "f", 1941], inna: ["Лугова Инна", "f", 1969], mark: ["Лугов Марк", "m", 1995] },
  rels: [["zoya", "sibling", "vera"], ["zoya", "parent", "inna"], ["inna", "parent", "mark"]],
  said: [["Егор", "внук"]],
};
/** Случай 2: родители снохи Павла — у них общий с бабушкой внук Тимур и свой, от другой дочери */
const IN_LAWS: Family = {
  gender: "m",
  people: { naum: ["Пак Наум", "m", 1937], elena: ["Орлова Елена", "f", 1967], pavel: ["Орлов Павел", "m", 1965], timur: ["Орлов Тимур", "m", 1992], rita: ["Белова Рита", "f", 1970], ilya: ["Белов Илья", "m", 1999] },
  rels: [["naum", "parent", "elena"], ["elena", "spouse", "pavel"], ["elena", "parent", "timur"], ["pavel", "parent", "timur"], ["naum", "parent", "rita"], ["rita", "parent", "ilya"]],
  said: [["Злата", "внучка"]],
};

interface Planted {
  id: string;
  token: string;
  ids: Record<string, string>;
  /** Дописать внука на древо */
  add(parent: string, p: Person): Promise<void>;
}

async function plant(f: Family, stories = 3): Promise<Planted> {
  const store = getFamilyStore() as MemoryFamilyStore;
  const keys = Object.keys(f.people);
  const [name, , year] = f.people[keys[0]!]!;
  const { family, storyteller } = await store.createFamily({
    name: "Книга",
    gift_date: null,
    contact: null,
    storyteller: { name, name_ko: null, birth_year: year ?? null, birth_place: null },
    photo: null,
    langs: { spoken_langs: ["ru"], culture_packs: ["general"], book_langs: ["ru", "ko"] },
  } as Parameters<MemoryFamilyStore["createFamily"]>[0]);
  store.storytellers.get(storyteller.id)!.gender = f.gender;
  const token = (family.id + family.id).replace(/-/g, "").slice(0, 48);
  (store.families.get(family.id) as { access_token?: string }).access_token = token;
  for (let i = 0; i < stories; i++) {
    const d = DEMO_STORIES[i % DEMO_STORIES.length]!;
    const facts = i === 0 ? (f.said ?? []).map(([value, relation]) => ({ type: "person", value, relation })) : [];
    const story = { ...d, id: crypto.randomUUID(), family_id: family.id, storyteller_id: storyteller.id, session_id: null, question_id: null, audio_url: null, duration_sec: 300, transcript: d.text_ru, facts, followups: [], error: null, updated_at: d.created_at } as unknown as Story;
    store.stories.set(story.id, story);
  }
  const repo = new MemoryTreeRepo();
  const ids = Object.fromEntries(keys.map((k) => [k, crypto.randomUUID()]));
  const row = (id: string, [ru, gender, born, ko]: Person) => ({ id, family_id: family.id, kind: "person" as const, name_ru: ru, name_ko: ko ?? null, description: null, story_ids: [], source: "family" as const, birth_year: born ?? null, death_year: null, gender });
  await repo.insertPeople(keys.map((k) => row(ids[k]!, f.people[k]!)));
  await repo.insertEdges(family.id, f.rels.map(([a, kind, b]) => ({ from_entity_id: ids[a]!, to_entity_id: ids[b]!, kind, source: "family" as const })));
  await grantTaleAccess(family.id, "little", "gift");
  return {
    id: family.id,
    token,
    ids,
    add: async (parent, p) => {
      const id = crypto.randomUUID();
      await repo.insertPeople([row(id, p)]);
      await repo.insertEdges(family.id, [{ from_entity_id: ids[parent]!, to_entity_id: id, kind: "parent", source: "family" }]);
    },
  };
}

const join = (me: Me, book: Planted, role: FamilyRole = "owner") => void members.push({ account: me.accountId, family: book.id, role });
/** «Да, это один человек» — ответ владельца */
async function same(me: Me, a: Planted, b: Planted, ...people: string[]) {
  for (const p of people) expect(await answerSamePerson(me, { familyId: a.id, personId: a.ids[p]! }, { familyId: b.id, personId: b.ids[p]! }, true)).toBe("ok");
}

/** Владелец двух книг: бабушка и дедушка, люди связаны */
async function couple(stories = 3) {
  const boss = account();
  const [her, his] = [await plant(GRANDMOTHER, stories), await plant(GRANDFATHER, stories)];
  join(boss, her);
  join(boss, his);
  await same(boss, her, his, "vera", "gleb", "pavel", "timur");
  return { boss, her, his };
}

const names = (v: TaleView) => v.base!.grandchildren.map((g) => g.name);
const idOf = (v: TaleView, name: string) => v.base!.grandchildren.find((g) => g.name === name)!.id;
const look = (book: Planted, me: Me | null, kind: TaleKind = "little") => ((auth.me = me), getTaleView(book.id, kind, { token: book.token }));
const write = (book: Planted, me: Me | null, opts: Parameters<typeof writeTale>[1] = {}) => ((auth.me = me), writeTale(book.id, { ...opts, token: book.token }));
/** Что ушло модели */
async function told(run: () => Promise<TaleView>) {
  const spy = vi.spyOn(ai, "run");
  const view = await run();
  const input = spy.mock.calls.filter((c) => c[0] === "tale").at(-1)?.[1];
  spy.mockRestore();
  return { view, input: input as { grandchildren: string[] } };
}
/** Имена, которых в книге бабушки нет */
const HIS = /Дин|Ян[аеуы]|디나/;

const ON = "family_tree,family_names";
beforeEach(() => {
  vi.stubEnv("FLAGS_ON", ON);
  members = [];
  auth.me = null;
  auth.link = service;
});
afterEach(() => vi.restoreAllMocks());

// ---------------- кого берём ----------------

describe.each([ON, `${ON},tree_order`, `${ON},kin_phrases`, `${ON},tree_order,kin_phrases`, ""])("кого берёт сказка, флаги «%s»", (flags) => {
  beforeEach(() => void vi.stubEnv("FLAGS_ON", flags));

  it("случай 1: в книгу бабушки приходят внуки из книги дедушки — и названная только словами; брат дедушки со своими — нет", async () => {
    const { boss, her, his } = await couple();
    const view = await look(her, boss);
    expect(names(view)).toEqual(["Дина", "Тимур", "Яна"]); // по году рождения, без года — в конце; Тимур один раз
    expect(view.base!.grandchildren.map((g) => Boolean(g.elsewhere))).toEqual([true, false, true]);
    expect(view.base!.grandchildren.every((g) => g.checked)).toBe(true);
    // и обратно: у дедушки все свои уже есть
    const back = await look(his, boss);
    expect(names(back)).toEqual(["Дина", "Тимур", "Яна"]);
    expect(back.base!.grandchildren.some((g) => g.elsewhere)).toBe(false);
  });

  it("случай 16: внуки сестры не приходят к бабушке, внуки бабушки — к сестре: ни по связям, ни по словам", async () => {
    const { boss, her, his } = await couple();
    const hers = await plant(SISTER);
    join(boss, hers);
    await same(boss, her, hers, "vera", "zoya");
    expect(names(await look(her, boss))).toEqual(["Дина", "Тимур", "Яна"]);
    expect(names(await look(his, boss))).toEqual(["Дина", "Тимур", "Яна"]);
    expect(names(await look(hers, boss))).toEqual(["Марк", "Егор"]);
  });

  it("случай 2: вторая линия — общий внук есть, внуки другого деда — нет", async () => {
    const { boss, her } = await couple();
    const law = await plant(IN_LAWS);
    join(boss, law);
    await same(boss, her, law, "pavel", "timur");
    expect(names(await look(her, boss))).toEqual(["Дина", "Тимур", "Яна"]);
    expect(names(await look(law, boss))).toEqual(["Тимур", "Илья", "Злата"]);
  });
});

describe("кого не берёт", () => {
  it("книги не связаны — внуки только свои; разъединили — тоже", async () => {
    const boss = account();
    const [her, stranger] = [await plant(GRANDMOTHER), await plant({ ...IN_LAWS, people: { ...IN_LAWS.people, timur: ["Белов Родион", "m", 1991], pavel: ["Гусев Антон", "m", 1960] } })];
    join(boss, her);
    join(boss, stranger);
    expect(names(await look(her, boss))).toEqual(["Тимур"]);

    const c = await couple();
    for (const p of ["vera", "gleb", "pavel", "timur"]) expect(await separatePerson(c.boss, { familyId: c.his.id, personId: c.his.ids[p]! })).toBe("ok");
    expect(names(await look(c.her, c.boss))).toEqual(["Тимур"]);
  });

  it("тёзка: второго Тимура из другой книги не добавляем, хотя людей не связали", async () => {
    const boss = account();
    const [her, his] = [await plant(GRANDMOTHER), await plant(GRANDFATHER)];
    join(boss, her);
    join(boss, his);
    await same(boss, her, his, "vera", "gleb");
    expect(names(await look(her, boss)).filter((n) => n === "Тимур")).toHaveLength(1);
  });

  it("составное родство (kin_phrases): «внука брата» и непонятное родство из книги дедушки не берём", async () => {
    vi.stubEnv("FLAGS_ON", `${ON},kin_phrases`);
    const boss = account();
    const [her, his] = [await plant(GRANDMOTHER), await plant({ ...GRANDFATHER, said: [["Яна", "внучка"], ["Остап", "внук брата"], ["Фрол", "внук соседа"]] })];
    join(boss, her);
    join(boss, his);
    await same(boss, her, his, "vera", "gleb", "pavel", "timur");
    expect(names(await look(her, boss))).toEqual(["Дина", "Тимур", "Яна"]);
  });

  it("family_names без family_tree, family_tree без family_names, запрос без ссылки — внуки только этой книги, вид ответа прежний", async () => {
    const { boss, her } = await couple();
    vi.stubEnv("FLAGS_ON", "none");
    const was = JSON.stringify(await look(her, boss));
    expect(was).not.toMatch(HIS);
    for (const flags of ["family_names", "family_tree"]) {
      vi.stubEnv("FLAGS_ON", flags);
      expect(JSON.stringify(await look(her, boss))).toBe(was);
    }
    vi.stubEnv("FLAGS_ON", ON);
    expect(names(await getTaleView(her.id))).toEqual(["Тимур"]);
  });

  it("слой не собрался — сказка пишется со своими внуками", async () => {
    const { boss, her } = await couple();
    const down = async () => Promise.reject(new Error("база недоступна"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect((await told(() => write(her, { ...boss, service: { ...service, myFamilies: down } }))).input.grandchildren).toEqual(["Тимур"]);
    expect(warn.mock.calls.join()).toMatch(/слой «семья» не собрался/);
  });
});

// ---------------- кому видно ----------------

describe("имена из книги — только тому, кому она открыта", () => {
  it.each<FamilyRole>(["editor", "viewer"])("%s приглашён только в книгу бабушки — имён из книги дедушки нет ни в списке, ни в ответе; пригласили во вторую — есть", async (role) => {
    const { her, his } = await couple();
    const guest = account();
    join(guest, her, role);
    const view = await look(her, guest);
    expect(names(view)).toEqual(["Тимур"]);
    expect(JSON.stringify(view)).not.toMatch(HIS);
    for (const id of Object.values(his.ids)) expect(JSON.stringify(view)).not.toContain(id);
    join(guest, his, "viewer");
    expect(names(await look(her, guest))).toEqual(["Дина", "Тимур", "Яна"]);
  });

  it("рассказчик по ссылке — только свои; владелец включил показ древа — все; чужой аккаунт и книга без владельца — только свои", async () => {
    const { boss, her } = await couple();
    expect(names(await look(her, null))).toEqual(["Тимур"]);
    expect(await setNarratorTree(boss, her.id, true)).toBe(true);
    expect(names(await look(her, null))).toEqual(["Дина", "Тимур", "Яна"]);
    await setNarratorTree(boss, her.id, false);
    expect(names(await look(her, account()))).toEqual(["Тимур"]);
    members = [];
    expect(names(await look(her, null))).toEqual(["Тимур"]);
  });

  it("соавтор без доступа пишет сказку: модели уходят только внуки этой книги", async () => {
    const { her } = await couple();
    const guest = account();
    join(guest, her, "editor");
    const { view, input } = await told(() => write(her, guest));
    expect(input.grandchildren).toEqual(["Тимур"]);
    expect(JSON.stringify(input)).not.toMatch(HIS);
    expect(view.childName).toBe("Тимур");
  });

  it("не дописалась: владелец звал внуков из обеих книг — соавтор без доступа обращения не видит и в новую сказку оно не уходит", async () => {
    const { boss, her } = await couple();
    const guest = account();
    join(guest, her, "editor");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const spy = vi.spyOn(ai, "run").mockRejectedValue(new Error("сбой"));
    await expect(write(her, boss)).rejects.toThrow();
    spy.mockRestore();
    const view = await look(her, guest);
    expect(view).toMatchObject({ status: "failed", childName: null });
    expect(JSON.stringify(view)).not.toMatch(HIS);

    // своих внуков у книги больше нет: прошлое обращение не становится «вписанным руками» именем
    const only = await plant({ ...GRANDMOTHER, people: { vera: GRANDMOTHER.people.vera!, gleb: GRANDMOTHER.people.gleb! }, rels: [["vera", "spouse", "gleb"]] });
    const second = await plant(GRANDFATHER);
    join(boss, only);
    join(boss, second);
    join(guest, only, "editor");
    await same(boss, only, second, "vera", "gleb");
    const first = await write(only, boss);
    expect(first.childName).toBe("Дина, Тимур и Яна");
    for (const childName of [undefined, first.childName]) expect((await told(() => write(only, guest, { again: true, childName })).catch(() => null))?.input.grandchildren ?? []).toEqual([]);
  });
});

// ---------------- галочки ----------------

describe("снятые галочки", () => {
  it("владелец снял внука из другой книги — его нет в сказке; соавтор без доступа переписал — галочка владельца осталась снятой", async () => {
    const { boss, her } = await couple();
    const guest = account();
    join(guest, her, "editor");
    const before = await look(her, boss);
    const { view, input } = await told(() => write(her, boss, { excluded: [idOf(before, "Дина")] }));
    expect(input.grandchildren).toEqual(["Тимур", "Яна"]);
    expect(view.base!.grandchildren.map((g) => [g.name, g.checked])).toEqual([["Дина", false], ["Тимур", true], ["Яна", true]]);
    expect(view.grandchildrenChanged).toBeUndefined();

    expect((await told(() => write(her, guest, { again: true, excluded: [] }))).input.grandchildren).toEqual(["Тимур"]);
    expect((await look(her, boss)).base!.grandchildren.map((g) => [g.name, g.checked])).toEqual([["Дина", false], ["Тимур", true], ["Яна", true]]);
  });

  it("человека связали с записью третьей книги — снятая галочка держится, с какой бы книги ни пришла карточка", async () => {
    const { boss, her, his } = await couple();
    const third = await plant({ ...GRANDFATHER, people: { ...GRANDFATHER.people, gleb: GRANDFATHER.people.vera!, vera: GRANDFATHER.people.gleb! }, said: [] });
    join(boss, third);
    // в третьей книге рассказчица — Вера: там её зовут ключом gleb
    expect(await answerSamePerson(boss, { familyId: her.id, personId: her.ids.vera! }, { familyId: third.id, personId: third.ids.gleb! }, true)).toBe("ok");
    await same(boss, his, third, "dina");
    await write(her, boss, { excluded: [idOf(await look(her, boss), "Дина")] });
    const guest = account();
    join(guest, her, "viewer");
    for (const book of [his, third]) {
      join(guest, book, "viewer");
      expect((await look(her, guest)).base!.grandchildren.find((g) => g.name === "Дина")).toMatchObject({ checked: false });
      members = members.filter((m) => !(m.account === guest.accountId && m.family === book.id));
    }
  });
});

// ---------------- готовая сказка ----------------

describe("готовая сказка сама не меняется", () => {
  const frozen = ({ title, pages, childName, updatedAt }: TaleView) => ({ title, pages, childName, updatedAt });

  it("написана без флага: включили — текст, посвящение на экране и в PDF прежние; владельцу — только подсказка «написать заново»", async () => {
    const { boss, her } = await couple();
    vi.stubEnv("FLAGS_ON", "none");
    const was = await write(her, boss);
    const pdf = await taleForPdf(her.id, "ru");
    expect(was.dedication).toBeUndefined();

    vi.stubEnv("FLAGS_ON", ON);
    const now = await look(her, boss);
    expect(frozen(now)).toEqual(frozen(was));
    expect(now.dedication).toEqual([{ name: "Тимур", nameKo: null }]);
    expect(names(now)).toEqual(["Дина", "Тимур", "Яна"]);
    expect(now.grandchildrenChanged).toBe(true);
    expect(await taleForPdf(her.id, "ru")).toEqual(pdf);
    expect((await write(her, boss)).updatedAt).toBe(was.updatedAt); // повторный запрос не переписывает
    // тому, кто книги дедушки не видит, подсказки нет
    const guest = account();
    join(guest, her, "editor");
    expect((await look(her, guest)).grandchildrenChanged).toBeUndefined();

    const { view, input } = await told(() => write(her, boss, { again: true }));
    expect(input.grandchildren).toEqual(["Дина", "Тимур", "Яна"]);
    expect(view).toMatchObject({ childName: "Дина, Тимур и Яна", dedication: [{ name: "Дина", nameKo: "디나" }, { name: "Тимур" }, { name: "Яна" }] });
    expect((await taleForPdf(her.id, "ko")).dedication).toEqual(["디나", "Тимур", "Яна"]);
    expect(JSON.stringify(input)).not.toMatch(/Ким Дина|1990/); // только имя
  });

  it("написана с внуками из обеих книг: второй внук появился, книги разъединили, доступ закрыт, флаг выключили — сказка прежняя", async () => {
    const { boss, her, his } = await couple();
    const guest = account();
    join(guest, her, "viewer");
    const was = await write(her, boss);
    const pdf = await taleForPdf(her.id, "ru");
    expect(pdf.dedication).toEqual(["Дина", "Тимур", "Яна"]);
    const same = async (v: TaleView) => {
      expect(frozen(v)).toEqual(frozen(was));
      expect(await taleForPdf(her.id, "ru")).toEqual(pdf);
    };
    // закрыта книга дедушки: сказка читается вся (она лежит в этой книге), ложной подсказки «состав изменился» нет
    const closed = await look(her, guest);
    await same(closed);
    expect(closed.dedication!.map((g) => g.name)).toEqual(pdf.dedication);
    expect(names(closed)).toEqual(["Тимур"]);
    expect(closed.grandchildrenChanged).toBeUndefined();

    await his.add("nina", ["Ким Марта", "f", 2001]);
    const grown = await look(her, boss);
    await same(grown);
    expect(grown.dedication!.map((g) => g.name)).toEqual(pdf.dedication);
    expect(grown.grandchildrenChanged).toBe(true);

    vi.stubEnv("FLAGS_ON", "none");
    const off = await look(her, boss);
    await same(off);
    expect(off.grandchildrenChanged).toBeUndefined();

    vi.stubEnv("FLAGS_ON", ON);
    for (const p of ["vera", "gleb", "pavel", "timur"]) await separatePerson(boss, { familyId: his.id, personId: his.ids[p]! });
    const apart = await look(her, boss);
    await same(apart);
    expect(names(apart)).toEqual(["Тимур"]);
    expect(apart.grandchildrenChanged).toBe(true); // владелец видит всё: состав и правда другой
  });
});

// ---------------- И4: имя, похожее на фамилию, и посвящение без family_names ----------------

/** Внуки, у которых имя кончается как фамилия (#1739) */
const LOOKALIKE: Family = {
  ...GRANDMOTHER,
  people: { ...GRANDMOTHER.people, timur: ["Белов Яков", "m", 1992], eva: ["Белова Ева", "f", 1995] },
  rels: [...GRANDMOTHER.rels, ["pavel", "parent", "eva"]],
  said: [],
};
const own = async (f: Family) => {
  const boss = account();
  const book = await plant(f);
  join(boss, book);
  return { boss, book };
};

describe("#1739 (флаг tale_names): внук назван по имени, а не по фамилии", () => {
  it("без флага — как раньше, по фамилии; с флагом — «Яков» и «Ева»: в списке, в задании модели, на экране и в PDF", async () => {
    for (const [flags, want] of [["none", ["Белов", "Белова"]], ["tale_names", ["Яков", "Ева"]], [`${ON},tale_names`, ["Яков", "Ева"]], ["", ["Яков", "Ева"]]] as const) {
      vi.stubEnv("FLAGS_ON", flags);
      const { boss, book } = await own(LOOKALIKE);
      const { view, input } = await told(() => write(book, boss));
      expect(names(view), flags).toEqual(want);
      expect(input.grandchildren, flags).toEqual(want);
      expect((await taleForPdf(book.id, "ru")).dedication, flags).toEqual(want);
      if (flags !== "none") expect(view.dedication!.map((g) => g.name)).toEqual(want);
    }
  });

  it("внук из другой книги семьи — тоже по имени", async () => {
    vi.stubEnv("FLAGS_ON", `${ON},tale_names`);
    const boss = account();
    const [her, his] = [await plant(GRANDMOTHER), await plant({ ...GRANDFATHER, people: { ...GRANDFATHER.people, dina: ["Белова Ева", "f", 1990] } })];
    join(boss, her);
    join(boss, his);
    await same(boss, her, his, "vera", "gleb", "pavel", "timur");
    expect(names(await look(her, boss))).toEqual(["Ева", "Тимур", "Яна"]);
  });

  it("готовая сказка, где внука звали «Белов»: текст, посвящение и PDF прежние, «состав внуков изменился» не говорим; новый внук — говорим", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const { boss, book } = await own(LOOKALIKE);
    const was = await write(book, boss);
    const pdf = await taleForPdf(book.id, "ru");

    for (const flags of ["tale_names", `${ON},tale_names`]) {
      vi.stubEnv("FLAGS_ON", flags);
      const now = await look(book, boss);
      expect([now.title, now.pages, now.childName, now.updatedAt]).toEqual([was.title, was.pages, was.childName, was.updatedAt]);
      expect(now.dedication!.map((g) => g.name)).toEqual(pdf.dedication);
      expect(names(now)).toEqual(["Яков", "Ева"]);
      expect(now.grandchildrenChanged, flags).toBeUndefined();
      expect(await taleForPdf(book.id, "ru")).toEqual(pdf);
    }
    await book.add("pavel", ["Орлов Марк", "m", 2003]);
    expect((await look(book, boss)).grandchildrenChanged).toBe(true);
    expect((await told(() => write(book, boss, { again: true }))).input.grandchildren).toEqual(["Яков", "Ева", "Марк"]);
  });

  it("правка семьи важнее: внука переименовали в «Белов Пётр» — сказка зовёт Петром", async () => {
    vi.stubEnv("FLAGS_ON", "tale_names");
    const { boss, book } = await own({ ...LOOKALIKE, people: { ...LOOKALIKE.people, timur: ["Белов Пётр", "m", 1992] } });
    expect(names(await look(book, boss))).toEqual(["Пётр", "Ева"]);
  });
});

describe("#1738 (флаг tale_names без family_names): посвящение готовой сказки на экране — как в PDF", () => {
  it("внук появился после написания: без флага обложка зовёт и его, с флагом — только тех, кому написали", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const { boss, book } = await own(GRANDMOTHER);
    await write(book, boss);
    const pdf = await taleForPdf(book.id, "ru");
    await book.add("pavel", ["Орлов Марк", "m", 2003]);
    const off = await look(book, boss);
    expect(off.dedication).toBeUndefined();
    expect(names(off)).toEqual(["Тимур", "Марк"]); // обложка берёт этот список — расходится с PDF

    vi.stubEnv("FLAGS_ON", "tale_names");
    const on = await look(book, boss);
    expect(on.dedication!.map((g) => g.name)).toEqual(["Тимур"]);
    expect(pdf.dedication).toEqual(["Тимур"]);
    expect(names(on)).toEqual(["Тимур", "Марк"]); // выбор для новой сказки — по нынешнему древу
    expect(await taleForPdf(book.id, "ru")).toEqual(pdf);
  });
});

// ---------------- «Сказка 2.0» ----------------

describe("«Сказка» по шагам", () => {
  const T2 = `${ON},tales_v2`;

  it("владелец купил и начал, дописал сервер без входа — внуки те, что выбрал владелец; соавтор посреди работы чужих имён не видит", async () => {
    vi.stubEnv("FLAGS_ON", T2);
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      const { boss, her } = await couple(12);
      const guest = account();
      join(guest, her, "editor");
      auth.me = boss;
      const bought = await buyTale(her.id, { token: her.token });
      expect(names(bought)).toEqual(["Дина", "Тимур", "Яна"]);
      const spy = vi.spyOn(ai, "run");
      expect(await write(her, boss, { kind: "tale2", excluded: [idOf(bought, "Дина")] })).toMatchObject({ status: "writing" });
      const middle = await look(her, guest, "tale2");
      expect(middle.status).toBe("writing");
      expect(JSON.stringify(middle)).not.toMatch(HIS);

      auth.me = null;
      vi.setSystemTime(Date.now() + TALE2_SERVER_GRACE_MS + 1000);
      for (let i = 0; i < 6 && (await continueTale2(her.id, { first: i === 0 })).more; i++);
      const inputs = spy.mock.calls.filter((c) => c[0] === "tale_v2").map((c) => c[1] as { grandchildren: string[] });
      expect(inputs.length).toBeGreaterThan(0);
      for (const i of inputs) expect(i.grandchildren).toEqual(["Тимур", "Яна"]);
      expect(await look(her, boss, "tale2")).toMatchObject({ status: "ready", dedication: [{ name: "Тимур" }, { name: "Яна" }] });
    } finally {
      vi.useRealTimers();
    }
  });

  it("createTale одним вызовом — тот же состав", async () => {
    const { boss, her } = await couple();
    auth.me = boss;
    expect((await createTale(her.id, { token: her.token })).dedication!.map((g) => g.name)).toEqual(["Дина", "Тимур", "Яна"]);
  });
});
