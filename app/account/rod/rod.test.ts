// Р5в (флаг rod_v1): приглашение в Род целиком — страницы собираются в HTML, действия вызываются как формы. Сервер без базы
// (память процесса), семьи вымышленные. Главное — условие остановки волны 5 (ROD.md §15.4): ссылка и экраны до подтверждения не
// выдают ни имён, ни чья она; соавтор и читатель Рода не видят; ничего не меняется без владельца, «Понимаю» и свежего кода.
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined }),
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
/** Ф3: строка закрытого показа; null — её нет, вне Production открыто всем */
const show = vi.hoisted(() => ({ raw: null as string | null }));
vi.mock("@/lib/db/staff", async (orig) => ({ ...(await orig<typeof import("@/lib/db/staff")>()), platformStore: () => ({ getSetting: async () => show.raw }) }));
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

import { requestAction } from "@/app/rod/[token]/actions";
import LinkPage, { generateMetadata } from "@/app/rod/[token]/page";
import type { MyFamily } from "@/lib/auth/store";
import type { FamilyRole } from "@/lib/authz";
import { getFamilyStore } from "@/lib/db/access";
import type { MemoryRodStore } from "@/lib/db/rod/store";
import { rodService } from "@/lib/rod/service";
import type { TreeSource } from "@/lib/tree/build";
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { ownBook, personOf, withOwnIds } from "@/lib/tree/fixtures/two-books";
import type { FamilyEntity, FamilyRelation } from "@/lib/types";
import { shortName } from "./_lib/asker";
import { NOTICE } from "./_lib/server";
import { acceptWarningAction, confirmAction, createInviteAction, declineAction, revokeInviteAction } from "./actions";
import InvitePage from "./invite/page";
import RodPage from "./page";

const g = globalThis as unknown as {
  __entityMemory?: Map<string, FamilyEntity>;
  __treeMemory?: FamilyRelation[];
  __familyMemoryStore: { families: Map<string, unknown>; storytellers: Map<string, unknown> };
  __authMemory?: { members: { family_id: string; account_id: string; role: FamilyRole }[] };
  __rodMemory?: MemoryRodStore;
};

const titles = new Map<string, string>();
const people = new Map<string, { name: string | null; masked: string }>();
const members = () => g.__authMemory!.members;
const service = {
  myFamilies: async (id: string): Promise<MyFamily[]> =>
    members().filter((m) => m.account_id === id).map((m, i) => ({ family_id: m.family_id, name: titles.get(m.family_id)!, role: m.role, created_at: new Date(1_700_000_000_000 + i * 1000).toISOString() })),
  bookOwner: async (f: string) => members().find((m) => m.family_id === f && m.role === "owner")?.account_id ?? null,
  hasOwner: async (f: string) => members().some((m) => m.family_id === f && m.role === "owner"),
  role: async (f: string, id: string) => members().find((m) => m.family_id === f && m.account_id === id)?.role ?? null,
  displayName: async (id: string) => people.get(id)?.name ?? null,
  maskedEmail: async (id: string) => people.get(id)?.masked ?? null,
};

function seed(src: TreeSource, title: string, owner: FakeMe): string {
  const created_at = "2026-12-01T00:00:00Z";
  getFamilyStore();
  titles.set(src.familyId, title);
  g.__familyMemoryStore.families.set(src.familyId, { id: src.familyId, name: title, labs: [], source: "family", access_token: src.familyId.replaceAll("-", "").padStart(64, "a"), created_at, packs: [], book_langs: ["ru"] });
  for (const s of src.storytellers) g.__familyMemoryStore.storytellers.set(s.id, { spoken_langs: ["ru"], ...s, family_id: src.familyId, created_at });
  for (const e of src.entities) (g.__entityMemory ??= new Map()).set(e.id, { ...e, updated_at: created_at } as FamilyEntity);
  for (const r of src.relations) (g.__treeMemory ??= []).push({ ...r, id: crypto.randomUUID(), family_id: src.familyId, created_at } as FamilyRelation);
  members().push({ family_id: src.familyId, account_id: owner.accountId, role: "owner" });
  return src.familyId;
}
const account = (name: string | null, masked: string): FakeMe => {
  const me = { accountId: crypto.randomUUID(), fresh: true, service };
  people.set(me.accountId, { name, masked });
  return me;
};

/** Хозяйка ссылки — книга бабушки; гость — книга брата дедушки. Людей и названий хозяйки гость видеть не должен, и наоборот. */
let host: FakeMe;
let guest: FakeMe;
let hostBook: string;
let guestBook: string;
let anchor: string;
const HOST_SECRETS = /Бабушкина|Вера|Лоскутов|Кузьмич|Аграфена|Злата|Глеб|Хозяйкина|h…a@/;
const GUEST_PEOPLE = /Платон|Анфис|Пелаге|Лоскутов/;

const html = (el: unknown) => renderToStaticMarkup(el as ReactElement).replaceAll("&amp;", "&").replaceAll("<!-- -->", "");
const rodPage = async (sp: Record<string, string> = {}) => html(await RodPage({ searchParams: Promise.resolve(sp) }));
const invitePage = async (sp: Record<string, string>) => html(await InvitePage({ searchParams: Promise.resolve(sp) }));
const linkPage = async (token: string, sp: Record<string, string> = {}) => html(await LinkPage({ params: Promise.resolve({ token }), searchParams: Promise.resolve(sp) }));
const has = (page: string, id: string) => page.includes(`data-testid="${id}"`);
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
const as = (me: FakeMe | null) => void (auth.me = me);
const hostActor = () => ({ accountId: host.accountId, familyId: hostBook });

async function invited(): Promise<{ id: string; token: string }> {
  as(host);
  const to = await went(createInviteAction(form({ family: hostBook, person: anchor, ok: "1" })));
  const id = new URL(to, "http://x").searchParams.get("made")!;
  expect(id, to).toBeTruthy();
  const token = (await rodService()!.invites(hostActor())).find((v) => v.id === id)!.token;
  return { id, token };
}
async function requested(): Promise<string> {
  const { token } = await invited();
  as(guest);
  expect(await went(requestAction(form({ token, family: guestBook, ok: "1" })))).toBe("/account/rod?r=sent");
  return token;
}
const rodsOf = async (f: string) => (await rodService()!.forBook(f)).length;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-10T09:00:00Z") });
  vi.stubEnv("FLAGS_ON", "rod_v1,accounts_v1");
  g.__authMemory = { members: [] };
  g.__entityMemory?.clear();
  g.__treeMemory?.splice(0);
  delete g.__rodMemory;
  auth.service = service;
  show.raw = null;
  host = account("Хозяйкина Мария", "h…a@e2e.test");
  guest = account("Пётр Гостев", "g…t@e2e.test");
  hostBook = seed(ownBook("grandmother"), "Бабушкина книга", host);
  guestBook = seed(withOwnIds(brothersFamily("brother", "family"), 2), "Книга Платона", guest);
  anchor = personOf("grandmother", "husband");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("shortName — имя просящего для пригласившего", () => {
  it("первые буквы и инициал, целиком — никогда", () => {
    expect(shortName("Мария Петровна")).toBe("Мар… П.");
    expect(shortName("  мария  анна  петрова ")).toBe("мар… П.");
    expect(shortName("Мария")).toBe("Мар…");
    expect(shortName("Ия")).toBe("И…");
    expect(shortName("Ян Ли")).toBe("Я… Л.");
    expect(shortName("Я")).toBe("Я…");
    for (const empty of ["", "  ", "123", null, undefined]) expect(shortName(empty)).toBeNull();
    for (const name of ["Мария Петровна", "Мария", "Ия", "Аян Нурлан"]) expect(shortName(name)).not.toContain(name.split(" ")[0]);
  });
});

describe("флаг выключен — ничего нет", () => {
  it("страницы — 404, действия ничего не делают", async () => {
    const { token } = await invited();
    vi.stubEnv("FLAGS_ON", "accounts_v1");
    await expect(rodPage()).rejects.toThrow("NOT_FOUND");
    await expect(invitePage({ book: hostBook })).rejects.toThrow("NOT_FOUND");
    await expect(linkPage(token)).rejects.toThrow("NOT_FOUND");
    expect(await went(createInviteAction(form({ family: hostBook, person: anchor, ok: "1" })))).toBe("/account");
    as(guest);
    expect(await went(requestAction(form({ token, family: guestBook, ok: "1" })))).toBe("/account");
    vi.stubEnv("FLAGS_ON", "rod_v1,accounts_v1");
    expect(await rodService()!.invites(hostActor())).toHaveLength(1);
    expect(await rodService()!.requests(hostActor())).toEqual([]);
  });
});

describe("приглашение — три шага", () => {
  it("шаг 1: люди своей книги; шаг 2: предупреждение и «Понимаю»; шаг 3: ссылка на 14 дней", async () => {
    as(host);
    const one = await invitePage({ book: hostBook });
    expect(has(one, "rod-step-1")).toBe(true);
    expect(one).toContain(`value="${anchor}"`);
    expect(one).not.toMatch(/Платон/);
    const two = await invitePage({ book: hostBook, person: anchor, step: "2" });
    expect(has(two, "rod-step-2")).toBe(true);
    expect(has(two, "rod-warning")).toBe(true);
    expect(two).toMatch(/<input[^>]*name="ok"[^>]*required|<input[^>]*required[^>]*name="ok"/);
    const { id, token } = await invited();
    const three = await invitePage({ book: hostBook, made: id });
    expect(has(three, "rod-step-3")).toBe(true);
    expect(three).toContain(`/rod/${token}`);
    expect(three).toContain("24 января");
  });

  it("#1924: «Получить ссылку» дважды — одна ссылка; для другого предка тот же ключ даёт другую", async () => {
    as(host);
    const key = "7d3f2c1a-0b4e-4c5d-8e6f-1a2b3c4d5e6f";
    const press = (person = anchor) => went(createInviteAction(form({ family: hostBook, person, ok: "1", key })));
    const [one, two] = [await press(), await press()];
    expect(one).toMatch(/&made=/);
    expect(two).toBe(one);
    expect(await rodService()!.invites(hostActor())).toHaveLength(1);
    expect(await press(personOf("grandmother", "me"))).not.toBe(one);
    expect(await rodService()!.invites(hostActor())).toHaveLength(2);
    expect(await invitePage({ book: hostBook, person: anchor, step: "2" })).toMatch(/<input type="hidden" name="key"/);
  });

  it("без «Понимаю» ссылки нет", async () => {
    as(host);
    expect(await went(createInviteAction(form({ family: hostBook, person: anchor })))).toMatch(/step=2&r=ok$/);
    expect(await rodService()!.invites(hostActor())).toEqual([]);
  });

  it("без свежего кода: экран просит код, действие не проходит", async () => {
    host.fresh = false;
    as(host);
    const two = await invitePage({ book: hostBook, person: anchor, step: "2" });
    expect(has(two, "rod-reauth")).toBe(true);
    expect(has(two, "rod-get")).toBe(false);
    expect(await went(createInviteAction(form({ family: hostBook, person: anchor, ok: "1" })))).toMatch(/reauth=1#reauth$/);
    expect(await rodService()!.invites(hostActor())).toEqual([]);
  });

  it("человек не из своей книги — отказ", async () => {
    as(host);
    const alien = [...g.__entityMemory!.values()].find((e) => e.family_id === guestBook)!.id;
    expect(await went(createInviteAction(form({ family: hostBook, person: alien, ok: "1" })))).toMatch(/r=person$/);
    expect(await rodService()!.invites(hostActor())).toEqual([]);
  });

  it("соавтор и читатель: ни экранов, ни действий, ни упоминания", async () => {
    const { id } = await invited();
    for (const role of ["editor", "viewer"] as const) {
      const other = account("Со Автор", "x…y@e2e.test");
      members().push({ family_id: hostBook, account_id: other.accountId, role });
      as(other);
      const page = await rodPage();
      expect(has(page, "rod-none"), role).toBe(true);
      expect(page, role).not.toMatch(HOST_SECRETS);
      await expect(invitePage({ book: hostBook }), role).rejects.toThrow("NOT_FOUND");
      expect(await went(createInviteAction(form({ family: hostBook, person: anchor, ok: "1" }))), role).toMatch(/r=owner$/);
      expect(await went(revokeInviteAction(form({ family: hostBook, invite: id }))), role).toMatch(/r=owner$/);
    }
    expect(await rodService()!.invites(hostActor())).toHaveLength(1);
  });
});

describe("страница ссылки: ни имён, ни чья она", () => {
  it("действующая: гость, вошедший без книги и владелец книги не видят ничего о пригласившей семье", async () => {
    const { token } = await invited();
    const reader = account("Без Книги", "b…k@e2e.test");
    for (const [who, me, id] of [["гость", null, "rod-guest"], ["без книги", reader, "rod-guest"], ["владелец", guest, "rod-request"]] as const) {
      as(me);
      const page = await linkPage(token);
      expect(has(page, id), who).toBe(true);
      expect(page, who).not.toMatch(HOST_SECRETS);
      expect(page, who).not.toContain(hostBook);
      expect(page, who).not.toContain(anchor);
      expect(page, who).not.toContain(host.accountId);
    }
    as(null);
    expect(JSON.stringify(await generateMetadata())).not.toMatch(HOST_SECRETS);
  });

  it("чужая, отозванная, использованная, просроченная, кривая — один и тот же экран без данных", async () => {
    const revoked = await invited();
    expect(await went(revokeInviteAction(form({ family: hostBook, invite: revoked.id })))).toMatch(/r=revoked$/);
    const old = await invited();
    vi.setSystemTime(new Date("2027-01-24T09:00:01Z"));
    const used = await requested();
    as(null);
    const pages = await Promise.all([revoked.token, old.token, used, "f".repeat(64), "abc"].map((x) => linkPage(x)));
    expect(has(pages[0]!, "rod-gone")).toBe(true);
    expect(new Set(pages).size).toBe(1);
    expect(pages[0]).not.toMatch(HOST_SECRETS);
    expect(pages[0]).not.toMatch(/Платон|Гост/);
    // запрос по мёртвой ссылке не проходит и причины не называет
    as(guest);
    for (const token of [revoked.token, old.token, "f".repeat(64)]) expect(await went(requestAction(form({ token, family: guestBook, ok: "1" })))).toBe(`/rod/${token}?r=expired`);
  });

  it("своя ссылка — подсказка, а не запрос", async () => {
    const { token } = await invited();
    expect(has(await linkPage(token), "rod-own")).toBe(true);
  });

  it("«Продолжить» ведёт на старт книги с возвратом", async () => {
    const { token } = await invited();
    as(null);
    const page = await linkPage(token);
    expect(page).toContain(`/start?rod=${token}`);
    expect(page).toContain(`/login?next=${encodeURIComponent(`/rod/${token}`)}`);
  });
});

describe("запрос и «Да, это наши»", () => {
  it("без «Понимаю» и не за свою книгу запрос не уходит", async () => {
    const { token } = await invited();
    as(guest);
    expect(await went(requestAction(form({ token, family: guestBook })))).toBe(`/rod/${token}?r=ok`);
    expect(await went(requestAction(form({ token, family: hostBook, ok: "1" })))).toBe(`/rod/${token}?r=owner`);
    as(null);
    expect(await went(requestAction(form({ token, family: guestBook, ok: "1" })))).toMatch(/^\/login\?next=/);
    expect(await rodService()!.requests(hostActor())).toEqual([]);
  });

  it("пригласивший видит только книгу, имя сокращённо и почту маской; до ответа Рода нет", async () => {
    await requested();
    as(guest);
    const waits = await rodPage();
    expect(has(waits, "rod-waiting")).toBe(true);
    expect(waits).not.toMatch(HOST_SECRETS);
    as(host);
    const page = await rodPage();
    expect(has(page, "rod-ask")).toBe(true);
    expect(page).toContain("Книга Платона");
    expect(page).toContain("Пёт… Г.");
    expect(page).toContain("g…t@e2e.test");
    expect(page).not.toMatch(/Гостев|Пётр/);
    expect(page.replaceAll("Книга Платона", "")).not.toMatch(GUEST_PEOPLE);
    expect(await rodsOf(hostBook)).toBe(0);
  });

  it("«Да, это наши» — Род есть у обеих семей, о другой семье на экране — только число", async () => {
    await requested();
    as(host);
    expect(await went(confirmAction(form({ family: hostBook, guest: guestBook })))).toBe("/account/rod?r=confirmed");
    expect([await rodsOf(hostBook), await rodsOf(guestBook)]).toEqual([1, 1]);
    const mine = await rodPage();
    expect(mine).toMatch(/data-testid="rod-families"[^>]*data-count="2"/);
    expect(mine).not.toMatch(/Платон|Пёт…|g…t@/);
    as(guest);
    expect(await rodPage()).not.toMatch(HOST_SECRETS);
  });

  it("#1924: второе нажатие «Отправить запрос» и «Да, это наши» — тот же успех, Род и событие одни", async () => {
    const token = await requested();
    expect(await went(requestAction(form({ token, family: guestBook, ok: "1" })))).toBe("/account/rod?r=sent");
    expect(await rodService()!.requests(hostActor())).toHaveLength(1);
    as(host);
    const yes = () => went(confirmAction(form({ family: hostBook, guest: guestBook })));
    expect(await yes()).toBe("/account/rod?r=confirmed");
    expect(await yes()).toBe("/account/rod?r=confirmed");
    expect([await rodsOf(hostBook), await rodsOf(guestBook)]).toEqual([1, 1]);
    // семья, которой в Роде нет и которая не просилась, — по-прежнему «запроса нет»
    expect(await went(confirmAction(form({ family: hostBook, guest: "00000000-0000-4000-8000-000000000000" })))).not.toMatch(/r=confirmed/);
  });

  it("подтверждение — со свежим кодом и только владельцем", async () => {
    await requested();
    host.fresh = false;
    as(host);
    expect(await went(confirmAction(form({ family: hostBook, guest: guestBook })))).toBe("/account/rod?reauth=1#reauth");
    expect(has(await rodPage({ reauth: "1" }), "rod-reauth")).toBe(true);
    as(guest);
    expect(await went(confirmAction(form({ family: hostBook, guest: guestBook })))).toMatch(/r=owner$/);
    expect(await rodsOf(guestBook)).toBe(0);
  });

  it("«Не знаю этих людей» и просроченный запрос — Рода нет, карточки просящих нет", async () => {
    await requested();
    as(host);
    expect(await went(declineAction(form({ family: hostBook, guest: guestBook })))).toBe("/account/rod?r=declined");
    expect(has(await rodPage(), "rod-ask")).toBe(false);
    await requested();
    vi.setSystemTime(new Date("2027-01-25T09:00:00Z"));
    as(host);
    expect(await went(confirmAction(form({ family: hostBook, guest: guestBook })))).toMatch(/r=(expired|gone)$/);
    expect(has(await rodPage(), "rod-ask")).toBe(false);
    expect(await rodsOf(hostBook)).toBe(0);
  });

  it("повторное «Понимаю» — только с галочкой", async () => {
    await requested();
    as(guest);
    expect(await went(acceptWarningAction(form({ family: guestBook })))).toMatch(/r=ok$/);
    expect(await went(acceptWarningAction(form({ family: guestBook, ok: "1" })))).toMatch(/r=accepted$/);
  });

  it("неизвестный ?r= и чужой текст в адресе ничего не рисуют", async () => {
    as(host);
    for (const r of ["<b>", "constructor", "toString", "zzz"]) expect(has(await rodPage({ r }), "rod-notice")).toBe(false);
    for (const r of Object.keys(NOTICE)) expect(has(await rodPage({ r }), "rod-notice"), r).toBe(true);
  });
});

describe("Ф3: закрытый показ — Род только у семей из списка", () => {
  const list = (...who: FakeMe[]) => void (show.raw = JSON.stringify({ v: 1, centers: false, rod: false, aknc: false, accounts: who.map((m) => ({ id: m.accountId, at: "2026-12-25T00:00:00.000Z", by: "staff" })) }));

  it("чужой по живой ссылке видит «ссылка не работает», без имён; запрос не уходит — и когда убрали пригласившего", async () => {
    const { token } = await invited();
    const cases: [FakeMe[], FakeMe | null][] = [[[], guest], [[host], guest], [[host], null], [[guest], guest]];
    const pages: string[] = [];
    for (const [who, me] of cases) {
      list(...who);
      as(me);
      const page = await linkPage(token);
      expect(has(page, "rod-gone")).toBe(true);
      expect(page).not.toMatch(HOST_SECRETS);
      if (!who.includes(guest)) pages.push(page);
      expect(await went(requestAction(form({ token, family: guestBook, ok: "1" })))).not.toBe("/account/rod?r=sent");
    }
    expect(new Set(pages).size).toBe(1); // по экрану не понять, вошёл ли человек и чья это ссылка
    show.raw = null;
    expect(await rodService()!.requests(hostActor())).toEqual([]);
  });

  it("не из списка — ни страниц, ни действий; из списка — как обычно", async () => {
    list(guest);
    as(host);
    await expect(rodPage()).rejects.toThrow("NOT_FOUND");
    await expect(invitePage({ book: hostBook })).rejects.toThrow("NOT_FOUND");
    expect(await went(createInviteAction(form({ family: hostBook, person: anchor, ok: "1" })))).toBe("/account");
    list(host);
    expect((await invited()).token).toMatch(/^[0-9a-f]{64}$/);
  });

  it("обе семьи в списке — Род есть; убрали одну — у второй её больше нет; вернули — снова вместе", async () => {
    list(host, guest);
    await requested();
    as(host);
    list(host); // просящего убрали, пока запрос ждал
    const waiting = await rodPage();
    expect(has(waiting, "rod-ask")).toBe(false);
    expect(waiting).not.toMatch(/Платон|Пёт|g…t@/);
    expect(await went(confirmAction(form({ family: hostBook, guest: guestBook })))).toBe("/account/rod?r=gone");
    list(host, guest);
    expect(await went(confirmAction(form({ family: hostBook, guest: guestBook })))).toBe("/account/rod?r=confirmed");
    const books = async (f: string) => (await rodService()!.forBook(f)).flatMap((r) => r.members.map((m) => m.family_id)).sort();
    expect(await books(hostBook)).toEqual([hostBook, guestBook].sort());
    list(host);
    expect([await books(hostBook), await books(guestBook)]).toEqual([[hostBook], []]);
    list(host, guest);
    expect(await books(guestBook)).toEqual([hostBook, guestBook].sort());
  });
});
