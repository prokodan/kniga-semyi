// Р4б (флаг family_names): PDF с древом семьи. Главное — чужие имена: собрать и открыть может только владелец, обычная книга не
// меняется ни строкой, готовый файл сам не меняется. Сервер без базы (память процесса), люди вымышленные.
import * as mupdf from "mupdf";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => undefined }), headers: async () => new Headers() }));
const session = vi.hoisted(() => ({ me: null as unknown, auth: null as unknown }));
vi.mock("@/lib/auth/server", async (orig) => ({ ...(await orig<typeof import("@/lib/auth/server")>()), currentAccount: async () => session.me, accountsOn: () => true, authService: () => ({ ok: true, service: session.auth }) }));

import { GET, POST } from "@/app/api/books/[familyId]/family-pdf/route";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { linkStore } from "@/lib/db/links";
import { answerSamePerson } from "@/lib/tree/family-layer";
import type { TreeSource } from "@/lib/tree/build";
import { bookId, bookStoryteller, ownBook, personOf, type BookKey } from "@/lib/tree/fixtures/two-books";
import type { Family, FamilyEntity, FamilyRelation, Story, Storyteller } from "@/lib/types";
import { bookInputHash } from "./background";
import { BookBusyError, bookHead, bookPdf, buildBook, composeInput, latestBook, loadSource, saveBook, spelled } from "./build";
import { buildFamilyPdf, familyPdfState, openFamilyPdf } from "./family-pdf";
import { DEMO_STORIES } from "./pdf/demo";

const g = globalThis as unknown as { __entityMemory?: Map<string, FamilyEntity>; __treeMemory?: FamilyRelation[]; __linkMemory?: unknown; __familyPdfMemory: Map<string, Uint8Array> };
const origin = "https://kniga.example";
const store = () => getFamilyStore() as MemoryFamilyStore;

let members: { account: string; family: string; role: FamilyRole }[] = [];
const account = () => ({
  accountId: crypto.randomUUID(),
  fresh: false,
  service: {
    role: async (family: string, id: string) => members.find((m) => m.account === id && m.family === family)?.role ?? null,
    myFamilies: async (id: string): Promise<MyFamily[]> => members.filter((m) => m.account === id).map((m, i) => ({ family_id: m.family, name: `Книга ${i + 1}`, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
    bookOwner: async (family: string) => members.find((m) => m.family === family && m.role === "owner")?.account ?? null,
  },
});
type Me = ReturnType<typeof account>;
const join = (me: Me, family: string, role: FamilyRole = "owner") => void members.push({ account: me.accountId, family, role });

function seed(src: TreeSource): void {
  store().families.set(src.familyId, { id: src.familyId, name: "Семья", labs: [], source: "family", book_langs: ["ru", "ko"] } as unknown as Family);
  for (const s of src.storytellers) store().storytellers.set(s.id, { ...s, family_id: src.familyId } as unknown as Storyteller);
  for (const e of src.entities) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: "2026-12-01T00:00:00Z" } as FamilyEntity);
  for (const r of src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: src.familyId, created_at: "2026-12-01T00:00:00Z" } as FamilyRelation);
  const d = DEMO_STORIES[0]!;
  const id = `${src.familyId}-s`;
  store().stories.set(id, { ...d, id, family_id: src.familyId, storyteller_id: src.storytellers[0]!.id, session_id: null, question_id: null, audio_url: null, duration_sec: 300, transcript: d.text_ru, facts: [], followups: [], error: null, updated_at: d.created_at } as Story);
}
const A = bookId("grandmother");
const B = bookId("grandfather");
/** Только в книге дедушки: в книге бабушки их нет */
const OTHERS = ["Лоскутов Аким", "Лоскутов Савва", "Кузьма Лоскутов"];

const squeeze = (s: string) => s.replace(/[\s­-]+/g, "");
function textOf(pdf: Uint8Array): string {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  return Array.from({ length: doc.countPages() }, (_, i) => squeeze(doc.loadPage(i).toStructuredText("preserve-whitespace").asText())).join("\n");
}
const has = (pdf: Uint8Array) => OTHERS.filter((n) => textOf(pdf).includes(squeeze(n)));
const mine = async (me: Me | null, id = A) => {
  const f = await openFamilyPdf(me, id);
  return f && "pdf" in f ? f.pdf : null;
};
const usual = async () => {
  const f = await bookPdf(A);
  return f && "pdf" in f ? f.pdf : null;
};
async function hash(id = A): Promise<string> {
  const { src, spell } = await spelled((await loadSource(id))!);
  return bookInputHash((await composeInput(src, spell, id, { origin, ...bookHead(src, await latestBook(id)) })).input);
}

let boss: Me;
beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "family_tree,family_names,accounts_v1,design_v3");
  members = [];
  session.me = null;
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  g.__familyPdfMemory.clear();
  delete g.__linkMemory;
  boss = account();
  session.auth = { ...boss.service, hasOwner: async () => true };
  for (const key of ["grandmother", "grandfather"] as BookKey[]) {
    seed(ownBook(key));
    join(boss, bookId(key));
  }
});

describe("PDF с древом семьи: владелец", () => {
  it("собрал — в файле родные из обеих книг и дата; экран знает, когда собран", async () => {
    expect(await familyPdfState(boss, A)).toEqual({ file: null });
    expect(await mine(boss)).toBeNull();
    const r = await buildFamilyPdf(boss, A, { origin });
    expect(r).toMatchObject({ kind: "ready", left: [] });
    const pdf = (await mine(boss))!;
    expect(has(pdf)).toEqual(OTHERS);
    expect(textOf(pdf)).toContain(squeeze("Древо собрано из книг этой семьи. Снимок на"));
    const file = (await familyPdfState(boss, A))!.file!;
    expect(file.pages).toBeGreaterThan(3);
    expect(Math.abs(Date.now() - Date.parse(file.at))).toBeLessThan(60_000);
  }, 60_000);

  it("обычная книга не меняется: тот же вход, та же строка, тот же файл — и до, и после", async () => {
    await buildBook(A, { origin });
    const [h, row, file] = [await hash(), JSON.stringify(await latestBook(A)), Buffer.from((await usual())!)];
    await buildFamilyPdf(boss, A, { origin });
    expect(await hash()).toBe(h);
    expect(JSON.stringify(await latestBook(A))).toBe(row);
    expect(file.equals((await usual())!)).toBe(true);
    expect(has(file)).toEqual([]);
    // пересобрали обычную после — людей из другой книги в ней всё равно нет; с выключенным флагом вход тот же
    await buildBook(A, { origin });
    expect(has((await usual())!)).toEqual([]);
    vi.stubEnv("FLAGS_ON", "family_tree,accounts_v1,design_v3");
    expect(await hash()).toBe(h);
  }, 60_000);

  it("СТОП-условие: готовый файл сам не меняется — ни от новых людей, ни от удаления другой книги", async () => {
    await buildFamilyPdf(boss, A, { origin });
    const before = Buffer.from((await mine(boss))!);
    const at = (await familyPdfState(boss, A))!.file!.at;
    for (const e of g.__entityMemory!.values()) if (e.id === personOf("grandfather", "brother")) e.name_ru = "Другое Имя";
    await buildBook(A, { origin });
    expect(before.equals((await mine(boss))!)).toBe(true);
    // книгу дедушки удалили, но у владельца есть третья — галочка и файл на месте
    seed(ownBook("stranger"));
    join(boss, bookId("stranger"));
    members = members.filter((m) => m.family !== B);
    expect(before.equals((await mine(boss))!)).toBe(true);
    expect((await familyPdfState(boss, A))!.file!.at).toBe(at);
  }, 60_000);

  it("не связанная книга в древо не входит — её называем; ни одной связанной — файла нет", async () => {
    seed(ownBook("stranger"));
    join(boss, bookId("stranger"));
    expect(await buildFamilyPdf(boss, bookId("stranger"), { origin })).toEqual({ kind: "unlinked" });
    expect(g.__familyPdfMemory.size).toBe(0);
    expect(await buildFamilyPdf(boss, A, { origin })).toMatchObject({ kind: "ready", left: ["Книга 3"] });
    // связал руками — книга вошла
    await answerSamePerson(boss, { familyId: A, personId: personOf("grandmother", "daughter") }, { familyId: bookId("stranger"), personId: [...g.__entityMemory!.values()].find((e) => e.family_id === bookId("stranger") && e.id !== bookStoryteller("stranger"))!.id }, true);
    expect(linkStore()).not.toBeNull();
    expect(await buildFamilyPdf(boss, A, { origin })).toMatchObject({ kind: "ready", left: [] });
  }, 60_000);

  it("обычная книга собирается прямо сейчас — подождать, прежний файл цел", async () => {
    await saveBook(A, await latestBook(A), { status: "building", error: null });
    await expect(buildFamilyPdf(boss, A, { origin })).rejects.toBeInstanceOf(BookBusyError);
    await saveBook(A, await latestBook(A), { status: "draft", error: null });
  });
});

describe("СТОП-условие: имена из книг, куда человека не звали", () => {
  const WHO: [string, () => Me | null][] = [
    ["без входа (рассказчик по ссылке)", () => null],
    ["чужой", () => account()],
    ["соавтор этой книги", () => { const me = account(); join(me, A, "editor"); return me; }],
    ["соавтор обеих книг", () => { const me = account(); join(me, A, "editor"); join(me, B, "editor"); return me; }],
    ["читатель", () => { const me = account(); join(me, A, "viewer"); return me; }],
    ["владелец своих книг, здесь соавтор", () => { const me = account(); seed(ownBook("stranger")); join(me, bookId("stranger")); join(me, bookId("mother-side")); join(me, A, "editor"); return me; }],
  ];
  it.each(WHO)("%s: ни галочки, ни сборки, ни готового файла", async (_, who) => {
    g.__familyPdfMemory.set(`${A}/family-tree-${boss.accountId}.pdf`, new Uint8Array([1]));
    g.__familyPdfMemory.set(`${A}/family-tree-${boss.accountId}.json`, new TextEncoder().encode(JSON.stringify({ at: "2026-12-22T08:00:00Z", pages: 9, books: [A, B] })));
    expect(await mine(boss)).not.toBeNull(); // у владельца — есть
    const me = who();
    expect(await familyPdfState(me, A)).toBeNull();
    expect(await buildFamilyPdf(me, A, { origin })).toEqual({ kind: "forbidden" });
    expect(await openFamilyPdf(me, A)).toBeNull();
    expect(g.__familyPdfMemory.size).toBe(2);
  });

  it("книгу собрал не владелец — в обычном PDF только люди этой книги", async () => {
    await buildFamilyPdf(boss, A, { origin });
    await buildBook(A, { origin }); // так собирает любой, у кого есть ссылка семьи
    expect(has((await usual())!)).toEqual([]);
  }, 60_000);

  it("книгу отдали другому: новый владелец прежний файл не видит, прежний — тоже, и новый соберёт только из своих", async () => {
    await buildFamilyPdf(boss, A, { origin });
    const next = account();
    members = members.filter((m) => m.family !== A);
    join(next, A);
    seed(ownBook("mother-side"));
    join(next, bookId("mother-side"));
    expect(await familyPdfState(next, A)).toEqual({ file: null });
    expect(await mine(next)).toBeNull();
    expect(await mine(boss)).toBeNull();
    const r = await buildFamilyPdf(next, A, { origin });
    if (r.kind === "ready") expect(has((await mine(next))!)).toEqual([]);
    else expect(r).toEqual({ kind: "unlinked" });
  }, 60_000);

  it("другую книгу из древа отдали, и туда больше не звали — файл не показываем; позвали — снова на месте", async () => {
    await buildFamilyPdf(boss, A, { origin });
    seed(ownBook("stranger"));
    join(boss, bookId("stranger"));
    members = members.filter((m) => m.family !== B);
    join(account(), B);
    expect(await familyPdfState(boss, A)).toEqual({ file: null });
    expect(await mine(boss)).toBeNull();
    join(boss, B, "viewer");
    expect(await mine(boss)).not.toBeNull();
  }, 60_000);

  it.each(["none", "family_tree", "family_names"])("флаги «%s» — ничего нет даже владельцу", async (flags) => {
    vi.stubEnv("FLAGS_ON", flags);
    expect(await familyPdfState(boss, A)).toBeNull();
    expect(await buildFamilyPdf(boss, A, { origin })).toEqual({ kind: "forbidden" });
    expect(await openFamilyPdf(boss, A)).toBeNull();
  });

  it("одна книга — галочки нет", async () => {
    members = members.filter((m) => m.family !== B);
    expect(await familyPdfState(boss, A)).toBeNull();
  });
});

describe("/api/books/:id/family-pdf — прямой запрос по ссылке семьи", () => {
  const link = async () => {
    const made = await store().createFamily({ name: "Семья", gift_date: null, contact: null, storyteller: { name: "Вера", name_ko: null, birth_year: 1941, birth_place: null }, photo: null } as never);
    return { id: made.family.id, token: (made.family as unknown as { access_token: string }).access_token };
  };
  const ctx = (familyId: string) => ({ params: Promise.resolve({ familyId }) });
  const post = (id: string, token: string) => POST(new Request(`${origin}/api/books/${id}/family-pdf`, { method: "POST", headers: { "x-family-token": token }, body: "{}" }), ctx(id));
  const get = (id: string, token: string) => GET(new Request(`${origin}/api/books/${id}/family-pdf?token=${encodeURIComponent(token)}`), ctx(id));

  it("владелец — 200 и pdf; соавтор, читатель и гость со ссылкой — отказ; чужая книга и нет ссылки — 403", async () => {
    const { id, token } = await link();
    join(boss, id);
    g.__familyPdfMemory.set(`${id}/family-tree-${boss.accountId}.pdf`, new TextEncoder().encode("%PDF-"));
    g.__familyPdfMemory.set(`${id}/family-tree-${boss.accountId}.json`, new TextEncoder().encode(JSON.stringify({ at: "2026-12-22T08:00:00Z", pages: 9, books: [id, B] })));
    session.me = boss;
    const ok = await get(id, token);
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toBe("application/pdf");
    expect(ok.headers.get("cache-control")).toBe("no-store");
    expect((await get(A, token)).status).toBe(403);
    expect((await get(id, "нет-такой")).status).toBe(403);
    for (const role of ["editor", "viewer", null] as const) {
      const me = account();
      if (role) join(me, id, role);
      session.me = role ? me : null;
      for (const res of [await get(id, token), await post(id, token)]) {
        expect([401, 403, 404], `${role}`).toContain(res.status);
        expect(res.headers.get("content-type")).not.toBe("application/pdf");
      }
    }
  });

  it("флаг выключен — 404 даже владельцу", async () => {
    const { id, token } = await link();
    join(boss, id);
    session.me = boss;
    vi.stubEnv("FLAGS_ON", "family_tree,accounts_v1");
    expect((await get(id, token)).status).toBe(404);
    expect((await post(id, token)).status).toBe(404);
  });
});
