// Р5г (флаг rod_v1, docs/v3/ROD.md §4, §6, §7, §8.5, §8.7, §10.5): древо Рода и его кабинет целиком. Страницы выполняются на сервере,
// действия вызываются как формы; Роды, книги и люди — в памяти процесса, семьи вымышленные. Условие остановки волны 4 (§15.4): Роду не
// видно текста, фото, главы, года ребёнка и скрытого человека; Род не виден читателю; после выхода чужих карточек не осталось.
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, getAll: () => [], set: () => undefined, has: () => false }),
  headers: async () => new Headers({ host: "kniga.test", "x-forwarded-for": "10.0.0.9" }),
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
  usePathname: () => "/account/rod",
  useSearchParams: () => new URLSearchParams(),
}));
interface FakeMe {
  accountId: string;
  fresh: boolean;
  service: unknown;
}
const auth = vi.hoisted(() => ({ me: null as null | FakeMe, service: null as unknown }));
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
import { rodCardAction } from "@/app/(family)/f/[token]/tree/rod-actions";
import { requestAction } from "@/app/rod/[token]/actions";
import LinkPage from "@/app/rod/[token]/page";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import { rodStore } from "@/lib/db/rod";
import { rodService } from "@/lib/rod/service";
import { RodError } from "@/lib/rod/state";
import { join, type TestBook } from "@/lib/rod/testing/bed";
import { coupleBook, inlawBook, rodBook, SECRET, uncleBook, type RodEdge, type RodPerson, type RodTestBook } from "@/lib/tree/fixtures/rod-books";
import { rodLayer, rodLoss, type RodLayerView } from "@/lib/tree/rod-layer";
import type { RodCardOp } from "@/lib/tree/rod-ops";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import { confirmAction, createInviteAction } from "./actions";
import AddPage from "./add/page";
import AnchorPage from "./anchor/page";
import ConfirmPage from "./confirm/page";
import InvitePage from "./invite/page";
import ManagePage from "./manage/page";
import RodPage from "./page";
import { addBookAction, blockHintsAction, dropKinAction, excludeAction, kidsAction, kinAction, leaveAction, modeAction, pairAction, rejectHintAction, sameAction, sameAskAction, taskAction, unhideAction, unlinkAction } from "./tree-actions";

const g = globalThis as unknown as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore: { families: Map<string, unknown>; storytellers: Map<string, unknown>; stories: Map<string, unknown> };
  __authMemory?: unknown;
  __rodMemory?: unknown;
};
let members: { family_id: string; account_id: string; role: FamilyRole }[] = [];
const titles = new Map<string, string>();
const service = {
  myFamilies: async (id: string): Promise<MyFamily[]> =>
    members.filter((m) => m.account_id === id).map((m, i) => ({ family_id: m.family_id, name: titles.get(m.family_id)!, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
  bookOwner: async (f: string) => members.find((m) => m.family_id === f && m.role === "owner")?.account_id ?? null,
  hasOwner: async (f: string) => members.some((m) => m.family_id === f && m.role === "owner"),
  role: async (f: string, id: string) => members.find((m) => m.family_id === f && m.account_id === id)?.role ?? null,
  memberRoles: async (f: string) => members.filter((m) => m.family_id === f).map((m) => ({ accountId: m.account_id, role: m.role })),
  displayName: async () => "Кто Нибудь",
  maskedEmail: async () => "к…о@e2e.test",
  ownerNotice: async () => null,
  emailHmacOf: async () => null,
};
const as = (accountId: string | null, fresh = true) => void (auth.me = accountId ? { accountId, fresh, service } : null);
const tokenOf = (f: string) => f.replaceAll("-", "").padStart(64, "a");
const member = (family: string, role: FamilyRole) => {
  const id = crypto.randomUUID();
  members.push({ family_id: family, account_id: id, role });
  return id;
};

type Seeded = TestBook & { book: RodTestBook; mark: string };
/** Книга в памяти. mark — метка во всех закрытых полях этой книги: описание, фото, место, глава, название. У каждой книги своя. */
function seed(b: RodTestBook, title: string, anchor: string, owner?: TestBook): Seeded {
  const mark = `${SECRET}${title}`;
  const own = <X,>(x: X): X => JSON.parse(JSON.stringify(x).replaceAll(SECRET, mark)) as X;
  const created_at = "2026-12-01T00:00:00Z";
  getFamilyStore();
  titles.set(b.familyId, `Название${mark}`);
  g.__familyMemoryStore.families.set(b.familyId, { id: b.familyId, name: `Название${mark}`, labs: [], source: "family", access_token: tokenOf(b.familyId), created_at, packs: [], book_langs: ["ru"], region: "KZ" });
  for (const s of own(b.src.storytellers)) g.__familyMemoryStore.storytellers.set(s.id, { spoken_langs: ["ru"], ...s, family_id: b.familyId, created_at });
  for (const e of own(b.src.entities)) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: created_at } as FamilyEntity);
  for (const r of b.src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: b.familyId, created_at } as FamilyRelation);
  for (const c of own(b.src.chapters)) g.__familyMemoryStore.stories.set(c.id, { ...c, family_id: b.familyId, title: `Глава ${mark}`, status: "ready", transcript: mark, followups: [], created_at, updated_at: created_at });
  const accountId = owner?.accountId ?? crypto.randomUUID();
  members.push({ family_id: b.familyId, account_id: accountId, role: "owner" });
  return { accountId, familyId: b.familyId, people: [b.id(anchor)], storyteller: b.storyteller, book: b, mark };
}

/** Всё, что сервер отдаёт браузеру: серверные части выполняем, у клиентских берём свойства */
async function sent(node: unknown, depth = 0): Promise<string> {
  if (node === null || node === undefined || typeof node === "boolean" || typeof node === "function" || depth > 90) return "";
  if (typeof node !== "object") return `${String(node)} `;
  if (node instanceof Promise) return sent(await node, depth + 1);
  if (Array.isArray(node)) return (await Promise.all(node.map((n) => sent(n, depth + 1)))).join("");
  const el = node as { type?: unknown; props?: Record<string, unknown>; $$typeof?: unknown };
  if (!el.$$typeof) return (await Promise.all(Object.entries(el).map(async ([k, v]) => `${k} ${await sent(v, depth + 1)}`))).join("");
  const props = await sent({ ...el.props }, depth + 1);
  if (typeof el.type !== "function") return props;
  try {
    return props + (await sent(await (el.type as (p: unknown) => unknown)(el.props), depth + 1));
  } catch (e) {
    if (el.type.constructor.name === "AsyncFunction") throw e;
    return props; // клиентская часть: хуки вне отрисовки не работают, браузеру уходят её свойства
  }
}
const stop = (e: unknown) => {
  if (/^(REDIRECT|NOT_FOUND)/.test((e as Error).message)) return (e as Error).message;
  throw e;
};
const quiet = () => vi.spyOn(console, "error").mockImplementation(() => undefined); // «Invalid hook call» от клиентских частей
const tree = async (b: { familyId: string }, sp: Record<string, string> = {}) => sent(await TreePage({ params: Promise.resolve({ token: tokenOf(b.familyId) }), searchParams: Promise.resolve(sp) })).catch(stop);
type Page = (p: { searchParams: Promise<Record<string, string>> }) => Promise<unknown>;
const page = async (p: unknown, sp: Record<string, string> = {}) => {
  try {
    return renderToStaticMarkup((await (p as Page)({ searchParams: Promise.resolve(sp) })) as ReactElement).replaceAll("&amp;", "&").replaceAll("<!-- -->", "");
  } catch (e) {
    return stop(e);
  }
};
const has = (html: string, id: string) => html.includes(`data-testid="${id}"`);
const count = (html: string, id: string) => Number(new RegExp(`data-testid="${id}"[^>]*data-count="(\\d+)"`).exec(html)?.[1] ?? NaN);
const hidden = (html: string, name: string) => [...html.matchAll(new RegExp(`name="${name}" value="([^"]*)"`, "g"))].map((m) => m[1]!);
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

const layerOf = async (b: TestBook, rodId?: string) => rodLayer({ accountId: b.accountId, service } as never, b.familyId, { opened: "all", ...(rodId ? { rodId } : {}) });
const cards = (v: RodLayerView | null) => (v ? [v, ...v.islands].flatMap((p) => [...p.model.nodes, ...p.model.hidden, ...p.model.others]) : []);
/** Чужие люди на древе Рода: те, у кого нет записи в своей книге */
const foreign = async (b: TestBook): Promise<Set<string>> => {
  const out = new Set<string>();
  for (const { rodId } of (await rodService()!.forBook(b.familyId)) ?? []) {
    const v = await layerOf(b, rodId);
    const all = Object.assign({}, v?.cards, ...(v?.islands ?? []).map((i) => i.cards)) as RodLayerView["cards"];
    for (const n of cards(v)) if (all[n.id] && !all[n.id]!.books.some((x) => x.familyId === b.familyId)) out.add(n.id);
  }
  return out;
};
const s = () => rodService()!;
const by = (b: TestBook) => ({ accountId: b.accountId, familyId: b.familyId });
const q = (b: TestBook, rod: string, more: Record<string, string> = {}) => ({ book: b.familyId, rod, ...more });
const f = (b: TestBook, rod: string, more: Record<string, string> = {}) => form({ family: b.familyId, rod, ...more });

let a: Seeded;
let b: Seeded;
beforeEach(() => {
  quiet();
  vi.stubEnv("FLAGS_ON", "rod_v1,accounts_v1,family_tree");
  vi.stubEnv("ROD_SHOW_LIVING", "all");
  vi.stubEnv("ROD_SHOW_CHILDREN", "name");
  members = [];
  g.__authMemory = { get members() { return members; } }; // prettier-ignore
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  delete g.__rodMemory;
  auth.service = service;
  a = seed(uncleBook(), "Аист", "father");
  b = seed(coupleBook(), "Бобр", "father");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("древо: слой «Род» на странице", () => {
  it("в слое — обе семьи, переключатель и «видят»; ни одного закрытого поля чужой книги, год ребёнка не назван", async () => {
    await join(s(), a, b);
    as(a.accountId);
    const html = await tree(a, { layer: "rod", open: "all" });
    expect(html).toContain("layer-rod");
    expect(html).toContain("rod-watchers");
    expect(html).toMatch(/Цай Оксана/);
    expect(html).toMatch(/Цай Эвелина/);
    expect(html).not.toContain(b.mark);
    expect(html).not.toContain(tokenOf(b.familyId));
    expect(html).not.toContain(b.accountId);
    expect(html).not.toContain("2016"); // Эвелина — ребёнок
    // свои закрытые поля владелец видит как раньше: метка вообще умеет попадаться
    expect(html).toContain(a.mark);
  });

  it("без ?layer=rod — древо своей книги: чужих людей нет даже в свойствах, переключатель есть", async () => {
    await join(s(), a, b);
    as(a.accountId);
    const html = await tree(a);
    expect(html).toContain("layer-rod");
    expect(html).not.toMatch(/Цай|Омарова/);
    expect(html).not.toContain(b.mark);
  });

  it("читатель, рассказчик, посторонний и ссылка без входа: ни слоя, ни переключателя, ни слова о Роде", async () => {
    const rod = await join(s(), a, b);
    as(null);
    const viewers: (string | null)[] = [null, member(a.familyId, "viewer"), crypto.randomUUID(), b.accountId];
    for (const id of viewers) {
      as(id);
      for (const sp of [{}, { layer: "rod" }, { layer: "rod", rod, open: "all" }] as Record<string, string>[]) {
        const html = await tree(a, sp);
        expect(html).not.toMatch(/layer-rod|rod-|Цай|Омарова/);
        expect(html).not.toContain(rod);
        expect(html).not.toContain(b.familyId);
      }
    }
    as(null);
    const asked = { layer: "rod", rod, open: "all" };
    const html = await tree(a, asked);
    vi.stubEnv("FLAGS_ON", "accounts_v1,family_tree");
    expect(html).toBe(await tree(a, asked)); // ровно то, что без Рода вовсе
  });

  it("соавтор видит слой, но не управляет им", async () => {
    await join(s(), a, b);
    as(member(a.familyId, "editor"));
    const html = await tree(a, { layer: "rod", open: "all" });
    expect(html).toMatch(/Цай Оксана/);
    expect(html).not.toContain("/account/rod/manage");
    expect(html).not.toContain("/account/rod/anchor");
    expect(await rodCardAction(tokenOf(a.familyId), { op: "hide", person: a.book.id("son"), on: true })).toMatchObject({ ok: false });
    expect(await s().hidden(a.familyId)).toEqual([]);
    expect(await rodCardAction(tokenOf(a.familyId), { op: "deceased", person: a.book.id("mother"), on: true })).toMatchObject({ ok: true });
  });

  it("флаг выключен (и Production без ответа юриста): страница байт в байт как у книги без Рода", async () => {
    const [sp, on] = [{ layer: "rod", open: "all" }, process.env.FLAGS_ON!];
    as(a.accountId);
    vi.stubEnv("FLAGS_ON", "accounts_v1,family_tree");
    const before = await tree(a, sp);
    vi.stubEnv("FLAGS_ON", on);
    await join(s(), a, b);
    await s().setHidden(by(a), a.book.id("son"), true);
    expect(await tree(a, sp)).not.toBe(before);
    vi.stubEnv("FLAGS_ON", "accounts_v1,family_tree");
    expect(await tree(a, sp)).toBe(before);
    expect(await rodCardAction(tokenOf(a.familyId), { op: "hide", person: a.book.id("son"), on: false })).toMatchObject({ ok: false });
    for (const p of [RodPage, ManagePage, AnchorPage, ConfirmPage, AddPage]) expect(await page(p, { book: a.familyId })).toBe("NOT_FOUND");
    vi.stubEnv("FLAGS_ON", on);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(await tree(a, sp)).not.toMatch(/Цай|layer-rod/);
  });

  it("прямой запрос с чужими id: чужой Род, чужая ветвь, выдуманное — тот же слой, без лишнего", async () => {
    await join(s(), a, b);
    const c = seed(inlawBook(), "Волк", "father");
    const d = seed(rodBook(7, "me", { me: ["Ким Глафира", "f", 1950], father: ["Ким Родион", "m", 1920, 1980] }, [["father", "parent", "me"]]), "Гусь", "father");
    const other = await join(s(), c, d);
    as(a.accountId);
    for (const rod of [other, crypto.randomUUID(), "x", "' or 1=1"]) {
      const html = await tree(a, { layer: "rod", rod, open: `${c.book.id("daughter")},${d.book.id("me")}`, focus: d.book.id("me"), hint: crypto.randomUUID() });
      expect(html, rod).not.toMatch(/Леонид Цай|Алла Цай|Глафира|Родион/);
      expect(html).not.toContain(c.mark);
    }
    expect(await page(ManagePage, q(a, other))).toBe("NOT_FOUND");
    expect(await page(ManagePage, q(c, other))).toBe("NOT_FOUND");
  });
});

describe("якорь и «Кто он вашему рассказчику?»", () => {
  const mine = () => b.book.id("father");
  it("после «Да, это наши» кабинет и древо зовут выбрать своего; «это один человек» соединяет древа сразу", async () => {
    const rod = await join(s(), a, b, { anchor: false });
    as(b.accountId);
    const desk = await page(RodPage);
    expect(has(desk, "rod-anchor-ask")).toBe(true);
    expect(await tree(b, { layer: "rod" })).toContain("rod-anchor-ask");
    expect((await layerOf(b))!.islands.length).toBeGreaterThan(0);
    const html = await page(AnchorPage, q(b, rod));
    expect(html).toContain("Югай Степан");
    expect(html).not.toContain(a.mark);
    const [person, of] = [hidden(html, "person")[0]!, hidden(html, "of")[0]!];
    expect([person, of]).toEqual([a.book.id("father"), a.familyId]);
    expect(await went(sameAction(f(b, rod, { person, of, own: mine() })))).toBe("/account/rod?r=linked");
    expect((await layerOf(b))!.islands).toEqual([]);
    expect((await layerOf(a))!.islands).toEqual([]);
    expect(has(await page(RodPage), "rod-anchor-ask")).toBe(false);
  });

  it("нет в моём древе — слово родства; снять можно", async () => {
    const rod = await join(s(), a, b, { anchor: false });
    as(b.accountId);
    const at = { person: a.book.id("me"), of: a.familyId };
    expect(await went(kinAction(f(b, rod, { ...at, teller: b.storyteller, kin: "сосед" })))).toMatch(/r=kinword$/);
    expect(await went(kinAction(f(b, rod, { ...at, teller: b.storyteller, kin: "брат" })))).toBe("/account/rod?r=kin");
    const html = await page(AnchorPage, q(b, rod, at));
    expect(has(html, "rod-claim")).toBe(true);
    expect(await went(dropKinAction(f(b, rod, { ...at, claim: hidden(html, "claim")[0]! })))).toMatch(/r=cut$/);
    expect(has(await page(AnchorPage, q(b, rod, at)), "rod-claim")).toBe(false);
  });

  it("скрытый, выдуманный и человек чужого Рода — один и тот же экран «не видно», и связать их нельзя", async () => {
    const rod = await join(s(), a, b);
    await s().setHidden(by(a), a.book.id("son"), true);
    const c = seed(inlawBook(), "Волк", "father");
    as(b.accountId);
    const asked = [[a.book.id("son"), a.familyId], [crypto.randomUUID(), a.familyId], [c.book.id("me"), c.familyId]] as const;
    const pages = await Promise.all(asked.map(([person, of]) => page(AnchorPage, q(b, rod, { person, of }))));
    expect(has(pages[0]!, "rod-kin-gone")).toBe(true);
    expect(new Set(pages).size).toBe(1);
    expect(pages[0]).not.toMatch(/Тимур|скрыт/i);
    for (const [person, of] of asked) {
      expect(await went(sameAction(f(b, rod, { person, of, own: b.book.id("son") })))).toMatch(/r=unseen$/);
      expect(await went(kinAction(f(b, rod, { person, of, teller: b.storyteller, kin: "брат" })))).toMatch(/r=unseen$/);
    }
  });

  it("«Это один человек?»: вторая семья видит вопрос и отвечает; «Нет, разные» убирает вопрос", async () => {
    const rod = await join(s(), a, b);
    const ask = () => sameAction(f(a, rod, { person: b.book.id("brother"), of: b.familyId, own: a.book.id("me") }));
    for (const answer of ["no", "yes"] as const) {
      as(a.accountId);
      if (answer === "yes") {
        // после «нет» спрашиваем о другой паре: ту же второй раз не задаём
        expect(await went(sameAction(f(a, rod, { person: b.book.id("mother"), of: b.familyId, own: a.book.id("mother") })))).toBe("/account/rod?r=asked");
      } else expect(await went(ask())).toBe("/account/rod?r=asked");
      expect(has(await page(RodPage), "rod-pair")).toBe(false); // сам себя не спрашивает
      as(b.accountId);
      const desk = await page(RodPage);
      expect(has(desk, "rod-pair")).toBe(true);
      const link = hidden(desk, "link")[0]!;
      as(a.accountId);
      expect(await went(pairAction(form({ family: a.familyId, link, answer: "yes" }))), "свой вопрос сам не подтвердишь").not.toMatch(/r=linked/);
      as(b.accountId);
      expect(await went(pairAction(form({ family: b.familyId, link, answer })))).toBe(`/account/rod?r=${answer === "yes" ? "linked" : "apart"}`);
      expect(has(await page(RodPage), "rod-pair")).toBe(false);
    }
    const html = await page(AnchorPage, q(b, rod, { person: a.book.id("mother"), of: a.familyId }));
    expect(has(html, "rod-tie")).toBe(true);
    expect(await went(unlinkAction(f(b, rod, { person: a.book.id("mother"), of: a.familyId, link: hidden(html, "link")[0]! })))).toMatch(/r=cut$/);
  });
});

describe("программа сама предлагает «Это один человек?» (#1804)", () => {
  type Pair = Record<"family" | "rod" | "own" | "of" | "person", string>;
  /** Вопрос на /account/rod глазами владельца; null — не спрашивают */
  const asked = async (x: Seeded): Promise<Pair | null> => {
    as(x.accountId);
    const html = await page(RodPage);
    if (!has(html, "rod-same")) return null;
    const cut = html.slice(html.indexOf('data-testid="rod-same"'));
    return Object.fromEntries(["family", "rod", "own", "of", "person"].map((k) => [k, hidden(cut, k)[0]!])) as Pair;
  };
  const say = async (x: Seeded, p: Pair, answer: "yes" | "no") => {
    as(x.accountId);
    return went(sameAskAction(form({ ...p, answer })));
  };
  const linked = async (x: Seeded, state: string) => (await s().forBook(x.familyId))[0]!.links.filter((l) => l.state === state).length;
  const meet = async () => {
    const rod = await join(s(), a, b);
    await s().attachAnchor(by(b), rod, b.book.id("father"));
    return rod;
  };

  it("обеим семьям — один и тот же вопрос; карточки соединяются, только когда согласны обе", async () => {
    await meet();
    const [mine, theirs] = [(await asked(a))!, (await asked(b))!];
    expect(theirs).toMatchObject({ family: b.familyId, own: mine.person, of: a.familyId, person: mine.own });
    expect(new Set([mine.own, mine.person])).toEqual(new Set([a.book.id("mother"), b.book.id("mother")]));
    const veras = async () => ((await layerOf(b))!.model.nodes ?? []).filter((n) => /Вера/.test(n.name)).length;
    expect(await veras()).toBe(2);
    const was = await linked(a, "active");
    expect(await say(a, mine, "yes")).toBe("/account/rod?r=asked");
    expect(await linked(a, "active")).toBe(was); // одного «да» мало
    expect(await veras()).toBe(2);
    expect((await asked(a))?.own).not.toBe(mine.own); // о той же паре второй раз не спрашиваем
    as(b.accountId);
    const html = await page(RodPage);
    expect(has(html, "rod-pair")).toBe(true); // у второй семьи это вопрос родни
    expect(has(html, "rod-same")).toBe(false); // и пока он один
    expect(await went(pairAction(form({ family: b.familyId, link: hidden(html, "link")[0]!, answer: "yes" })))).toBe("/account/rod?r=linked");
    expect(await linked(a, "active")).toBe(was + 1);
    expect(await veras()).toBe(1);
  });

  it("обе ответили «да» со своих открытых экранов — соединились, а не ошибка", async () => {
    await meet();
    const [mine, theirs] = [(await asked(a))!, (await asked(b))!];
    const was = await linked(a, "active");
    await say(a, mine, "yes");
    expect(await say(b, theirs, "yes")).toBe("/account/rod?r=linked");
    expect(await linked(a, "active")).toBe(was + 1);
    expect(await linked(a, "pending")).toBe(0);
  });

  it("«Нет, разные» — больше не спрашиваем ни одну из семей; своё «да» после чужого «нет» ничего не соединит; руками можно", async () => {
    await meet();
    const [mine, theirs] = [(await asked(a))!, (await asked(b))!];
    const was = await linked(a, "active");
    expect(await say(a, mine, "no")).toBe("/account/rod?r=apart");
    for (const x of [a, b]) expect([mine.own, mine.person]).not.toContain((await asked(x))?.own);
    expect(await say(b, theirs, "yes")).toBe("/account/rod?r=unseen");
    expect(await linked(a, "active")).toBe(was);
    expect(await linked(a, "pending")).toBe(0);
    as(b.accountId);
    expect(await went(sameAction(form({ ...theirs })))).toBe("/account/rod?r=asked");
  });

  it("отвечают по одному, пока похожие не кончатся: соединились ровно одни и те же люди", async () => {
    await meet();
    const same = [["father", "father"], ["mother", "mother"], ["me", "brother"]].map(([x, y]) => [a.book.id(x!), b.book.id(y!)].sort().join());
    for (let i = 0; i < 6; i++) {
      const p = await asked(a);
      if (!p) break;
      await say(a, p, "yes");
      const them = (await s().forBook(b.familyId))[0]!.links.find((l) => l.state === "pending")!;
      await s().confirmLink(by(b), them.id);
    }
    expect(await asked(a)).toBeNull();
    expect(await asked(b)).toBeNull();
    expect((await s().forBook(a.familyId))[0]!.links.map((l) => [l.person_a, l.person_b].sort().join()).sort()).toEqual(same.sort());
  });

  it("скрытый у любой из сторон — вопроса о нём нет ни у кого, а прямой запрос отвечает как про выдуманного", async () => {
    await meet();
    const [mine, theirs] = [(await asked(a))!, (await asked(b))!];
    for (const [who, person] of [[a, mine.own], [b, mine.person]] as const) {
      await s().setHidden(by(who), person, true);
      for (const x of [a, b]) {
        const p = await asked(x);
        expect([mine.own, mine.person]).not.toContain(p?.own);
        expect([mine.own, mine.person]).not.toContain(p?.person);
      }
      for (const answer of ["yes", "no"] as const) {
        const kept = JSON.stringify((await s().forBook(a.familyId))[0]!.links);
        const said = [await say(a, mine, answer), await say(a, { ...mine, person: crypto.randomUUID() }, answer), await say(b, theirs, answer), await say(b, { ...theirs, person: crypto.randomUUID() }, answer)];
        expect(new Set(said)).toEqual(new Set(["/account/rod?r=unseen"]));
        expect(JSON.stringify((await s().forBook(a.familyId))[0]!.links)).toBe(kept);
      }
      await s().setHidden(by(who), person, false);
      expect(await asked(a)).toEqual(mine); // показали обратно — спрашиваем снова
    }
  });

  it("скрыли того, через кого похожи: вопрос о его детях не выдаёт, что он есть", async () => {
    // дети похожи только именем и общим родителем: без родителя баллов не хватает, и вопроса нет
    const kids = (n: number, last: string) => rodBook(n, "me", { me: [`Рассказчик ${last}`, "f", 1950], root: ["Ким Алексей", "m", 1900, 1970], kid: ["Ким Вера", null, null] }, [["root", "parent", "me"], ["root", "parent", "kid"]]);
    const [c, d] = [seed(kids(41, "Первая"), "Выдра", "root"), seed(kids(42, "Вторая"), "Гусь", "root")];
    const rod = await join(s(), c, d);
    await s().attachAnchor(by(d), rod, d.book.id("root"));
    expect((await asked(c))?.own).toBe(c.book.id("kid"));
    await s().setHidden(by(d), d.book.id("root"), true);
    expect(await asked(c)).toBeNull();
    expect(await asked(d)).toBeNull();
  });

  it("прямой запрос мимо вопроса: непохожая пара, человек чужого Рода и чужая книга не соединяются", async () => {
    const rod = await meet();
    const c = seed(inlawBook(), "Волк", "father");
    const kept = JSON.stringify((await s().forBook(a.familyId))[0]!.links);
    for (const answer of ["yes", "no"] as const) {
      expect(await say(a, { family: a.familyId, rod, own: a.book.id("son"), of: b.familyId, person: b.book.id("husband") }, answer)).toBe("/account/rod?r=unseen");
      expect(await say(a, { family: a.familyId, rod, own: a.book.id("me"), of: c.familyId, person: c.book.id("me") }, answer)).toBe("/account/rod?r=unseen");
      expect(await say(c, { family: a.familyId, rod, own: a.book.id("mother"), of: b.familyId, person: b.book.id("mother") }, answer)).toBe("/account/rod?r=owner");
    }
    expect(JSON.stringify((await s().forBook(a.familyId))[0]!.links)).toBe(kept);
  });

  it("на древе Рода владельца зовут ответить; соавтору — ни слова, имён в приглашении нет", async () => {
    await meet();
    as(a.accountId);
    expect(await tree(a, { layer: "rod" })).toContain("rod-same-ask");
    expect(await tree(a)).not.toContain("rod-same-ask");
    as(member(a.familyId, "editor"));
    expect(await tree(a, { layer: "rod" })).not.toContain("rod-same-ask");
  });

  it("свои две книги в одном Роде: о них спрашивает «Как связаны», здесь — только о чужих", async () => {
    const rod = await meet();
    const own = seed(rodBook(43, "me", { me: ["Цай Роман", "m", 1961], father: ["Югай Степан", "m", 1930, 2001], mother: ["Югай Вера", "f", 1933, 2010] }, [["father", "spouse", "mother"], ["father", "parent", "me"], ["mother", "parent", "me"]]), "Лось", "father", b);
    await s().acceptWarning(by(own));
    await s().addBook(by(b), rod, own.familyId, { person: own.book.id("father"), to: { family: b.familyId, person: b.book.id("father") } }, {});
    for (const x of [b, own]) {
      as(x.accountId);
      for (const of of hidden(await page(RodPage), "of")) expect(of).toBe(a.familyId);
    }
    const p = (await asked(a))!;
    expect([b.familyId, own.familyId]).toContain(p.of);
  });
});

describe("подсказки", () => {
  const send = async (text = "Он родился в Уральске") => rodCardAction(tokenOf(a.familyId), { op: "hint", to: { familyId: b.familyId, personId: b.book.id("me") }, text, rod: (await s().forBook(a.familyId))[0]!.rodId });
  it("«Что уточнить?» приходит владельцу той книги: в кабинете и на древе; «Принять» ведёт на карточку с текстом", async () => {
    await join(s(), a, b);
    as(a.accountId);
    expect(await send()).toMatchObject({ ok: true });
    as(b.accountId);
    const desk = await page(RodPage);
    expect(desk).toContain("Он родился в Уральске");
    expect(desk).toMatch(new RegExp(`tree\\?focus=${b.book.id("me")}&hint=[0-9a-f-]{36}`));
    const hint = /&hint=([0-9a-f-]{36})/.exec(desk)![1]!;
    const own = await tree(b, { focus: b.book.id("me"), hint });
    expect(own).toContain("Он родился в Уральске");
    expect(own).toContain(`openHint ${hint}`);
    expect(await rodCardAction(tokenOf(b.familyId), { op: "hint.answer", id: hint, ok: true })).toMatchObject({ ok: true });
    expect(has(await page(RodPage), "rod-hint")).toBe(false);
  });

  it("соавтор и читатель чужих подсказок не видят; чужой владелец не ответит", async () => {
    await join(s(), a, b);
    as(a.accountId);
    await send();
    as(b.accountId);
    const desk = await page(RodPage);
    expect(desk).toContain("семья: "); // от кого подсказка — словами, а не «другая семья»
    expect(desk).not.toContain("другая семья");
    const hint = /&hint=([0-9a-f-]{36})/.exec(desk)![1]!;
    for (const id of [member(b.familyId, "editor"), member(b.familyId, "viewer"), a.accountId, null]) {
      as(id);
      expect(await tree(b, { hint })).not.toContain("Уральске");
      expect(await rodCardAction(tokenOf(b.familyId), { op: "hint.answer", id: hint, ok: true })).toMatchObject({ ok: false });
      expect(await went(rejectHintAction(form({ family: b.familyId, hint })))).not.toMatch(/r=hint_no/);
    }
    as(b.accountId);
    expect(has(await page(RodPage), "rod-hint")).toBe(true);
    expect(await went(rejectHintAction(form({ family: b.familyId, hint })))).toBe("/account/rod?r=hint_no");
    expect(await went(rejectHintAction(form({ family: b.familyId, hint })))).toBe("/account/rod?r=hint_gone");
  });

  it("«Не получать от этой семьи» — следующая не дойдёт; включить обратно", async () => {
    await join(s(), a, b);
    as(a.accountId);
    await send();
    as(b.accountId);
    const from = hidden(await page(RodPage), "from")[0]!;
    expect(await went(blockHintsAction(form({ family: b.familyId, from, on: "1" })))).toBe("/account/rod?r=blocked");
    as(a.accountId);
    expect(await send("Ещё одна")).toMatchObject({ ok: false });
    as(b.accountId);
    const desk = await page(RodPage);
    expect(has(desk, "rod-blocked")).toBe(true);
    expect(await went(blockHintsAction(form({ family: b.familyId, from, on: "0" })))).toBe("/account/rod?r=unblocked");
    as(a.accountId);
    expect(await send("Теперь дойдёт")).toMatchObject({ ok: true });
  });

  it("подсказка о скрытом и о выдуманном — один ответ", async () => {
    const rod = await join(s(), a, b);
    await s().setHidden(by(b), b.book.id("son"), true);
    as(a.accountId);
    const answers = await Promise.all([b.book.id("son"), crypto.randomUUID()].map((personId) => rodCardAction(tokenOf(a.familyId), { op: "hint", to: { familyId: b.familyId, personId }, text: "да", rod })));
    expect(answers[0]).toEqual(answers[1]);
    expect(answers[0]!.ok).toBe(false);
  });
});

describe("скрыть, «умер», дети, показ", () => {
  it("«Скрыть от Рода»: у родни человека нет ни именем, ни числом; у себя он на месте и в списке скрытых; вернуть", async () => {
    const rod = await join(s(), a, b);
    as(b.accountId);
    expect(await rodCardAction(tokenOf(b.familyId), { op: "hide", person: b.book.id("son"), on: true })).toMatchObject({ ok: true });
    expect(await tree(b)).toMatch(/Цай Денис/);
    as(a.accountId);
    const theirs = await tree(a, { layer: "rod", open: "all" });
    expect(theirs).toMatch(/Цай Мадина|Цай Эвелина/);
    expect(theirs).not.toMatch(/Денис|скрыт/i);
    expect(theirs).not.toContain(b.book.id("son"));
    as(b.accountId);
    const list = await page(ManagePage, q(b, rod));
    expect(list).toMatch(/data-testid="rod-hidden"[^]*Цай Денис/);
    expect(await went(unhideAction(f(b, rod, { person: b.book.id("son") })))).toMatch(/r=unhid$/);
    as(a.accountId);
    expect(await tree(a, { layer: "rod", open: "all" })).toMatch(/Денис/);
  });

  it("чужого человека не скрыть и не отметить: ответ как про выдуманного", async () => {
    await join(s(), a, b);
    as(a.accountId);
    for (const op of ["hide", "deceased"] as const) {
      const [x, y] = await Promise.all([b.book.id("me"), crypto.randomUUID()].map((person) => rodCardAction(tokenOf(a.familyId), { op, person, on: true })));
      expect(x).toEqual(y);
      expect(x!.ok).toBe(false);
    }
    expect(await s().hidden(b.familyId)).toEqual([]);
  });

  it("«Не показывать детей Роду» и «только линия предка» меняют древо родни, обратно — тоже", async () => {
    const rod = await join(s(), a, b);
    const theirs = async () => (as(a.accountId), await tree(a, { layer: "rod", open: "all" }));
    expect(await theirs()).toMatch(/Эвелина/);
    as(b.accountId);
    expect(await went(kidsAction(f(b, rod, { hide: "1" })))).toMatch(/r=saved$/);
    expect(await theirs()).not.toMatch(/Эвелина/);
    as(b.accountId);
    await went(kidsAction(f(b, rod, { hide: "0" })));
    expect(await theirs()).toMatch(/Эвелина/);
    expect(await theirs()).toMatch(/Борис/);
    as(b.accountId, false);
    expect(await went(modeAction(f(b, rod, { mode: "anchor_line" })))).toMatch(/reauth=1#reauth$/);
    as(b.accountId);
    expect(await went(modeAction(f(b, rod, { mode: "anchor_line" })))).toMatch(/r=saved$/);
    expect(await theirs()).not.toMatch(/Борис/);
    expect(await theirs()).toMatch(/Цай Оксана/);
  });

  it("управлять может только владелец этой книги: соавтор, читатель, вторая семья и гость — нет", async () => {
    const rod = await join(s(), a, b);
    for (const id of [member(b.familyId, "editor"), member(b.familyId, "viewer"), a.accountId, null]) {
      as(id);
      const html = await page(ManagePage, q(b, rod));
      expect(html).toMatch(id ? /^NOT_FOUND$/ : /^REDIRECT:\/login/);
      for (const act of [modeAction, kidsAction, leaveAction, excludeAction, unhideAction, sameAction, sameAskAction, kinAction, unlinkAction, dropKinAction, pairAction, blockHintsAction, taskAction, addBookAction])
        expect(await went(act(f(b, rod, { mode: "anchor_line", hide: "1", guest: a.familyId, person: b.book.id("son"), of: a.familyId, add: a.familyId, ok: "1" })))).toMatch(id ? /r=owner$/ : /^\/login/);
    }
    const [me] = await s().forBook(b.familyId);
    expect(me!.me).toMatchObject({ mode: "all", hide_children: false });
    expect(me!.members).toHaveLength(2);
  });
});

describe("«Этот человек просит убрать его»", () => {
  it("просит владелец; человек сразу скрыт; владельцу — задача; вернуть его, пока просьба открыта, нельзя", async () => {
    const rod = await join(s(), a, b);
    as(a.accountId);
    const to = [{ familyId: b.familyId, personId: b.book.id("son") }];
    const said = await rodCardAction(tokenOf(a.familyId), { op: "remove", to });
    expect(said.ok).toBe(true);
    expect(await rodCardAction(tokenOf(a.familyId), { op: "remove", to: [{ familyId: b.familyId, personId: crypto.randomUUID() }] })).toEqual(said);
    as(a.accountId);
    expect(await tree(a, { layer: "rod", open: "all" })).not.toMatch(/Денис/);
    as(b.accountId);
    const desk = await page(RodPage);
    expect(desk).toMatch(/data-testid="rod-task"[^]*Цай Денис/);
    expect(desk).not.toMatch(/Югай Марат|Кто Нибудь|Аист/); // кто просил — не говорим
    expect(await went(unhideAction(f(b, rod, { person: b.book.id("son") })))).toMatch(/r=away$/);
    const request = hidden(desk, "request")[0]!;
    expect(await went(taskAction(form({ family: b.familyId, request, answer: "hide" })))).toBe("/account/rod?r=task");
    // человек скрыт, владельцу делать больше нечего: просьбу закрываем мы
    const after = await page(RodPage);
    expect(after).toMatch(/data-testid="rod-task"[^>]*data-step="ours"/);
    expect(has(after, "rod-task-hide")).toBe(false);
  });

  it("«Связаться с нами» — задача остаётся, дальше занимаемся мы; соавтор, читатель и посторонний просить не могут", async () => {
    await join(s(), a, b);
    const to = [{ familyId: b.familyId, personId: b.book.id("son") }];
    for (const id of [null, member(a.familyId, "editor"), member(a.familyId, "viewer"), b.accountId]) {
      as(id);
      expect(await rodCardAction(tokenOf(a.familyId), { op: "remove", to })).toMatchObject({ ok: false });
    }
    expect(await s().hidden(b.familyId)).toEqual([]);
    as(a.accountId);
    await rodCardAction(tokenOf(a.familyId), { op: "remove", to });
    as(b.accountId);
    const request = hidden(await page(RodPage), "request")[0]!;
    expect(await went(taskAction(form({ family: b.familyId, request, answer: "contact" })))).toBe("/account/rod?r=task_ours");
    const desk = await page(RodPage);
    expect(desk).toMatch(/data-testid="rod-task"[^>]*data-step="ours"/);
    expect(has(desk, "rod-task-hide")).toBe(false);
  });
});

describe("выход и исключение: обещанное число — ровно те, кто исчез", () => {
  const gone = async (was: Set<string>, x: TestBook) => {
    const is = await foreign(x);
    return [...was].filter((id) => !is.has(id)).length;
  };
  it("выход", async () => {
    const rod = await join(s(), a, b);
    await s().setHidden(by(b), b.book.id("hbrother"), true);
    const [atB, atA] = [await foreign(b), await foreign(a)];
    as(b.accountId);
    const html = await page(ManagePage, q(b, rod, { do: "leave" }));
    expect(has(html, "rod-leave-yes")).toBe(true);
    const said = [count(html, "rod-loss-mine"), count(html, "rod-loss-theirs")];
    expect(await went(leaveAction(f(b, rod)))).toBe("/account/rod?r=left");
    expect(said).toEqual([await gone(atB, b), await gone(atA, a)]);
    expect(said.every((n) => n > 0)).toBe(true);
    // обе стороны вернулись к древу своей книги
    for (const [x, alien] of [[a, /Цай|Омарова/], [b, /Тимур|Динара|Арсен/]] as const) {
      as(x.accountId);
      expect(await tree(x, { layer: "rod", open: "all" })).not.toMatch(alien);
      expect(await foreign(x)).toEqual(new Set());
    }
  });

  it("исключение: число — у обеих сторон; исключает только тот, кто звал", async () => {
    const rod = await join(s(), a, b);
    const [atB, atA] = [await foreign(b), await foreign(a)];
    as(b.accountId);
    expect(has(await page(ManagePage, q(b, rod)), "rod-exclude-go")).toBe(false);
    expect(await page(ManagePage, q(b, rod, { do: "exclude", guest: a.familyId }))).toBe("NOT_FOUND");
    expect(await went(excludeAction(f(b, rod, { guest: a.familyId })))).toMatch(/r=sponsor$/);
    as(a.accountId);
    const html = await page(ManagePage, q(a, rod, { do: "exclude", guest: b.familyId }));
    const said = [count(html, "rod-loss-mine"), count(html, "rod-loss-theirs")];
    expect(await went(excludeAction(f(a, rod, { guest: b.familyId })))).toMatch(/r=excluded$/);
    // семья была последней — Рода больше нет: ответ покажет «Род», а не «страница не найдена»
    expect(await page(ManagePage, q(a, rod, { r: "excluded" }))).toMatch(/\/account\/rod\?r=excluded/);
    expect(await page(ManagePage, q(a, rod))).toBe("NOT_FOUND");
    expect(said).toEqual([await gone(atA, a), await gone(atB, b)]);
    as(b.accountId);
    expect(await tree(b, { layer: "rod", open: "all" })).not.toMatch(/Тимур|Динара|Арсен/);
  });

  it("средняя семья выходит — предупреждаем, что остальные перестанут видеть друг друга", async () => {
    const rod = await join(s(), a, b);
    const c = seed(inlawBook(), "Волк", "father");
    await join(s(), { ...b, people: [b.book.id("hfather")] }, c, { rod });
    const was = { a: await foreign(a), b: await foreign(b), c: await foreign(c) };
    as(b.accountId);
    const html = await page(ManagePage, q(b, rod, { do: "leave" }));
    expect(has(html, "rod-loss-split")).toBe(true);
    await went(leaveAction(f(b, rod)));
    expect(count(html, "rod-loss-mine")).toBe(await gone(was.b, b));
    expect([...(await foreign(a)), ...(await foreign(c))]).toEqual([]);
  });

  it("без свежего кода выйти нельзя: экран просит код, действие — тоже", async () => {
    const rod = await join(s(), a, b);
    as(b.accountId, false);
    const html = await page(ManagePage, q(b, rod, { do: "leave" }));
    expect([has(html, "rod-leave-yes"), has(html, "rod-reauth")]).toEqual([false, true]);
    expect(await went(leaveAction(f(b, rod)))).toMatch(/do=leave&reauth=1#reauth$/);
    expect(await s().forBook(b.familyId)).toHaveLength(1);
  });
});

describe("второй Род (§8.7)", () => {
  /** b стоит в Роде с a; c зовёт b к себе */
  async function called() {
    const rod = await join(s(), a, b);
    const c = seed(inlawBook(), "Волк", "father");
    await s().acceptWarning(by(c));
    const { token } = await s().invite(by(c), { anchor: c.people[0]! });
    return { rod, c, token };
  }
  it("общий предок не выбран, есть слово родства: число «скроется» — то же, что скрылось на самом деле", async () => {
    const rod = await join(s(), a, b, { anchor: false });
    await s().setKin(by(b), rod, b.storyteller, { family: a.familyId, person: a.book.id("me") }, "сестра");
    const c = seed(inlawBook(), "Волк", "father");
    await s().acceptWarning(by(c));
    const { token } = await s().invite(by(c), { anchor: c.people[0]! });
    as(b.accountId);
    const step = renderToStaticMarkup((await LinkPage({ params: Promise.resolve({ token }), searchParams: Promise.resolve({ family: b.familyId, step: "second" }) })) as ReactElement).replaceAll("<!-- -->", "");
    const was = await foreign(a);
    await s().request(by(b), token, { secondOk: true });
    await s().confirm(by(c), b.familyId);
    const is = await foreign(a);
    const n = [...was].filter((id) => !is.has(id)).length;
    expect(n).toBeGreaterThan(0);
    expect(is.size).toBeGreaterThan(0);
    expect(count(step, "rod-second-line")).toBe(n);
  });

  it("приглашённый видит, что нынешний Род сузится, с числом; число сбывается; родня двух Родов друг друга не видит", async () => {
    const { rod, c, token } = await called();
    const real = (await rodStore()!.world({ rods: [rod] })).members.length;
    expect(real).toBe(2);
    as(b.accountId);
    const link = (await s().invites(by(c)))[0]!.token;
    expect(link).toBe(token);
    expect(await went(requestAction(form({ token, family: b.familyId, ok: "1" })))).toBe(`/rod/${token}?family=${b.familyId}&step=second`);
    const step = renderToStaticMarkup((await LinkPage({ params: Promise.resolve({ token }), searchParams: Promise.resolve({ family: b.familyId, step: "second" }) })) as ReactElement).replaceAll("<!-- -->", "");
    expect(has(step, "rod-second-step")).toBe(true);
    expect(step).not.toMatch(/Леонид Цай|Алла Цай|Волк/);
    const n = count(step, "rod-second-line");
    const was = await foreign(a);
    expect(await went(requestAction(form({ token, family: b.familyId, ok: "1", second: "1" })))).toBe("/account/rod?r=sent");
    as(c.accountId);
    expect(await went(confirmAction(form({ family: c.familyId, guest: b.familyId })))).toBe("/account/rod?r=confirmed");
    const is = await foreign(a);
    expect([...was].filter((id) => !is.has(id))).toHaveLength(n);
    expect(n).toBeGreaterThan(0);
    // пока b не сказала, через кого она родня c, второй Род не видит никого из её людей: ни мужниной, ни маминой родни
    expect(await foreign(c)).toEqual(new Set());
    const second = (await s().forBook(c.familyId))[0]!.rodId;
    await s().attachAnchor(by(b), second, b.book.id("hfather"));
    expect((await foreign(c)).size).toBeGreaterThan(0);
    // a не видит людей книги c и мужнину родню; c не видит людей книги a и мамину родню
    const [ta, tc] = [(as(a.accountId), await tree(a, { layer: "rod", open: "all" })), (as(c.accountId), await tree(c, { layer: "rod", open: "all" }))];
    expect(ta).toMatch(/Цай Оксана/);
    expect(ta).not.toMatch(/Борис|Галина|Леонид|Алла/);
    expect(tc).toMatch(/Цай Роман/);
    expect(tc).not.toMatch(/Югай|Степан|Марат|Тимур/);
    for (const x of [a.mark, b.mark]) expect(tc).not.toContain(x);
    // b выбирает Род и видит оба по отдельности; настройку «всё древо» вернуть нельзя
    as(b.accountId);
    const rods = await s().forBook(b.familyId);
    expect(rods).toHaveLength(2);
    expect(await tree(b, { layer: "rod" })).toContain("rod-choice");
    const manage = await page(ManagePage, q(b, rod));
    expect(has(manage, "rod-mode-locked")).toBe(true);
    expect(await went(modeAction(f(b, rod, { mode: "all" })))).toMatch(/r=two$/);
  });

  it("зовёт книга из двух Родов — шаг «в какой Род войдёт», выдуманный Род не проходит", async () => {
    const { rod, c, token } = await called();
    as(b.accountId);
    await went(requestAction(form({ token, family: b.familyId, ok: "1", second: "1" })));
    as(c.accountId);
    await went(confirmAction(form({ family: c.familyId, guest: b.familyId })));
    const d = seed(rodBook(7, "me", { me: ["Ким Глафира", "f", 1950], father: ["Ким Родион", "m", 1920, 1980] }, [["father", "parent", "me"]]), "Гусь", "father");
    as(b.accountId);
    const invite = await page(InvitePage, { book: b.familyId, person: b.people[0]!, step: "2" });
    expect(has(invite, "rod-where")).toBe(true);
    const to = await went(createInviteAction(form({ family: b.familyId, person: b.people[0]!, ok: "1", rod })));
    const made = new URL(to, "http://x").searchParams.get("made");
    const t2 = (await s().invites(by(b))).find((v) => v.id === made)!.token;
    as(d.accountId);
    expect(await went(requestAction(form({ token: t2, family: d.familyId, ok: "1" })))).toBe("/account/rod?r=sent");
    as(b.accountId);
    expect(await went(confirmAction(form({ family: b.familyId, guest: d.familyId })))).toBe("/account/rod?r=confirmed"); // Род назван ещё в приглашении
    expect((await s().forBook(d.familyId)).map((r) => r.rodId)).toEqual([rod]);
    as(c.accountId);
    expect(await tree(c, { layer: "rod", open: "all" })).not.toMatch(/Глафира|Родион/);
  });

  it("приглашение без Рода, книга за это время вошла во второй — экран выбора, потом «да»", async () => {
    await s().acceptWarning(by(b));
    const d = seed(rodBook(7, "me", { me: ["Ким Глафира", "f", 1950], father: ["Ким Родион", "m", 1920, 1980] }, [["father", "parent", "me"]]), "Гусь", "father");
    const { token } = await s().invite(by(b), { anchor: b.people[0]! });
    as(d.accountId);
    expect(await went(requestAction(form({ token, family: d.familyId, ok: "1" })))).toBe("/account/rod?r=sent");
    const { token: t2 } = await called();
    as(b.accountId);
    await went(requestAction(form({ token: t2, family: b.familyId, ok: "1", second: "1" })));
    const c = members.find((m) => m.family_id === inlawBook().familyId)!;
    as(c.account_id);
    await went(confirmAction(form({ family: c.family_id, guest: b.familyId })));
    as(b.accountId);
    const at = `/account/rod/confirm?book=${b.familyId}&guest=${d.familyId}`;
    expect(await went(confirmAction(form({ family: b.familyId, guest: d.familyId })))).toBe(at);
    const step = await page(ConfirmPage, { book: b.familyId, guest: d.familyId });
    expect(has(step, "rod-where")).toBe(true);
    expect(step).not.toMatch(/Глафира|Родион/);
    expect(await went(confirmAction(form({ family: b.familyId, guest: d.familyId, step: "1", rod: crypto.randomUUID() })))).toMatch(/confirm\?.*r=/);
    const rod = hidden(step.replaceAll(/ (required=""|class="[^"]*"|type="radio")/g, ""), "rod")[0]!;
    expect(await went(confirmAction(form({ family: b.familyId, guest: d.familyId, step: "1", rod })))).toBe("/account/rod?r=confirmed");
    expect((await s().forBook(d.familyId)).map((r) => r.rodId)).toEqual([rod]);
  });
});

describe("исключённая семья (#1766)", () => {
  /** a исключила b из Рода, где осталась c; b просится к c */
  async function asked() {
    const rod = await join(s(), a, b);
    const c = seed(inlawBook(), "Волк", "father");
    await join(s(), a, c);
    await s().exclude(by(a), rod, b.familyId);
    const { token } = await s().invite(by(c), { anchor: c.people[0]! });
    await s().request(by(b), token);
    as(c.accountId);
    return { rod, c, at: `/account/rod/confirm?book=${c.familyId}&guest=${b.familyId}` };
  }

  it("«Да, это наши» ведёт на экран «раньше исключили»: там только отдельный Род и что скроется в нынешнем", async () => {
    const { rod, c, at } = await asked();
    expect(await went(confirmAction(form({ family: c.familyId, guest: b.familyId })))).toBe(at);
    const step = await page(ConfirmPage, { book: c.familyId, guest: b.familyId });
    expect([has(step, "rod-barred"), has(step, "rod-second"), has(step, "rod-where")]).toEqual([true, true, false]);
    expect(step).toContain("Создать отдельный Род");
    expect(step).not.toContain(a.mark);
    const [was, n] = [await foreign(a), count(step, "rod-second-line")];
    expect(await went(confirmAction(form({ family: c.familyId, guest: b.familyId, step: "1", separate: hidden(step, "separate")[0]!, second: hidden(step, "second")[0]! })))).toBe("/account/rod?r=confirmed");
    const now = (await s().forBook(b.familyId))[0]!;
    expect(now.rodId).not.toBe(rod);
    expect(now.members.map((m) => m.family_id).sort()).toEqual([b.familyId, c.familyId].sort());
    // у исключившей скрылось ровно обещанное, и людей исключённой она не видит
    const is = await foreign(a);
    expect([...was].filter((id) => !is.has(id))).toHaveLength(n);
    as(a.accountId);
    expect(await tree(a, { layer: "rod", open: "all" })).not.toMatch(/Цай Оксана|Омарова/);
  });

  it("прямой запрос мимо экрана — с названным Родом и согласием на второй — семью не возвращает", async () => {
    const { rod, c, at } = await asked();
    for (const more of [{ second: "1" }, { rod }, { rod, second: "1" }, { rod, second: "1", separate: "0" }] as Record<string, string>[]) {
      expect(await went(confirmAction(form({ family: c.familyId, guest: b.familyId, ...more })))).toBe(at);
    }
    expect(await s().forBook(b.familyId)).toEqual([]);
  });

  it("исключает — видит, что вернуть сможет только сама", async () => {
    const rod = await join(s(), a, b);
    as(a.accountId);
    expect(await page(ManagePage, q(a, rod, { do: "exclude", guest: b.familyId }))).toContain("Вернуть её в этот Род сможете только вы");
  });
});

describe("своя вторая книга", () => {
  it("«Добавить книгу в Род»: экран, «Понимаю», общий человек соединяет древа; чужую книгу не добавить", async () => {
    const rod = await join(s(), a, b);
    const c = seed(inlawBook(), "Волк", "father", b);
    as(b.accountId);
    expect(has(await page(ManagePage, q(b, rod)), "rod-add-go")).toBe(true);
    expect(has(await page(AddPage, q(b, rod, { add: c.familyId })), "rod-add-do")).toBe(true);
    expect(await page(AddPage, q(b, rod, { add: a.familyId }))).toBe("NOT_FOUND");
    expect(await went(addBookAction(f(b, rod, { add: c.familyId })))).toMatch(/r=ok$/);
    expect(await went(addBookAction(f(b, rod, { add: c.familyId, ok: "1", own: c.people[0]! })))).toMatch(/r=person$/);
    expect(await went(addBookAction(f(b, rod, { add: c.familyId, ok: "1", own: c.people[0]!, same: b.book.id("hfather") })))).toBe("/account/rod?r=added");
    expect((await layerOf(a))!.islands).toEqual([]);
    as(a.accountId);
    expect(await tree(a, { layer: "rod", open: "all" })).not.toContain(c.mark);
  });
});

describe("большой Род (#1779)", () => {
  it("36 книг по 60 человек: страница собирается, чужое — в пределах, поля закрыты", async () => {
    const people = (n: number) => {
      const who: Record<string, RodPerson> = { root: [`Общий Предок`, "m", 1900, 1970], me: [`Рассказчик ${n}`, "f", 1950] };
      const edges: RodEdge[] = [["root", "parent", "me"]];
      for (let i = 0; i < 58; i++) {
        who[`p${i}`] = [`Человек ${n} ${i}`, i % 2 ? "m" : "f", 1930 + i];
        edges.push([i < 6 ? "root" : `p${Math.floor(i / 6) - 1}`, "parent", `p${i}`]);
      }
      return [who, edges] as const;
    };
    const make = (n: number, owner?: TestBook) => seed(rodBook(100 + n, "me", ...people(n)), `К${n}`, "root", owner);
    const host = make(0);
    let rod = "";
    const owners: Seeded[] = [host];
    for (let n = 1; n < 36; n++) {
      const owner = n < 12 ? undefined : owners[n % 12];
      const x = make(n, owner);
      if (!owner) {
        owners.push(x);
        rod = await join(s(), host, x, rod ? { rod } : {});
      } else {
        await s().acceptWarning(by(x));
        await s().addBook(by(owner), rod, x.familyId, { person: x.people[0]!, to: { family: owner.familyId, person: owner.people[0]! } }, {});
      }
    }
    as(host.accountId);
    const html = await tree(host, { layer: "rod" });
    expect(html).toContain("rod-watchers");
    for (const x of owners.slice(1)) expect(html).not.toContain(x.mark);
    const manage = await page(ManagePage, q(host, rod, { do: "leave" }));
    expect(count(manage, "rod-loss-mine")).toBe(35 * 59); // общий предок свой
    expect((await foreign(host)).size).toBeLessThanOrEqual(600); // за раз собирается не больше предела, дальше ветви свёрнуты числом
  }, 60_000);
});

// Р-контроль-2: независимая проверка волны 4 (docs/status/Р-контроль-2.md)
describe("контроль: Род включили, а потом выключили", () => {
  // замок ROD_LEGAL_OK выключает тот же флаг: каждый вход под ним — lib/rod/legal-doors.test.ts
  it("живой Род закрыт весь: страницы, слой, кнопки карточки и кабинета; ни одна запись не меняется; включили обратно — открыт", async () => {
    const rod = await join(s(), a, b);
    const to = { familyId: b.familyId, personId: b.book.id("son") };
    const ops: RodCardOp[] = [
      { op: "hide", person: a.book.id("son"), on: true },
      { op: "deceased", person: a.book.id("mother"), on: true },
      { op: "hint", to, text: "уточните", rod },
      { op: "hint.answer", id: crypto.randomUUID(), ok: true },
      { op: "remove", to: [to] },
    ];
    const kept = () => JSON.stringify(g.__rodMemory, (_, v: unknown) => (v instanceof Map ? [...v] : v));
    as(a.accountId);
    expect(await tree(a, { layer: "rod" })).toContain("rod-watchers");
    const was = kept();
    expect(was).toContain(rod);
    vi.stubEnv("FLAGS_ON", "accounts_v1,family_tree");
    for (const p of [RodPage, ManagePage, AnchorPage, InvitePage, AddPage]) expect(await page(p, q(a, rod))).toBe("NOT_FOUND");
    const html = await tree(a, { layer: "rod", rod, open: "all" });
    expect(html).not.toMatch(/rod-watchers|layer-rod|Оксана|Денис/);
    for (const op of ops) expect(await rodCardAction(tokenOf(a.familyId), op), op.op).toMatchObject({ ok: false });
    for (const act of [leaveAction, modeAction, kidsAction, unhideAction]) expect(await went(act(f(a, rod, { ok: "1", mode: "all", hide: "1", person: a.book.id("son") })))).toBe("/account");
    expect(await went(excludeAction(f(a, rod, { guest: b.familyId, ok: "1" })))).toBe("/account");
    expect(kept()).toBe(was);
    vi.stubEnv("FLAGS_ON", "rod_v1,accounts_v1,family_tree");
    expect(await rodCardAction(tokenOf(a.familyId), ops[4]!)).toMatchObject({ ok: true });
    expect(kept()).not.toBe(was);
  });
});

describe("контроль: случайные Роды", () => {
  const KEYS = ["me", "father", "mother", "ff", "mf", "bro", "sp", "spf", "son", "kid"];
  /** Книга, где у рассказчицы своя сторона отца, своя — матери и своя — мужа. Имена книг не пересекаются. */
  const family = (n: number, owner?: TestBook) => {
    const who: Record<string, RodPerson> = Object.fromEntries(KEYS.map((k, i) => [k, [`Имя${n}х${k}`, i % 2 ? "m" : "f", k === "kid" ? 2017 : 1900 + i * 9]]));
    const of = (p: string, ...kids: string[]) => kids.map((k): RodEdge => [p, "parent", k]);
    const x = seed(rodBook(300 + n, "me", who, [...of("ff", "father"), ...of("mf", "mother"), ...of("father", "me", "bro"), ...of("mother", "me", "bro"), ...of("spf", "sp"), ...of("me", "son"), ...of("sp", "son"), ...of("son", "kid"), ["father", "spouse", "mother"], ["me", "spouse", "sp"]]), `К${n}ж`, "father", owner);
    return x;
  };
  /** Чужие карточки книги во всех её Родах: каждая — id всех слитых в ней людей */
  const cardsOf = async (x: TestBook) => {
    const out: string[][] = [];
    for (const { rodId } of await s().forBook(x.familyId)) {
      const v = await layerOf(x, rodId);
      const all = Object.assign({}, v?.cards, ...(v?.islands ?? []).map((i) => i.cards)) as RodLayerView["cards"];
      for (const n of cards(v)) if (all[n.id] && !all[n.id]!.books.some((k) => k.familyId === x.familyId)) out.push(all[n.id]!.books.map((k) => k.personId));
    }
    return out;
  };
  /** Сколько людей пропало; слитые карточки одного человека — один */
  const lost = (was: string[][], is: string[][]) => {
    const [now, seen] = [new Set(is.flat()), new Set<string>()];
    return was.filter((ids) => {
      const gone = !ids.some((i) => now.has(i) || seen.has(i));
      ids.forEach((i) => seen.add(i));
      return gone;
    }).length;
  };

  it.each([1, 2, 3, 4, 5, 6])("%i: число «исчезнет» — правда; скрытых и вышедших не видно никому; закрытых полей и токенов в HTML нет", async (start) => {
    let n = start * 7919;
    const pick = <X,>(xs: readonly X[]): X => xs[(n = (Math.imul(n, 48271) >>> 0) % 2147483647) % xs.length]!;
    const books = [0, 1, 2, 3].map((i) => family(i));
    books.push(family(4, books[0]));
    for (const x of books) await s().acceptWarning(by(x));
    let checked = 0;
    for (let step = 0; step < 30; step++) {
      const x = pick(books);
      const y = pick(books.filter((z) => z.accountId !== x.accountId));
      const rod = (await s().forBook(x.familyId))[0];
      const op = rod ? pick(["join", "join", "kin", "link", "hide", "show", "mode", "leave", "exclude"]) : "join";
      const [mine, theirs] = [pick(KEYS), pick(KEYS)];
      const before = await cardsOf(x);
      let promised: number | null = null;
      try {
        if (op === "join") {
          const { token } = await s().invite(by(x), { anchor: x.book.id(pick(["father", "mother", "ff"])), ...(rod ? { rod: rod.rodId } : {}) });
          await s().request(by(y), token, { secondOk: true });
          await s().confirm(by(x), y.familyId, { secondOk: true, rod: rod?.rodId ?? null });
        } else if (op === "kin") await s().setKin(by(x), rod!.rodId, x.storyteller, { family: y.familyId, person: y.book.id(theirs) }, pick(["брат", "муж", "дядя"]));
        else if (op === "link") await s().proposeLink(by(x), rod!.rodId, x.book.id(mine), { family: y.familyId, person: y.book.id(theirs) });
        else if (op === "hide" || op === "show") await s().setHidden(by(x), x.book.id(mine), op === "hide");
        else if (op === "mode") await s().setMode(by(x), rod!.rodId, pick(["all", "anchor_line"] as const));
        else {
          const out = op === "exclude" ? rod!.members.filter((m) => m.owner === y.accountId).map((m) => m.family_id) : [x.familyId];
          if (!out.length) continue;
          promised = (await rodLoss(by(x), out, (p) => (op === "leave" ? p.leave(by(x), rod!.rodId) : p.exclude(by(x), rod!.rodId, y.familyId))))!.mine;
          await (op === "leave" ? s().leave(by(x), rod!.rodId) : s().exclude(by(x), rod!.rodId, y.familyId));
        }
      } catch (e) {
        if (e instanceof RodError) continue; // правило Рода не пустило: состояние прежнее
        throw e;
      }
      if (promised !== null) {
        checked++;
        expect(lost(before, await cardsOf(x)), `${step} ${op}`).toBe(promised);
      }
      const away = new Set((await Promise.all(books.map((z) => s().hidden(z.familyId)))).flat());
      for (const z of books) {
        const rods = await s().forBook(z.familyId);
        const near = new Set(rods.flatMap((r) => r.members.map((m) => m.family_id)));
        const may = new Set(books.filter((o) => near.has(o.familyId)).flatMap((o) => o.book.src.entities.map((e) => e.id)));
        for (const id of (await cardsOf(z)).flat()) expect([step, op, may.has(id), away.has(id)]).toEqual([step, op, true, false]);
        if (step % 10 !== 9 || !rods[0]) continue;
        as(z.accountId);
        const html = (await tree(z, { layer: "rod", rod: rods[0].rodId, open: "all" })) + (await page(ManagePage, q(z, rods[0].rodId)));
        for (const o of books.filter((o) => o.accountId !== z.accountId)) {
          for (const closed of [o.mark, tokenOf(o.familyId), o.accountId]) expect(html).not.toContain(closed);
          for (const e of o.book.src.entities) if (away.has(e.id) || !near.has(o.familyId)) expect(html).not.toContain(e.name_ru);
        }
      }
    }
    expect(checked).toBeGreaterThan(0); // Род хоть раз распускали — сравнивать было что
  }, 60_000);
});
