// Р3в (флаг family_tree): экраны слоя «семья» — «Как связаны книги» и переключатель «Книга · Семья» в древе. Сервер без базы
// (память процесса), страницы собираются целиком в HTML. Главное — условие остановки волны 2 (ROD.md §15.4): имя из книги, к
// которой у человека нет доступа, на экран не попадает ни по кнопке, ни по прямому адресу.
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  permanentRedirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
  useRouter: () => ({ refresh: () => undefined, replace: () => undefined, push: () => undefined }),
}));
const auth = vi.hoisted(() => ({ me: null as null | { accountId: string; service: unknown }, service: null as unknown }));
vi.mock("@/lib/auth/server", async (orig) => ({
  ...(await orig<typeof import("@/lib/auth/server")>()),
  accountsOn: () => true,
  authService: () => ({ ok: true, service: auth.service }),
  currentAccount: async () => auth.me,
  requireAccount: async (next: string) => {
    if (!auth.me) throw new Error(`REDIRECT:/login?next=${next}`);
    return auth.me;
  },
}));

import TreePage from "@/app/(family)/f/[token]/tree/page";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import type { LinkRow } from "@/lib/db/links";
import type { TreeSource } from "@/lib/tree/build";
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { bookId, ownBook, personOf, withOwnIds, type BookKey } from "@/lib/tree/fixtures/two-books";
import { answerSamePerson, familyLinks, setNarratorTree } from "@/lib/tree/family-layer";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import { answerAction, separateAction, separateInTree } from "./actions";
import LinksPage from "./page";

const g = globalThis as unknown as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore: { families: Map<string, unknown>; storytellers: Map<string, unknown> };
  __linkMemory?: { rows: Map<string, LinkRow> };
};

let members: { account: string; family: string; role: FamilyRole; name: string }[] = [];
const titles = new Map<string, string>();
const tokenOf = (familyId: string) => familyId.replaceAll("-", "").padStart(64, "a");

const service = {
  myFamilies: async (id: string): Promise<MyFamily[]> =>
    members.filter((m) => m.account === id).map((m, i) => ({ family_id: m.family, name: m.name, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
  bookOwner: async (family: string) => members.find((m) => m.family === family && m.role === "owner")?.account ?? null,
  hasOwner: async (family: string) => members.some((m) => m.family === family && m.role === "owner"),
  role: async (family: string, id: string) => members.find((m) => m.family === family && m.account === id)?.role ?? null,
};
const account = () => ({ accountId: crypto.randomUUID(), service });
type Me = ReturnType<typeof account>;
const join = (me: Me, family: string, role: FamilyRole = "owner") => void members.push({ account: me.accountId, family, role, name: titles.get(family) ?? "Книга" });

function seed(src: TreeSource, title: string): string {
  const created_at = "2026-12-01T00:00:00Z";
  getFamilyStore();
  titles.set(src.familyId, title);
  g.__familyMemoryStore.families.set(src.familyId, { id: src.familyId, name: title, labs: [], source: "family", access_token: tokenOf(src.familyId), created_at, packs: [], book_langs: ["ru"] });
  for (const s of src.storytellers) g.__familyMemoryStore.storytellers.set(s.id, { spoken_langs: ["ru"], ...s, family_id: src.familyId, created_at });
  for (const e of src.entities) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: created_at } as FamilyEntity);
  for (const r of src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: src.familyId, created_at } as FamilyRelation);
  return src.familyId;
}
const TITLES: Partial<Record<BookKey, string>> = { grandmother: "Бабушкина книга", grandfather: "Дедушкина книга", stranger: "Чужая книга" };
const book = (key: BookKey) => seed(ownBook(key), TITLES[key]!);
const rows = () => [...(g.__linkMemory?.rows.values() ?? [])];

const html = (el: unknown) => renderToStaticMarkup(el as ReactElement).replaceAll("&amp;", "&").replaceAll("<!-- -->", "");
const linksPage = async (sp: Record<string, string> = {}) => html(await LinksPage({ searchParams: Promise.resolve(sp) }));
const treePage = async (familyId: string, sp: Record<string, string> = {}) => html(await TreePage({ params: Promise.resolve({ token: tokenOf(familyId) }), searchParams: Promise.resolve(sp) }));
/** Всё, что страница отдаёт в браузер, — и данные древа, которых на экране не видно (в коде страницы они есть) */
const sent = async (familyId: string, sp: Record<string, string>) =>
  JSON.stringify(await TreePage({ params: Promise.resolve({ token: tokenOf(familyId) }), searchParams: Promise.resolve(sp) }), (k, v: unknown) => (k.startsWith("_") || (k === "type" && typeof v !== "string") ? undefined : v));
const has = (page: string, id: string) => page.includes(`data-testid="${id}"`);
const count = (page: string, id: string) => page.split(`data-testid="${id}"`).length - 1;
const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
};
const went = async (p: Promise<unknown>) => {
  try {
    await p;
  } catch (e) {
    return (e as Error).message.replace("REDIRECT:", "");
  }
  return "";
};
const pair = (a: BookKey, x: string, b: BookKey, y: string) => ({ family_a: bookId(a), person_a: personOf(a, x), family_b: bookId(b), person_b: personOf(b, y) });

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "family_tree,accounts_v1");
  members = [];
  auth.me = null;
  auth.service = service;
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  delete g.__linkMemory;
});

/** Владелец бабушкиной и дедушкиной книг (случай 1) */
function couple(): Me {
  const me = account();
  join(me, book("grandmother"));
  join(me, book("grandfather"));
  auth.me = me;
  return me;
}

/** Случай 16: книги дедушки и его брата */
function brothers(): { me: Me; a: string; b: string } {
  const me = account();
  const [x, y] = [withOwnIds(brothersFamily("grandfather", "family"), 1), withOwnIds(brothersFamily("brother", "family"), 2)];
  const [a, b] = [seed(x, "Книга Герасима"), seed(y, "Книга Платона")];
  join(me, a);
  join(me, b);
  auth.me = me;
  return { me, a, b };
}

const GRANDFATHER_ONLY = /Кузьма|Аким|Савва|Сафонова|Дедушкина книга/;

describe("древо: «Книга · Семья»", () => {
  it("владелец двух книг: переключатель есть; «Книга» — прежнее древо, «Семья» — люди обеих книг и пометки", async () => {
    couple();
    const own = await treePage(bookId("grandmother"));
    expect(has(own, "tree-layers")).toBe(true);
    expect(own).not.toMatch(/Кузьма|Аким|Савва/);
    expect(has(own, "family-branches")).toBe(false);

    const family = await treePage(bookId("grandmother"), { layer: "family", open: "all" });
    expect(family).toMatch(/Кузьма/);
    expect(family).toContain("из книги «Дедушкина книга»");
    expect(family).toContain('data-from="other"');
    expect(family).toContain("есть книга");
    expect(has(family, "family-layer-err")).toBe(false);
  });

  it("слой — только просмотр: ни «Исправить», ни «Добавить человека»; в древе книги они остались", async () => {
    couple();
    expect(await treePage(bookId("grandmother"))).toContain("Добавить человека");
    expect(await treePage(bookId("grandmother"), { layer: "family" })).not.toContain("Добавить человека");
  });

  it("родня супруга свёрнута: число и «Открыть ветвь», имён в ответе нет; открыли — имена есть", async () => {
    couple();
    const page = await treePage(bookId("grandmother"), { layer: "family" });
    expect(has(page, "family-branch")).toBe(true);
    expect(page).not.toMatch(/Кузьма|Аким|Савва/);
    const [, href] = /data-testid="branch-open"[^>]*href="([^"]+)"/.exec(page) ?? [];
    expect(href).toMatch(/\?layer=family&/);
    const open = new URL(href!, "http://x").searchParams.get("open")!;
    const opened = await treePage(bookId("grandmother"), { layer: "family", open });
    expect(opened).toMatch(/Кузьма/);
    expect(has(opened, "branch-close")).toBe(true);
  });

  it("случай 16: до ответа книга брата не связана; после «Да, один» брат и его ветвь — на экране", async () => {
    const { a } = brothers();
    const before = await treePage(a, { layer: "family", open: "all" });
    expect(has(before, "family-questions")).toBe(true);
    expect(before).toContain("Книга Платона");
    expect(before).not.toMatch(/Станислав|Данияр|Родион/);

    const page = await linksPage();
    for (const [, q] of page.matchAll(/<form([\s\S]*?)<\/form>/g)) {
      const value = (n: string) => new RegExp(`name="${n}" value="([^"]+)"`).exec(q!)![1]!;
      expect(await went(answerAction(form({ family_a: value("family_a"), person_a: value("person_a"), family_b: value("family_b"), person_b: value("person_b"), answer: "yes" })))).toBe("/account/links?r=yes");
    }
    const after = await treePage(a, { layer: "family" });
    expect(has(after, "family-questions")).toBe(false);
    expect(has(after, "family-apart")).toBe(false);
    expect(after).toMatch(/Тян Платон/);
    expect(after).toMatch(/Станислав/);
    expect(after).toMatch(/Данияр/);
    expect(after).not.toMatch(/Огай Матвей/); // родня жены брата — свёрнута, числом
    expect(has(after, "family-branch")).toBe(true);
  });
});

/** Чего в слое не бывает ни у кого, кроме владельца: ответы о связях и адреса чужих книг */
function onlyLooks(page: string, other: string) {
  for (const id of ["family-questions", "family-links", "family-layer-err"]) expect(has(page, id), id).toBe(false);
  expect(page).not.toContain("/account/links");
  expect(page).not.toContain(tokenOf(other));
  expect(page).not.toContain(`/account/books/${other}`);
}
const LAYER_URLS: Record<string, string>[] = [{ layer: "family" }, { layer: "family", open: "all" }];
const invite = (family: string, role: FamilyRole) => {
  const me = account();
  join(me, family, role);
  return me;
};

describe("СТОП-условие: имён из книги без доступа нет ни у кого (ROD.md §4, случай 7)", () => {
  it.each<FamilyRole>(["editor", "viewer"])("%s одной книги: переключатель есть, люди другой — только числом; «Как связаны» и вопросов нет", async (role) => {
    couple();
    auth.me = invite(bookId("grandmother"), role);
    const own = await treePage(bookId("grandmother"));
    expect(has(own, "tree-layers")).toBe(true);
    expect(has(own, "family-elsewhere")).toBe(false);
    expect(own).not.toMatch(GRANDFATHER_ONLY);
    for (const sp of LAYER_URLS) {
      const page = await treePage(bookId("grandmother"), sp);
      expect(page).toContain("tree-person");
      expect(page).toContain("Ещё 6 человек — в других книгах семьи.");
      expect(page).not.toMatch(GRANDFATHER_ONLY);
      expect(page).not.toContain("есть книга");
      for (const id of ["family-apart", "family-skipped", "family-branches"]) expect(has(page, id), id).toBe(false);
      onlyLooks(page, bookId("grandfather"));
      const data = await sent(bookId("grandmother"), sp);
      expect(data).toContain("Лоскутова");
      expect(data).not.toMatch(GRANDFATHER_ONLY);
      for (const secret of [bookId("grandfather"), personOf("grandfather", "me"), tokenOf(bookId("grandfather"))]) expect(data).not.toContain(secret);
    }
    expect(rows()).toEqual([]); // посмотрел не владелец — в базу ничего не пишем
  });

  it.each<FamilyRole>(["editor", "viewer"])("%s обеих книг: люди обеих, числа нет, связывать по-прежнему нельзя", async (role) => {
    couple();
    const me = invite(bookId("grandmother"), role);
    join(me, bookId("grandfather"), role);
    auth.me = me;
    const page = await treePage(bookId("grandmother"), { layer: "family", open: "all" });
    expect(page).toMatch(/Кузьма/);
    expect(page).toContain("из книги «Дедушкина книга»");
    for (const id of ["family-elsewhere", "family-links", "family-questions"]) expect(has(page, id), id).toBe(false);
    expect(await separateInTree({ familyId: bookId("grandfather"), personId: personOf("grandfather", "me") })).toBe("forbidden");
  });

  it("гость по ссылке и чужой с входом: пока владелец не включил показ — древо книги; включил — люди всех книг без кнопок и адресов", async () => {
    const boss = couple();
    const guests = [null, account()];
    const look = async (me: Me | null, sp: Record<string, string>) => {
      auth.me = me;
      return treePage(bookId("grandmother"), sp);
    };
    for (const me of guests)
      for (const sp of [{}, ...LAYER_URLS]) {
        const page = await look(me, sp);
        expect(page).toContain("tree-person");
        expect(page).not.toMatch(GRANDFATHER_ONLY);
        for (const id of ["tree-layers", "family-elsewhere", "family-branches"]) expect(has(page, id), id).toBe(false);
        onlyLooks(page, bookId("grandfather"));
      }

    await setNarratorTree(boss, bookId("grandmother"), true);
    for (const me of guests) {
      const own = await look(me, {});
      expect(has(own, "tree-layers")).toBe(true);
      expect(own).not.toMatch(GRANDFATHER_ONLY);
      const folded = await look(me, { layer: "family" });
      expect(folded).not.toMatch(/Кузьма|Аким|Савва/);
      const data = await sent(bookId("grandmother"), { layer: "family" });
      expect(data).not.toMatch(/Кузьма|Аким|Савва/);
      expect(data).not.toContain(tokenOf(bookId("grandfather")));
      expect(has(folded, "family-branch")).toBe(true);
      const page = await look(me, { layer: "family", open: "all" });
      expect(page).toMatch(/Кузьма/);
      expect(has(page, "family-elsewhere")).toBe(false);
      expect(page).toContain("Здесь его можно только смотреть");
      expect(page).not.toContain("Все ваши книги");
      onlyLooks(page, bookId("grandfather"));
    }
    // включено у бабушкиной книги — по ссылке дедушкиной показа нет
    auth.me = null;
    expect(has(await treePage(bookId("grandfather"), { layer: "family", open: "all" }), "tree-layers")).toBe(false);

    await setNarratorTree(boss, bookId("grandmother"), false);
    expect(await look(null, { layer: "family", open: "all" })).not.toMatch(GRANDFATHER_ONLY);
  });

  it.each<FamilyRole>(["editor", "viewer"])("показ рассказчику включён, вошёл %s — всё равно только число", async (role) => {
    const boss = couple();
    await setNarratorTree(boss, bookId("grandmother"), true);
    auth.me = invite(bookId("grandmother"), role);
    const page = await treePage(bookId("grandmother"), { layer: "family", open: "all" });
    expect(page).toContain("Ещё 6 человек");
    expect(page).not.toMatch(GRANDFATHER_ONLY);
  });

  it("случай 16 у соавтора: книга брата закрыта — ветви брата нет, только число; пригласили и туда — ветвь на экране", async () => {
    const { me: boss, a, b } = brothers();
    const { questions } = (await familyLinks(boss))!;
    for (const q of questions) expect(await answerSamePerson(boss, q.a, q.b, true)).toBe("ok");
    const BROTHER = /Станислав|Данияр|Родион|Маргарита|Огай|Книга Платона/;

    const editor = invite(a, "editor");
    auth.me = editor;
    for (const sp of LAYER_URLS) {
      const page = await treePage(a, sp);
      expect(page).toMatch(/Тян Платон/); // брат есть и в книге дедушки
      expect(page).not.toMatch(BROTHER);
      expect(has(page, "family-elsewhere")).toBe(true);
      onlyLooks(page, b);
      const data = await sent(a, sp);
      expect(data).not.toMatch(BROTHER);
      expect(data).not.toContain(b);
    }

    join(editor, b, "viewer");
    const both = await treePage(a, { layer: "family" });
    expect(both).toMatch(/Станислав/);
    expect(both).toMatch(/Данияр/);
    expect(both).not.toMatch(/Огай Матвей/); // родня жены брата — свёрнута, числом
    for (const id of ["family-elsewhere", "family-links", "family-questions", "family-apart"]) expect(has(both, id), id).toBe(false);
  });

  it("у владельца одна книга — переключателя нет ни у кого", async () => {
    const boss = account();
    join(boss, book("grandmother"));
    await setNarratorTree(boss, bookId("grandmother"), true);
    for (const me of [boss, invite(bookId("grandmother"), "editor"), null]) {
      auth.me = me;
      expect(has(await treePage(bookId("grandmother"), { layer: "family" }), "tree-layers")).toBe(false);
    }
  });

  it("своя книга и чужая, где он соавтор, — разные семьи: слоя нет, «Как связаны» — «пока одна книга», связать и разъединить нельзя", async () => {
    const boss = account();
    join(boss, book("grandfather"));
    join(boss, book("stranger"));
    const me = account();
    join(me, book("grandmother"));
    join(me, bookId("grandfather"), "editor");
    auth.me = me;
    expect(await treePage(bookId("grandmother"), { layer: "family", open: "all" })).not.toMatch(GRANDFATHER_ONLY);
    expect(await treePage(bookId("grandfather"), { layer: "family", open: "all" })).not.toContain("Бабушкина книга");
    const page = await linksPage({ pick: "1" });
    expect(has(page, "links-few")).toBe(true);
    expect(page).not.toMatch(/Лоскут|Кузьма|Аким/);
    expect(await went(answerAction(form({ ...pair("grandmother", "husband", "grandfather", "me"), answer: "yes" })))).toBe("/account/links?r=fail");
    expect(await went(separateAction(form(pair("grandfather", "me", "grandmother", "me"))))).toBe("/account/links?r=fail");
    expect(await separateInTree({ familyId: bookId("grandfather"), personId: personOf("grandfather", "me") })).toBe("forbidden");
    expect(rows()).toEqual([]);
  });

  it("без входа «Как связаны» — на вход, ответы не пишутся", async () => {
    couple();
    auth.me = null;
    expect(await went(linksPage())).toMatch(/^\/login/);
    expect(await went(answerAction(form({ ...pair("grandmother", "husband", "grandfather", "me"), answer: "yes" })))).toMatch(/^\/login/);
    expect(await separateInTree({ familyId: bookId("grandmother"), personId: personOf("grandmother", "husband") })).toBe("forbidden");
    expect(rows()).toEqual([]);
  });
});

describe("«Как связаны книги»", () => {
  it("одна книга или ни одной — объясняем, кнопок связи нет", async () => {
    const me = account();
    auth.me = me;
    expect(await linksPage()).toContain('data-books="0"');
    join(me, book("grandmother"));
    const page = await linksPage();
    expect(page).toContain('data-books="1"');
    expect(has(page, "links-pick")).toBe(false);
  });

  it("связано само: люди с пометкой; «Разъединить» — пара распалась и больше не соединяется", async () => {
    couple();
    const page = await linksPage();
    expect(count(page, "links-group")).toBe(3);
    expect(page).toContain("связано само");
    expect(has(page, "links-empty")).toBe(false);
    expect(page).toContain(`/f/${tokenOf(bookId("grandmother"))}/tree?layer=family`);

    expect(await went(separateAction(form({ family_a: bookId("grandfather"), person_a: personOf("grandfather", "son") })))).toBe("/account/links?r=split");
    const after = await linksPage({ r: "split" });
    expect(after).toContain('data-result="split"');
    expect(count(after, "links-group")).toBe(2);
    expect(count(await linksPage(), "links-group")).toBe(2);
  });

  it("#1682: вопрос на экране; «Нет, разные» — больше не спрашиваем, экран «пока не связаны» с кнопкой; связали руками — «вы связали»", async () => {
    const { a, b } = brothers();
    const first = await linksPage();
    expect(count(first, "links-question")).toBe(2);
    expect(first).toContain("Это один человек?");
    expect(has(first, "links-linked")).toBe(false);
    expect(rows()).toEqual([]); // показать вопрос — ещё не связать

    const asked = [...first.matchAll(/<form([\s\S]*?)<\/form>/g)].map(([, q]) => Object.fromEntries(["family_a", "person_a", "family_b", "person_b"].map((n) => [n, new RegExp(`name="${n}" value="([^"]+)"`).exec(q!)![1]!])));
    for (const q of asked) expect(await went(answerAction(form({ ...q, answer: "no" })))).toBe("/account/links?r=no");
    const empty = await linksPage();
    expect(has(empty, "links-questions")).toBe(false);
    expect(has(empty, "links-empty")).toBe(true);
    expect(empty).toContain("Эти книги пока не связаны");
    expect(empty).toContain('href="/account/links?pick=1"');
    expect(await treePage(a, { layer: "family" })).toContain("Эти книги пока не связаны с этим древом: Книга Платона");

    const pick = await linksPage({ pick: "1" });
    expect(has(pick, "links-pick-a") && has(pick, "links-pick-b")).toBe(true);
    expect(await went(answerAction(form({ ...asked[0]!, answer: "yes", pick: "1" })))).toBe("/account/links?r=yes");
    const linked = await linksPage();
    expect(count(linked, "links-group")).toBe(1);
    expect(linked).toContain("вы связали");
    expect([a, b]).toContain(asked[0]!.family_a);
  });

  it("выбор руками: не выбрали — просим выбрать; два разных человека одной книги — объясняем, почему нельзя", async () => {
    couple();
    await linksPage();
    expect(await went(answerAction(form({ family_a: bookId("grandmother"), person_a: "", family_b: bookId("grandfather"), person_b: "", pick: "1" })))).toBe("/account/links?r=pick&pick=1");
    const back = await went(answerAction(form({ ...pair("grandmother", "son", "grandfather", "me"), answer: "yes", pick: "1" })));
    expect(back).toBe(`/account/links?r=conflict&pick=1&a=${bookId("grandmother")}&b=${bookId("grandfather")}`);
    const page = await linksPage({ r: "conflict", pick: "1" });
    expect(page).toContain('data-result="conflict"');
    expect(has(page, "links-pick-people")).toBe(true);
  });

  it("три книги: сначала — какие две, одну и ту же дважды не берём", async () => {
    const me = couple();
    join(me, book("stranger"));
    expect(has(await linksPage({ pick: "1" }), "links-pick-books")).toBe(true);
    const same = await linksPage({ pick: "1", a: bookId("stranger"), b: bookId("stranger") });
    expect(has(same, "links-pick-books")).toBe(true);
    expect(same).toContain("Выберите двух людей из разных книг");
    const page = await linksPage({ pick: "1", a: bookId("stranger"), b: bookId("grandmother") });
    expect(has(page, "links-pick-people")).toBe(true);
    expect(page).toContain("Чужая книга");
  });
});

describe("флаг выключен — всё как сейчас", () => {
  it("«Как связаны» — 404, в древе нет переключателя и слоя, ответы не пишутся", async () => {
    couple();
    vi.stubEnv("FLAGS_ON", "accounts_v1");
    expect(await went(linksPage())).toBe("NOT_FOUND");
    const plain = await treePage(bookId("grandmother"));
    expect(has(plain, "tree-layers")).toBe(false);
    expect(await treePage(bookId("grandmother"), { layer: "family", open: "all" })).not.toMatch(GRANDFATHER_ONLY);
    const boss = auth.me;
    for (const me of [invite(bookId("grandmother"), "editor"), invite(bookId("grandmother"), "viewer"), null]) {
      auth.me = me;
      for (const sp of LAYER_URLS) {
        const page = await treePage(bookId("grandmother"), sp);
        for (const id of ["tree-layers", "family-elsewhere"]) expect(has(page, id), id).toBe(false);
        expect(page).not.toMatch(GRANDFATHER_ONLY);
      }
    }
    auth.me = boss;
    expect(await went(answerAction(form({ ...pair("grandmother", "husband", "grandfather", "me"), answer: "yes" })))).toBe("/account");
    expect(await separateInTree({ familyId: bookId("grandmother"), personId: personOf("grandmother", "husband") })).toBe("forbidden");
    expect(rows()).toEqual([]);
  });
});
