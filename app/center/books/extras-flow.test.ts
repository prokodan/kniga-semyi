// Ц9 (docs/v3/CENTERS.md §9, §10, §14.3): допы за счёт баланса центра и вторая книга из древа. Страницы и действия настоящие, хранилище —
// память процесса, имена вымышлены. Проверяем и то, что будет с семьёй потом: купленное центром второй раз не продаём.
import { randomUUID } from "node:crypto";
import path from "node:path";
import { createElement, type ReactElement } from "react";
import { renderToReadableStream } from "react-dom/server.edge";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("404");
  },
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
  usePathname: () => "/center",
  useRouter: () => ({ push() {}, refresh() {}, replace() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
const account: { current: { accountId: string; fresh: boolean; service: unknown } | null } = { current: null };
const mine = new Map<string, string[]>();
const service = {
  role: async (f: string, a: string) => (mine.get(a)?.includes(f) ? "owner" : null),
  hasOwner: async (f: string) => [...mine.values()].some((x) => x.includes(f)),
  bookOwner: async (f: string) => [...mine].find(([, x]) => x.includes(f))?.[0] ?? null,
  myFamilies: async (a: string) => (mine.get(a) ?? []).map((family_id) => ({ family_id, name: "Книга", role: "owner", created_at: "2026-12-01T00:00:00Z" })),
  ownerNotice: async () => ({ masked: null }),
  displayName: async () => "Сотрудник",
  maskedEmail: async () => "с•••@example.test",
  emailHmacOf: async () => "h",
  booksOf: async () => [],
};
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => account.current,
  accountsOn: () => true,
  googleOn: () => false,
  requestOrigin: () => "https://example.test",
  requireAccount: async () => account.current,
  authService: () => ({ ok: true, service }),
}));

import { spineFor } from "@/content/questions/spine";
import { REFUNDED } from "@/lib/audiobook/types";
import { audiobookStore } from "@/lib/db/audiobook";
import { eldersForTablet } from "@/lib/centers/elders";
import { createBookIn } from "@/lib/centers/create";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { memoryMoneyStore, type MemoryMoneyStore } from "@/lib/db/centers/money";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { memoryAudiobookSale } from "@/lib/payments/audiobook-port";
import { buyAudiobook, setAudiobookSalePort } from "@/lib/payments/audiobook-server";
import { buyLang } from "@/lib/payments/server";
import { buyTale2, getTaleAccess } from "@/lib/tale/access";
import { familyLayer, familyLinks } from "@/lib/tree/family-layer";
import { familyBookLangs } from "@/lib/pipeline/book-langs";
import type { BalanceUnit, FamilyEntity, MemberRole, Story } from "@/lib/types";
import { retryNarrationAction, startNarrationAction, takeExtraAction } from "./[id]/extras/[kind]/actions";
import { startSecondAction } from "./[id]/second/actions";

const FLAGS = "centers_v1,design_v3,i18n_v1,payments_v2,audiobook_v1,tales_v2,lang_kk,lang_change,book_any_lang,family_tree";
const ENV = { FLAGS_ON: FLAGS, ADMIN_PIN: "", CENTER_PIN: "", KIOSK_PIN: "", TOKEN_PEPPER: "extras-test-token-pepper-0123456789abc", AUTH_PEPPER: "extras-test-auth-pepper-0123456789abcd", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const g = globalThis as Record<string, unknown>;
let center: MemoryCenterStore;
let desk: MemoryDeskStore;
let money: MemoryMoneyStore;
const team = { kind: "support" as const, ref: null };
const EXTRA = "app/center/books/[id]/extras/[kind]/page.tsx";
const SECOND = "app/center/books/[id]/second/page.tsx";
const CARD = "app/center/books/[id]/page.tsx";

beforeAll(async () => {
  await Promise.all([EXTRA, SECOND, CARD].map((f) => import(/* @vite-ignore */ path.join(process.cwd(), f))));
}, 60_000);
beforeEach(async () => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  mine.clear();
  account.current = null;
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory", "__centerMoneyMemory", "__handoverMemory", "__paymentsMemory", "__linkMemory"]) delete g[k];
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
  money = memoryMoneyStore()!;
  for (const id of [A, B]) center.orgs.get(id)!.billing = "balance";
  await fill("book", 5);
  setAudiobookSalePort(memoryAudiobookSale());
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(async () => {
  expect(await money.mismatches()).toBe(0);
  setAudiobookSalePort(null);
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const fill = (unit: BalanceUnit, n: number, org = A) => money.adjust(org, { id: randomUUID(), kind: "grant", unit, n, reason: "тест" }, team);
const left = async (unit: BalanceUnit, org = A) => (await money.balance(org)).find((x) => x.unit === unit)?.available ?? 0;
function login(org = A, role: MemberRole = "manager") {
  const accountId = randomUUID();
  desk.memberRows.push({ org_id: org, account_id: accountId, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  account.current = { accountId, fresh: true, service };
  return accountId;
}
const stories = () => (getFamilyStore() as MemoryFamilyStore).stories;
/** Книга центра; whole — записана целиком, все рассказы готовы */
async function book(o: { staff?: boolean; whole?: boolean; org?: string } = {}): Promise<string> {
  const made = await createBookIn(center, o.org ?? A, {
    family: { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Аврора Первая", name_ko: null, birth_year: 1940, birth_place: null } },
    origin: "kiosk",
    actor: { kind: "tablet" },
    show: { staff: o.staff ?? true, screen: false },
  });
  if (made.repeated) throw new Error("повтор");
  const id = made.family.id;
  if (o.whole) for (const i of spineFor(["general", "koryo", "kz"]).filter((x) => x.level === "must")) story(id, made.storyteller.id, i.questions[0]!, i.block);
  return id;
}
function story(family_id: string, storyteller_id: string, question_id: string, block: string) {
  const id = randomUUID();
  const text = "Это выдуманный рассказ для проверки, в нём никого настоящего нет. ".repeat(6);
  stories().set(id, { id, family_id, storyteller_id, question_id, parent_story_id: null, status: "ready", block, title: "Пример", text_ru: text, text_ko: text, created_at: new Date().toISOString() } as unknown as Story);
}

async function html(file: string, params: Record<string, string>, search: Record<string, string> = {}): Promise<string> {
  const { default: Page } = (await import(/* @vite-ignore */ path.join(process.cwd(), file))) as { default: (p: unknown) => ReactElement };
  const errors: string[] = [];
  try {
    const stream = await renderToReadableStream(createElement(Page as never, { params: Promise.resolve(params), searchParams: Promise.resolve(search) }), { onError: (e: unknown) => void errors.push(e instanceof Error ? e.message : "ошибка") });
    await stream.allReady;
    return errors[0] ?? (await new Response(stream).text());
  } catch (e) {
    return errors[0] ?? (e instanceof Error ? e.message : "ошибка");
  }
}
const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
};
const went = (run: Promise<void>) => run.then(() => "никуда", (e: Error) => e.message);
const take = (id: string, kind: string, over: Record<string, string> = {}) => went(takeExtraAction(form({ book: id, kind, ...over })));
const rights = async (id: string) => (await memoryPaymentsStore().entitlementsOf(id)).filter((e) => !e.revoked_at).map((e) => e.sku).sort();
const extra = (id: string, kind: string, r = "") => `→ /center/books/${id}/extras/${kind}?r=${r}`;
const family = (id: string) => (getFamilyStore() as MemoryFamilyStore).families.get(id)!;
const take1 = (id: string, owner: string) => mine.set(owner, [...(mine.get(owner) ?? []), id]);

describe("допы за счёт баланса", () => {
  it("аудиокнига: два нажатия сразу — одна единица; пока центр не проверил, диктор не читает; семье второй раз не продаём", async () => {
    login();
    await fill("audio", 2);
    const id = await book({ whole: true });
    const page = await html(EXTRA, { id, kind: "audio" });
    expect(page).toContain('data-left="2"');
    expect(page).not.toContain("₸");
    expect(await Promise.all([take(id, "audio"), take(id, "audio")])).toEqual([extra(id, "audio", "ok"), extra(id, "audio", "ok")]);
    expect(await take(id, "audio")).toBe(extra(id, "audio", "ok"));
    expect(await left("audio")).toBe(1);
    expect(await rights(id)).toEqual(["book.standard", "extra.audiobook"]);
    expect(center.events.filter((e) => e.action === "extra_taken")).toHaveLength(1);

    const f = { id, source: "family" as const, labs: [] as string[], book_langs: family(id).book_langs };
    const main = familyBookLangs(f)[0]!;
    await expect(buyAudiobook({ family: f, token: "t", kind: "base", lang: main, origin: "http://localhost" })).rejects.toMatchObject({ code: "already_owned" });
    expect(await memoryPaymentsStore().ordersOf(id)).toEqual([]);
  });

  it("язык: без согласия рассказчика не списываем; один язык — одна единица, он сразу в книге", async () => {
    login();
    await fill("lang", 2);
    const id = await book({ whole: true });
    const list = await html(EXTRA, { id, kind: "lang" });
    expect(list).toContain('data-testid="extra-lang-en"');
    expect(await html(EXTRA, { id, kind: "lang" }, { lang: "en" })).toContain('data-testid="extra-consent"');
    expect(await take(id, "lang", { lang: "en" })).toBe(`${extra(id, "lang", "agree")}&lang=en`);
    expect(await left("lang")).toBe(2);
    expect(await take(id, "lang", { lang: "en", agreed: "on" })).toBe(extra(id, "lang", "ok"));
    expect(await take(id, "lang", { lang: "en", agreed: "on" })).toBe(extra(id, "lang", "ok"));
    expect(await take(id, "lang", { lang: "xx", agreed: "on" })).toBe(extra(id, "lang", "closed"));
    expect(await left("lang")).toBe(1);
    expect(family(id).book_langs).toContain("en");
    expect(await rights(id)).toContain("extra.lang.en");
    // согласие не обещает того, чего нет: книгу в центре видит не только семья
    const said = (g.__langConsents as { family_id: string; text: string }[]).find((c) => c.family_id === id)!.text;
    expect(said).toMatch(/на корейский и английский\. Пока книга в центре, её видят только те, кому я это разрешил/);
    expect(said).not.toContain("только наша семья");
    // главы ушли на перевод: это не «мало рассказов»
    for (const s of stories().values()) if (s.family_id === id) (s as { status: string }).status = "translating";
    expect(await html(EXTRA, { id, kind: "lang" })).toContain("Сейчас переводим готовые главы");
    expect(await html(CARD, { id })).toMatch(/extra-link-lang" data-state="busy"/);
    expect(await take(id, "lang", { lang: "uk", agreed: "on" })).toBe(extra(id, "lang", "busy"));
    expect(await left("lang")).toBe(1);
    // семья после передачи: этот язык уже оплачен
    expect(await buyLang({ familyId: id, lang: "en", payer: { kind: "account", id: randomUUID() } } as never)).toMatchObject({ amountKzt: 0, repeated: true });
  });

  it("сказка: в начатой книге рано, в полной — единица и доступ; семья её не покупает заново", async () => {
    login();
    await fill("tale", 1);
    const early = await book();
    expect(await take(early, "tale")).toBe(extra(early, "tale", "early"));
    expect(await html(EXTRA, { id: early, kind: "tale" })).toContain('data-testid="extra-closed"');
    const id = await book({ whole: true });
    expect(await take(id, "tale")).toBe(extra(id, "tale", "ok"));
    expect(await left("tale")).toBe(0);
    const access = await getTaleAccess(id, "tale2");
    expect(access).toBeTruthy();
    expect((await buyTale2(id)).access!.id).toBe(access!.id);
    expect(await memoryPaymentsStore().ordersOf(id)).toEqual([]);
    expect(await html(EXTRA, { id, kind: "tale" })).toContain('data-testid="extra-tale"');
  });

  it("сбой после списания: право есть, повторное нажатие открывает без второй единицы", async () => {
    login();
    await fill("audio", 1);
    const id = await book({ whole: true });
    setAudiobookSalePort({ openPrimary: async () => Promise.reject(new Error("нет связи")), reopen: async () => Promise.reject(new Error("нет связи")) } as never);
    expect(await take(id, "audio")).toBe(extra(id, "audio", "again"));
    expect(await left("audio")).toBe(0);
    expect(await html(EXTRA, { id, kind: "audio" })).toContain("Уже списано с баланса");
    setAudiobookSalePort(memoryAudiobookSale());
    expect(await take(id, "audio")).toBe(extra(id, "audio", "ok"));
    expect(await left("audio")).toBe(0);
  });

  it("пустой баланс ведёт к покупке, сотрудник не тратит, чужой центр не видит", async () => {
    login();
    const id = await book({ whole: true });
    expect(await html(EXTRA, { id, kind: "audio" })).toContain('data-testid="extra-buy"');
    expect(await take(id, "audio")).toBe(extra(id, "audio", "empty"));
    await fill("audio", 1);
    login(A, "staff");
    const page = await html(EXTRA, { id, kind: "audio" });
    expect(page).not.toContain('data-testid="extra-go"');
    expect(await take(id, "audio")).toBe("→ /center");
    login(B);
    await fill("audio", 1, B);
    expect(await html(EXTRA, { id, kind: "audio" })).toBe("404");
    expect(await take(id, "audio")).toBe(extra(id, "audio", "closed"));
    expect([await left("audio"), await left("audio", B)]).toEqual([1, 1]);
    expect(await rights(id)).toEqual(["book.standard"]);
  });

  it("книга у семьи — допы центру закрыты и на странице, и действием; в карточке блока нет", async () => {
    login();
    await fill("audio", 1);
    const id = await book({ whole: true });
    const panel = await html(CARD, { id });
    for (const k of ["little", "tale", "audio", "lang"]) expect(panel, k).toContain(`data-testid="extra-link-${k}"`);
    expect(panel).not.toMatch(/data-testid="extra-link-copy"|\/account\/rod|соавтор/i);
    const row = [...center.rows.values()].find((r) => r.family_id === id)!;
    row.custody = "family";
    expect(await html(EXTRA, { id, kind: "audio" })).toContain('data-testid="extra-closed"');
    expect(await take(id, "audio")).toBe(extra(id, "audio", "closed"));
    expect(await left("audio")).toBe(1);
    expect(await html(CARD, { id })).not.toContain('data-testid="extras-panel"');
  });

  it("рассказчик не дал сотрудникам читать книгу: сказку, историю и аудио центр не делает, язык — можно", async () => {
    login();
    for (const u of ["audio", "tale", "lang"] as const) await fill(u, 1);
    const id = await book({ whole: true, staff: false });
    for (const kind of ["little", "tale", "audio"]) {
      const page = await html(EXTRA, { id, kind });
      expect(page, kind).toContain('data-testid="extra-closed"');
      expect(page, kind).not.toContain("Это выдуманный рассказ");
      if (kind !== "little") expect(await take(id, kind)).toBe(extra(id, kind, "closed"));
    }
    expect(await take(id, "lang", { lang: "en", agreed: "on" })).toBe(extra(id, "lang", "ok"));
  });

  it("история для самых маленьких — только в книге, записанной целиком, и только по кнопке", async () => {
    login();
    const early = await html(EXTRA, { id: await book(), kind: "little" });
    expect(early).toContain('data-testid="extra-closed"');
    const id = await book({ whole: true });
    const page = await html(EXTRA, { id, kind: "little" });
    expect(page).toContain('data-testid="extra-tale"');
    expect(await take(id, "little")).toBe("→ /center/books"); // за единицы не продаётся
  });

  it("озвучка: без четырёх отметок и чужая запись не начинаются", async () => {
    login();
    const id = await book({ whole: true });
    expect(await went(startNarrationAction(form({ book: id, id: randomUUID() })))).toBe(extra(id, "audio", "check"));
    const all = { ok_chapters: "on", ok_people: "on", ok_places: "on", ok_dates: "on" };
    expect(await went(startNarrationAction(form({ book: id, id: randomUUID(), ...all })))).toBe(extra(id, "audio", "closed"));
    login(A, "staff");
    expect(await went(startNarrationAction(form({ book: id, id: randomUUID(), ...all })))).toBe("→ /center");
  });
});

describe("#1859: «Повторить» и подпись сказки", () => {
  it("сборка сорвалась — руководитель повторяет её сам, единица та же; проверенную книгу второй раз не проверяет", async () => {
    login();
    await fill("audio", 1);
    const id = await book({ whole: true });
    await take(id, "audio");
    const add = async (track: "A" | "B", o: { confirmed_at?: string; error?: string } = {}) => {
      const { row } = await audiobookStore()!.ensure({ family_id: id, track, lang: "ru", status: "queued", voice: null, edition: null });
      await audiobookStore()!.update(id, row.id, { status: "failed", error: "synth:bad_output", ...o });
      return row.id;
    };
    const [a, b] = [await add("A"), await add("B", { confirmed_at: new Date().toISOString() })];
    const again = (row: string) => went(retryNarrationAction(form({ book: id, id: row })));
    const state = async (row: string) => (await audiobookStore()!.get(id, row))!.status;
    login(A, "staff");
    expect(await html(EXTRA, { id, kind: "audio" })).not.toContain('data-testid="extra-retry"');
    expect(await again(b)).toBe("→ /center");
    login(B);
    expect(await again(b)).toBe(extra(id, "audio", "closed"));
    login();
    expect((await html(EXTRA, { id, kind: "audio" })).match(/data-testid="extra-retry"/g)).toHaveLength(2);
    expect(await again(b)).toBe(extra(id, "audio", "retried"));
    expect(await again(b)).toBe(extra(id, "audio", "retried")); // второе нажатие
    expect(await again(a)).toBe(extra(id, "audio", "check")); // диктор без проверки не читает
    expect([await state(a), await state(b)]).toEqual(["awaiting_confirm", "queued"]);
    expect(await left("audio")).toBe(0);
    // после возврата денег повторять нечего
    await audiobookStore()!.update(id, b, { status: "failed", error: REFUNDED });
    expect(await again(b)).toBe(extra(id, "audio", "closed"));
    expect(await html(EXTRA, { id, kind: "audio" })).not.toContain('data-testid="extra-retry"');
  });

  it("в начатой книге сказка подписана «откроется, когда», в полной — «за доплату»", async () => {
    login();
    const state = async (id: string) => /data-testid="extra-link-tale" data-state="(\w+)"/.exec(await html(CARD, { id }))?.[1];
    expect(await state(await book())).toBe("early");
    expect(await state(await book({ whole: true }))).toBe("offer");
  });
});

describe("вторая книга из древа", () => {
  const person = (family_id: string, over: Partial<FamilyEntity> = {}) => {
    const e = { id: randomUUID(), family_id, kind: "person", name_ru: "Бронислав Выдуманный", relation: "брат", birth_year: 1938, source: "family", updated_at: "2026-12-01T00:00:00Z", ...over } as unknown as FamilyEntity;
    ((g.__entityMemory ??= new Map()) as Map<string, FamilyEntity>).set(e.id, e);
    return e.id;
  };
  const day = async () => (await import("@/lib/centers/elders")).centerDay(A);
  const start = async (id: string, who: string, over: Record<string, string> = {}) => went(startSecondAction(form({ book: id, person: who, name: "", phone: "", day: await day(), agreed: "on", ...over })));

  it("человек из древа → «Ждём сегодня» → своя книга, связанная с первой; баланс тронут только в конце", async () => {
    login();
    const id = await book();
    const who = person(id);
    const page = await html(SECOND, { id }, { person: who });
    expect(page).toContain("Бронислав Выдуманный");
    expect(page).toContain("Начнётся новая книга с баланса центра. На балансе: 4.");
    expect(await start(id, who)).toBe(`→ /center/books/${id}/second?r=ok`);
    expect(await start(id, who)).toContain("r=waiting");
    expect(await left("book")).toBe(4);
    const waits = await eldersForTablet(A);
    expect(waits).toMatchObject([{ name: "Бронислав Выдуманный", birthYear: 1938 }]);

    const made = await createBookIn(center, A, {
      family: { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Бронислав Выдуманный", name_ko: null, birth_year: 1938, birth_place: null } },
      origin: "kiosk",
      actor: { kind: "tablet" },
      elderId: waits[0]!.id,
    });
    if (made.repeated) throw new Error("повтор");
    expect(made.book).toMatchObject({ origin: "second", parent_person: who, show_staff: false, show_screen: false });
    expect(await left("book")).toBe(3);
    const first = [...center.rows.values()].find((r) => r.family_id === id)!;
    expect(await html(CARD, { id: made.family.id })).toContain(`Связана с книгой № ${first.number}`);
    expect(await html(CARD, { id })).toContain(`Связана с книгой № ${made.book.number}`);
    expect(await html(SECOND, { id })).toContain(`Уже есть книга № ${made.book.number}`);
    expect(await start(id, who)).toContain("r=has_book");
  });

  it("нельзя: пустой баланс, чужой человек, чужая книга, «нет» сотрудникам, книга у семьи", async () => {
    login();
    const id = await book();
    const who = person(id);
    expect(await start(id, randomUUID())).toContain("r=gone");
    expect(await start(id, person(await book({ org: B }).catch(() => randomUUID())))).toContain("r=gone");
    const shut = await book({ staff: false });
    expect(await start(shut, person(shut))).toContain("r=closed");
    expect(await html(SECOND, { id: shut })).toContain('data-why="staff"');
    await money.adjust(A, { id: randomUUID(), kind: "correct", unit: "book", n: -(await left("book")), reason: "тест" }, team);
    expect(await start(id, who)).toContain("r=empty");
    await fill("book", 1);
    [...center.rows.values()].find((r) => r.family_id === id)!.custody = "family";
    expect(await start(id, who)).toContain("r=closed");
    expect(await html(SECOND, { id })).toContain('data-why="family"');
    login(B);
    expect(await html(SECOND, { id })).toBe("404");
    expect(center.elders.size).toBe(0);
  });

  it("§10.1: книги центра не попадают в древо сотрудника и не связываются с его людьми", async () => {
    const accountId = login();
    const own = (await getFamilyStore().createFamily({ name: "Своя", gift_date: null, contact: null, photo: null, storyteller: { name: "Свой Рассказчик", name_ko: null, birth_year: 1950, birth_place: null } })).family.id;
    take1(own, accountId);
    const id = await book();
    const who = person(id);
    person(own, { name_ru: "Бронислав Выдуманный" }); // тот же человек по имени и году — всё равно не спрашиваем
    await start(id, who);
    const wait = (await eldersForTablet(A))[0]!;
    await createBookIn(center, A, { family: { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: wait.name, name_ko: null, birth_year: 1938, birth_place: null } }, origin: "kiosk", actor: { kind: "tablet" }, elderId: wait.id });
    const me = { accountId, service } as never;
    const mineOnly = JSON.stringify(await familyLinks(me));
    expect(mineOnly).toContain(own);
    expect(mineOnly).not.toContain(id);
    expect(await familyLayer(me, id)).toBeNull();
    const tree = JSON.stringify(await familyLayer(me, own));
    expect(tree).toContain(own);
    expect(tree).not.toContain(id);
    expect([...((g.__linkMemory as { rows: Map<string, unknown> } | undefined)?.rows.values() ?? [])]).toEqual([]);
  });
});
