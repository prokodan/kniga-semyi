// И6 (#1709, флаг books_nav): «Книга готова: … Кого запишем следующим?». Главное — скидку обещаем только тому, кто её получит:
// страницу книги собираем настоящую (BookHubPage) и сверяем обещание с ценой книги, начатой этой же кнопкой. Вход подменный, денег нет.
import { createElement as h, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: () => undefined }));
const auth = vi.hoisted(() => ({ me: null as string | null, members: [] as { family: string; account: string; role: string }[] }));
vi.mock("@/lib/auth/server", async (orig) => {
  const of = (family: string) => auth.members.filter((m) => m.family === family);
  const service = {
    role: async (family: string, account: string) => of(family).find((m) => m.account === account)?.role ?? null,
    bookOwner: async (family: string) => of(family).find((m) => m.role === "owner")?.account ?? null,
    hasOwner: async (family: string) => of(family).some((m) => m.role === "owner"),
    myFamilies: async (account: string) =>
      auth.members.filter((m) => m.account === account).map((m) => ({ family_id: m.family, name: "Книга", role: m.role, created_at: new Date(1_700_000_000_000).toISOString() })),
    emailHmacOf: async () => null,
    claimForSession: async (me: { accountId: string }, family: string) => (auth.members.push({ family, account: me.accountId, role: "owner" }), "claimed"),
  };
  return {
    ...(await orig<typeof import("@/lib/auth/server")>()),
    accountsOn: () => true,
    authService: () => ({ ok: true, service }),
    currentAccount: async () => (auth.me ? { accountId: auth.me, fresh: true, service } : null),
  };
});

import { BookHubPage } from "@/app/(family)/f/[token]/BookHubPage";
import { POST as checkout } from "@/app/api/checkout/route";
import { POST as createFamily } from "@/app/api/families/route";
import { NextBook, NextBookCard, UnlessNextBook } from "@/components/account-nav/NextBook";
import { spineFor } from "@/content/questions/spine";
import { getFamilyByToken, getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { DEFAULT_CULTURE_PACKS, type StoryStatus } from "@/lib/types";
import { bookReady, parseLater, withLater } from "./next-book";

const OFF = "payments_v2,accounts_v1,design_v3";
const ON = `${OFF},books_nav`;
const FULL = 14_900;
const LESS = 11_920;
beforeEach(() => {
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  vi.stubEnv("FLAGS_ON", ON);
  auth.me = null;
  auth.members = [];
});

interface Book {
  familyId: string;
  storytellerId: string;
  token: string;
}
async function newBook(from?: string): Promise<Book> {
  const form = new FormData();
  form.set("name", "Книга семьи");
  form.set("storytellerName", "Анна Петровна");
  if (from) form.set("payer", from);
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as Book;
}
/** Книга записана: рассказ на каждую обязательную тему; last — на каком шаге последний */
async function finished(from?: string, last: StoryStatus = "ready"): Promise<Book> {
  const b = await newBook(from);
  const store = getFamilyStore() as MemoryFamilyStore;
  const fv = (await getFamilyByToken(b.token))!;
  const ids = spineFor(fv.family.culture_packs?.length ? fv.family.culture_packs : DEFAULT_CULTURE_PACKS).filter((i) => i.level === "must").map((i) => [i.block, i.questions[0]!] as const);
  for (const [i, [block, question_id]] of ids.entries()) {
    const s = await store.createStory(b.familyId, { storyteller_id: b.storytellerId, audio_path: "a.webm", question_id, block, duration_sec: 5, session_id: null, parent_story_id: null });
    Object.assign(store.stories.get(s.id)!, { status: i === ids.length - 1 ? last : "ready", title: "Глава", transcript: "Текст.", text_ru: "Текст." });
  }
  return b;
}
async function price(b: Book, body: Record<string, unknown>) {
  const res = await checkout(
    new Request("http://localhost/api/checkout", { method: "POST", headers: { "content-type": "application/json", "x-family-token": b.token }, body: JSON.stringify({ plan: "digital-2", ...body }) }),
  );
  return (await res.json()) as { amountKzt: number; preview?: { amountKzt: number } };
}
const buy = async (b: Book) => (await price(b, { idempotencyKey: crypto.randomUUID() })).amountKzt;
const shown = async (b: Book) => (await price(b, { preview: true })).preview!.amountKzt;

type Props = Record<string, unknown>;
/** Все элементы страницы, как их собрал сервер (компоненты не раскрываем) */
function walk(node: ReactNode, hit: (type: unknown, props: Props, inside: unknown[]) => void, inside: unknown[] = []): void {
  if (Array.isArray(node)) return node.forEach((n) => walk(n as ReactNode, hit, inside));
  if (!isValidElement<Props>(node)) return;
  hit(node.type, node.props, inside);
  for (const v of Object.values(node.props)) walk(v as ReactNode, hit, [...inside, node.type]);
}
async function hub(b: Book, opts: { readOnly?: boolean; isNew?: boolean; v3?: boolean } = {}) {
  const page = await BookHubPage({ token: b.token, family: (await getFamilyByToken(b.token))!, isNew: false, v3: true, ...opts });
  let card: Props | null = null;
  let tile: { href: string; offer: string; onlyLater: boolean } | null = null;
  walk(page, (type, props, inside) => {
    if (type === NextBook) card = props;
    if (props["data-testid"] === "second-book") tile = { href: String(props.href), offer: String(props["data-offer"]), onlyLater: inside.includes(UnlessNextBook) };
  });
  return { card: card as Props | null, tile: tile as { href: string; offer: string; onlyLater: boolean } | null };
}
/** Обещание карточки = цена книги, начатой её же кнопкой */
async function expectHonest(b: Book, discount: boolean) {
  const { card, tile } = await hub(b);
  expect(card).toMatchObject({ familyId: b.familyId, name: "Анна Петровна", discountPct: discount ? 20 : null });
  if (tile) expect(tile).toMatchObject({ href: card!.href, offer: discount ? "discount" : "none", onlyLater: true });
  const from = new URL(String(card!.href), "http://x").searchParams.get("from") ?? undefined;
  const next = await newBook(from);
  expect(await shown(next)).toBe(discount ? LESS : FULL);
  return { card: card!, tile, next };
}

describe("страница готовой книги: скидку обещаем только тому, кто её получит", () => {
  it("книга не куплена — спрашиваем, о скидке ни слова; плитки внизу нет, как и раньше", async () => {
    auth.me = "me";
    const { card, tile } = await expectHonest(await finished(), false);
    expect(card.href).toMatch(/^\/start\?from=/);
    expect(tile).toBeNull();
  });

  it("куплена одна — следующая со скидкой; куплены две — третью не обещаем ни в одной из книг", async () => {
    auth.me = "me";
    const a = await finished();
    expect(await buy(a)).toBe(FULL);
    const b = await finished(a.token);
    await expectHonest(a, true);
    expect(await buy(b)).toBe(LESS);
    await expectHonest(a, false);
    await expectHonest(b, false);
  });

  it("рассказчик по ссылке и соавтор: спросить можно, скидки и связи с плательщиком нет", async () => {
    auth.me = "me";
    const a = await finished();
    await buy(a);
    for (const who of [null, "co"]) {
      auth.me = who;
      if (who) auth.members.push({ family: a.familyId, account: who, role: "editor" });
      jar.set("ks_dev", crypto.randomUUID()); // другой телефон
      const { card } = await expectHonest(a, false);
      expect(card.href).toBe("/start");
    }
  });

  it("не спрашиваем: книга не записана, глава ещё в работе или не получилась, читатель, только что создана, вид без v3", async () => {
    auth.me = "me";
    expect((await hub(await newBook())).card).toBeNull();
    for (const last of ["uploaded", "editing", "failed"] as const) expect((await hub(await finished(undefined, last))).card).toBeNull();
    const a = await finished();
    expect((await hub(a)).card).not.toBeNull();
    for (const opts of [{ readOnly: true }, { isNew: true }, { v3: false }]) expect((await hub(a, opts)).card).toBeNull();
  });

  it("флаг выключен — всё как раньше: карточки нет, плитка купленной книги на месте и сразу", async () => {
    vi.stubEnv("FLAGS_ON", OFF);
    auth.me = "me";
    const a = await finished();
    expect(await hub(a)).toEqual({ card: null, tile: null });
    await buy(a);
    expect(await hub(a)).toEqual({ card: null, tile: { href: `/start?from=${a.token}`, offer: "discount", onlyLater: false } });
  });
});

describe("карточка", () => {
  const draw = (locale: Locale, discountPct: number | null) =>
    renderToStaticMarkup(h(I18nProvider, { locale, enabled: true, children: h(NextBookCard, { familyId: "f", name: "Анна Петровна", href: "/start?from=t", discountPct }) }));

  it("вопрос, две кнопки, строка о скидке — только когда она будет; на всех языках каталога", () => {
    const ru = draw("ru", null);
    for (const s of ["Книга готова: Анна Петровна. Кого запишем следующим?", "Записать ещё одного родного", "Позже", 'href="/start?from=t"']) expect(ru).toContain(s);
    const seen = new Set<string>();
    for (const l of LOCALES) {
      const [none, less] = [draw(l, null), draw(l, 20)];
      expect(none).toContain("Анна Петровна");
      expect(none).not.toMatch(/%|\{|bn\.next/);
      expect(less).toContain("20");
      expect(less).not.toMatch(/\{|bn\.next/);
      seen.add(none);
    }
    expect(seen.size).toBe(LOCALES.length); // перевод есть у каждого
  });
});

describe("правила без экрана", () => {
  const s = (status: StoryStatus, storyteller_id: string | null = "a") => ({ status, storyteller_id });
  it("готова — веха пройдена и все рассказы рассказчика готовы; пропуски и чужие рассказы не мешают", () => {
    expect(bookReady(true, [s("ready"), s("skipped"), s("editing", "b")], "a")).toBe(true);
    expect(bookReady(true, [s("ready"), s("translating")], "a")).toBe(false);
    expect(bookReady(true, [s("skipped")], "a")).toBe(false); // из одних пропусков книги нет
    expect(bookReady(false, [s("ready")], "a")).toBe(false);
    expect(bookReady(undefined, [s("ready")], "a")).toBe(false);
    expect(bookReady(true, [s("ready")], null)).toBe(false);
  });
  it("«Позже»: битое хранилище — пусто, книга не повторяется, список не растёт без конца", () => {
    for (const raw of [null, "", "{", '{"a":1}', "5"]) expect(parseLater(raw)).toEqual([]);
    expect(parseLater('["a",5,"b"]')).toEqual(["a", "b"]);
    expect(withLater(["a", "b"], "a")).toEqual(["b", "a"]);
    expect(withLater(Array.from({ length: 80 }, (_, i) => `f${i}`), "z")).toHaveLength(50);
  });
});
