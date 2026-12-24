// Р-контроль (docs/v3/ROD.md §7 случай 7, §15.4): соавтор и читатель не видят имён из книг, куда их не звали. Обходим подряд ВСЕ
// страницы книги, а не одно древо: собираем всё, что сервер отдаёт браузеру (и свойства клиентских частей, которых на экране
// не видно), и ищем следы закрытой книги — людей, название, ссылку, номер. Плюс прямые запросы: сказка, её PDF, файл с древом.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, getAll: () => [], set: () => undefined, has: () => false }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9", host: "localhost" }),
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
}));
const printed = vi.hoisted(() => [] as unknown[]);
vi.mock("@/lib/book/pdf/tale-render", () => ({ renderTale: async (input: unknown) => (printed.push(input), { pdf: new Uint8Array([37]), pages: 1, missingGlyphs: [], missingKorean: [] }) }));

import BookPage from "@/app/book/[token]/page";
import Chapters from "@/app/(family)/f/[token]/page";
import NamesPage from "@/app/(family)/f/[token]/names/page";
import TalesPage from "@/app/(family)/f/[token]/tales/page";
import TreePage from "@/app/(family)/f/[token]/tree/page";
import ExtrasPage from "@/app/(family)/extras/[token]/page";
import LittleStoryPage from "@/app/(family)/extras/[token]/little-story/page";
import Tale2Page from "@/app/(family)/extras/[token]/tale2/page";
import RecordPage from "@/app/(family)/record/[token]/page";
import { GET as familyPdf, POST as makeFamilyPdf } from "@/app/api/books/[familyId]/family-pdf/route";
import { POST as tale } from "@/app/api/extras/tale/route";
import { GET as talePdf } from "@/app/api/extras/tale/pdf/route";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { DEMO_STORIES } from "@/lib/book/pdf/demo";
import { getFamilyStore } from "@/lib/db/access";
import { grantTaleAccess } from "@/lib/tale/access";
import { bookId, ownBook, personOf, type BookKey } from "@/lib/tree/fixtures/two-books";
import { familyLayer } from "@/lib/tree/family-layer";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import { separateInTree, spellInTree } from "./actions";

const g = globalThis as unknown as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore: { families: Map<string, unknown>; storytellers: Map<string, unknown>; stories: Map<string, unknown> };
  __linkMemory?: unknown;
  __taleMemory?: Map<string, unknown>;
};
const tokenOf = (familyId: string) => familyId.replaceAll("-", "").padStart(64, "a");
let members: { account: string; family: string; role: FamilyRole }[] = [];
const titles = new Map<string, string>();
const service = {
  myFamilies: async (id: string): Promise<MyFamily[]> => members.filter((m) => m.account === id).map((m, i) => ({ family_id: m.family, name: titles.get(m.family)!, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
  bookOwner: async (family: string) => members.find((m) => m.family === family && m.role === "owner")?.account ?? null,
  hasOwner: async (family: string) => members.some((m) => m.family === family && m.role === "owner"),
  role: async (family: string, id: string) => members.find((m) => m.family === family && m.account === id)?.role ?? null,
};
type Me = { accountId: string; service: typeof service };
const account = (): Me => ({ accountId: crypto.randomUUID(), service });
const join = (me: Me, family: string, role: FamilyRole) => void members.push({ account: me.accountId, family, role });

async function seed(key: BookKey, title: string): Promise<string> {
  const src = ownBook(key);
  const created_at = "2026-12-01T00:00:00Z";
  getFamilyStore();
  titles.set(src.familyId, title);
  g.__familyMemoryStore.families.set(src.familyId, { id: src.familyId, name: title, labs: [], source: "family", access_token: tokenOf(src.familyId), created_at, packs: [], book_langs: ["ru"], region: "KZ" });
  for (const s of src.storytellers) g.__familyMemoryStore.storytellers.set(s.id, { spoken_langs: ["ru"], ...s, family_id: src.familyId, created_at, consent_at: created_at });
  for (const e of src.entities) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: created_at } as FamilyEntity);
  for (const r of src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: src.familyId, created_at } as FamilyRelation);
  if (key === "grandfather") {
    // внучка, которую знает только дедушкина книга: она первая просится в сказку бабушки
    const id = "00000000-0000-4000-8000-0000000fffff";
    g.__entityMemory!.set(id, { ...src.entities[0]!, id, name_ru: "Тайнара Сафонова", gender: "f", birth_year: 1998, updated_at: created_at } as FamilyEntity);
    g.__treeMemory!.push({ id: crypto.randomUUID(), family_id: src.familyId, from_entity_id: personOf(key, "daughter"), to_entity_id: id, kind: "parent", source: "family", created_at } as FamilyRelation);
  }
  for (const d of DEMO_STORIES.slice(0, 4))
    g.__familyMemoryStore.stories.set(crypto.randomUUID(), { ...d, id: crypto.randomUUID(), family_id: src.familyId, storyteller_id: src.storytellers[0]!.id, session_id: null, question_id: null, duration_sec: 300, transcript: d.text_ru, facts: [], followups: [], error: null, updated_at: d.created_at });
  await grantTaleAccess(src.familyId, "little", "gift");
  return src.familyId;
}

/** Всё, что сервер отдаёт: серверные части выполняем, у клиентских берём свойства */
async function sent(node: unknown, depth = 0): Promise<string> {
  if (node === null || node === undefined || typeof node === "boolean" || typeof node === "function" || depth > 80) return "";
  if (typeof node !== "object") return `${String(node)} `;
  if (node instanceof Promise) return sent(await node, depth + 1);
  if (Array.isArray(node)) return (await Promise.all(node.map((n) => sent(n, depth + 1)))).join("");
  const el = node as { type?: unknown; props?: Record<string, unknown>; $$typeof?: unknown };
  if (!el.$$typeof) return (await Promise.all(Object.entries(el).map(async ([k, v]) => `${k} ${await sent(v, depth + 1)}`))).join("");
  const props = await sent({ ...el.props }, depth + 1);
  if (typeof el.type !== "function" || el.type.constructor.name !== "AsyncFunction") return props;
  return props + (await sent(await (el.type as (p: unknown) => Promise<unknown>)(el.props), depth + 1));
}
const PAGES: [string, unknown, Record<string, string>?][] = [
  ["главы", Chapters],
  ["древо", TreePage],
  ["древо: слой «семья»", TreePage, { layer: "family" }],
  ["древо: слой «семья», всё открыто", TreePage, { layer: "family", open: "all" }],
  ["имена", NamesPage],
  ["сказки", TalesPage],
  ["дополнения", ExtrasPage],
  ["маленькая сказка", LittleStoryPage],
  ["сказка 2.0", Tale2Page],
  ["книга PDF", BookPage],
  ["запись", RecordPage],
];
async function open(page: unknown, familyId: string, sp: Record<string, string> = {}) {
  try {
    return await sent(await (page as (p: unknown) => Promise<unknown>)({ params: Promise.resolve({ token: tokenOf(familyId) }), searchParams: Promise.resolve(sp) }));
  } catch (e) {
    if (/^(REDIRECT|NOT_FOUND)/.test((e as Error).message)) return (e as Error).message;
    throw e;
  }
}

const HER = bookId("grandmother");
const HIS = bookId("grandfather");
/** Люди, которых знает только дедушкина книга, её название, ссылка, номер и записи */
const secrets = () => ["Кузьма", "Аким", "Савва", "Сафонова", "Тайнара", "Закрытоеназвание", tokenOf(HIS), HIS, ...ownBook("grandfather").entities.map((e) => e.id)];
const found = (text: string) => secrets().filter((s) => text.includes(s));

const post = (body: unknown) => new Request("http://localhost/api", { method: "POST", headers: { "content-type": "application/json", "x-family-token": tokenOf(HER) }, body: JSON.stringify(body) });
const ctx = { params: Promise.resolve({ familyId: HER }) };

let boss: Me;
beforeEach(async () => {
  vi.stubEnv("FLAGS_ON", "");
  members = [];
  printed.length = 0;
  auth.service = service;
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  delete g.__linkMemory;
  g.__taleMemory?.clear();
  getFamilyStore();
  g.__familyMemoryStore.stories.clear();
  await seed("grandmother", "Бабушкина");
  await seed("grandfather", "Закрытоеназвание");
  boss = account();
  join(boss, HER, "owner");
  join(boss, HIS, "owner");
  auth.me = boss;
  await familyLayer(boss, HER); // владелец открыл древо — книги связались
});

/** Кто смотрит бабушкину книгу; в дедушкину его не звали */
const VIEWERS: [string, () => Me | null][] = [
  ["соавтор", () => { const me = account(); join(me, HER, "editor"); return me; }],
  ["читатель", () => { const me = account(); join(me, HER, "viewer"); return me; }],
  ["гость по ссылке без входа", () => null],
  ["чужой с входом и ссылкой", () => account()],
  ["соавтор со своей книгой", () => { const me = account(); join(me, HER, "editor"); join(me, "11111111-1111-4111-8111-111111111111", "owner"); titles.set("11111111-1111-4111-8111-111111111111", "Своя"); return me; }],
];

it("проверка умеет находить: владелец в слое «семья» видит людей обеих книг", async () => {
  expect(found(await open(TreePage, HER, { layer: "family", open: "all" }))).toEqual(expect.arrayContaining(["Кузьма", "Закрытоеназвание"]));
});

it("и в сказке: владелец бабушкиной книги зовёт внучку из дедушкиной", async () => {
  expect(found(await (await tale(post({ action: "write" }))).text())).toContain("Тайнара");
});

describe.each(VIEWERS)("%s", (name, who) => {
  it.each(PAGES)("страница «%s» — ни следа закрытой книги", async (_name, page, sp) => {
    auth.me = who();
    const text = await open(page, HER, sp);
    expect(text.length, text).toBeGreaterThan(200); // страница собралась, а не ушла на другой адрес
    expect(found(text)).toEqual([]);
  });

  it("прямые запросы: сказка, её PDF и файл с древом — имён нет, файл не отдан; связи и имена не меняются", async () => {
    auth.me = boss;
    expect((await makeFamilyPdf(post({}), ctx)).status).toBe(200); // файл с древом у владельца уже есть
    auth.me = who();
    const before = JSON.stringify([[...g.__entityMemory!], g.__treeMemory, g.__linkMemory]);

    const wrote = await tale(post({ action: "write" }));
    expect(found(await wrote.text())).toEqual([]);
    const pdf = await talePdf(new Request(`http://localhost/api/extras/tale/pdf?token=${tokenOf(HER)}`));
    expect([wrote.status, pdf.status]).toEqual(name === "читатель" ? [403, 409] : [200, 200]); // читатель сказку не пишет
    expect(found(JSON.stringify(printed))).toEqual([]);

    for (const res of [await makeFamilyPdf(post({}), ctx), await familyPdf(new Request(`http://localhost/api?token=${tokenOf(HER)}`), ctx)]) {
      expect([403, 404]).toContain(res.status);
      expect(found(await res.text())).toEqual([]);
    }
    const nina = { familyId: HER, personId: personOf("grandmother", "daughter") };
    expect((await spellInTree(nina, "Кто-то")).kind).toBe("forbidden");
    expect(await separateInTree(nina)).toBe("forbidden");
    expect(JSON.stringify([[...g.__entityMemory!], g.__treeMemory, g.__linkMemory])).toBe(before);
  });
});
