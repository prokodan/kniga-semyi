// Ц2 (docs/v3/CENTERS.md §14.3, угрозы У1–У3 и У15): роль × страница × чужой центр. Страницы настоящие — рисуются целиком, ответы читаем как
// строку: кому раздел не положен, тому 404; чужой центр не виден ни словом; в админском режиме имён нет ни на странице, ни в ответе ручки.
// Память процесса, все имена выдуманы.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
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
const service = { role: async () => null, hasOwner: async () => false, bookOwner: async () => null, ownerNotice: async () => ({ masked: null }), displayName: async () => "Сотрудник", maskedEmail: async () => "с•••@example.test", emailHmacOf: async () => "h", booksOf: async () => [] };
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => account.current,
  accountsOn: () => true,
  googleOn: () => false,
  requestOrigin: () => "https://example.test",
  requireAccount: async () => account.current,
  authService: () => ({ ok: true, service }),
}));

import { ADMIN_COOKIE, makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { GET as summary } from "@/app/api/center/summary/route";
import { GET as volunteers, PATCH as volunteerPatch, POST as volunteerPost } from "@/app/api/center/volunteers/route";
import { CENTER_COOKIE, makeCenterToken } from "@/app/api/center/_lib/pin";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { pinStaffId } from "@/lib/authz/actor";
import type { Actor } from "@/lib/authz/types";
import { ORG_COOKIE, SUPPORT_COOKIE } from "@/lib/centers/cookies";
import { createBookIn } from "@/lib/centers/create";
import { AKNC } from "@/lib/centers/ids";
import { centerNav, settingsNav } from "@/lib/centers/nav";
import { centerNameIn } from "@/lib/centers/public-names";
import { makeSupportPass } from "@/lib/centers/support-token";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { staffStore } from "@/lib/db/staff";
import type { MemberRole } from "@/lib/types";

const AUTH = "roles-test-auth-pepper-0123456789abcdef";
const ENV = { FLAGS_ON: "centers_v1,design_v3,i18n_v1", ADMIN_PIN: "admin-pin-1", CENTER_PIN: "center-pin-2", KIOSK_PIN: "kiosk-pin-3", TOKEN_PEPPER: "roles-test-token-pepper-0123456789abcdef", AUTH_PEPPER: AUTH, ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const NAMES: Record<string, string[]> = { [A]: ["Семья Авроровых", "Аврора Первая", "Волонтёрова Альфа"], [B]: ["Семья Бетовых", "Бета Вторая", "Волонтёрова Бета"] };
let center: MemoryCenterStore;
let desk: MemoryDeskStore;
const ids: Record<string, { family: string; volunteer: string }> = {};

beforeAll(async () => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  for (const org of [A, B]) {
    const [family, elder, volunteer] = NAMES[org]!;
    const made = await createBookIn(memoryCenterStore()!, org, {
      family: { name: family!, gift_date: null, contact: null, photo: null, storyteller: { name: elder!, name_ko: null, birth_year: 1940, birth_place: "Выдуманный город" } },
      origin: "kiosk",
      actor: { kind: "tablet" },
      show: { staff: true, screen: true },
    });
    if (made.repeated) throw new Error("повтор");
    ids[org] = { family: made.family.id, volunteer: (await getKioskStore().addVolunteer(org, volunteer!)).id };
  }
});
beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  jar.clear();
  account.current = null;
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
  desk.memberRows.length = 0;
  for (const o of center.orgs.values()) o.status = "active";
  center.orgs.get(A)!.billing = "free";
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

function login(...of: [string, MemberRole][]) {
  const accountId = randomUUID();
  for (const [org_id, role] of of) desk.memberRows.push({ org_id, account_id: accountId, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  account.current = { accountId, fresh: true, service };
}
function support(orgId: string) {
  const admin = makeSessionToken(ENV.ADMIN_PIN);
  jar.set(ADMIN_COOKIE, admin);
  jar.set(SUPPORT_COOKIE, makeSupportPass(AUTH, orgId, pinStaffId(admin)));
}

type Page = (p: { params: Promise<Record<string, string>>; searchParams: Promise<Record<string, string>> }) => Promise<ReactElement> | ReactElement;

/** Страница целиком строкой; «404» и «→ адрес» — чем закончился вход. */
async function open(page: Page, params: Record<string, string> = {}): Promise<string> {
  const errors: string[] = [];
  try {
    const stream = await renderToReadableStream(createElement(page as never, { params: Promise.resolve(params), searchParams: Promise.resolve({}) }), {
      onError: (e: unknown) => void errors.push(e instanceof Error ? e.message : "ошибка"),
    });
    await stream.allReady;
    const html = await new Response(stream).text();
    return errors.length ? errors[0]! : html;
  } catch (e) {
    return errors[0] ?? (e instanceof Error ? e.message : "ошибка");
  }
}
const load = async (file: string): Promise<Page> => ((await import(/* @vite-ignore */ path.join(process.cwd(), file))) as { default: Page }).default;

/** Кому что открыто: m — руководитель, s — сотрудник, p — общий PIN АКНЦ, t — команда в админском режиме. */
const PAGES: Record<string, string> = {
  "app/center/page.tsx": "mspt",
  "app/center/setup/page.tsx": "mspt",
  "app/center/families/page.tsx": "pt", // Ц5: m и s — на новый список (MOVED)
  "app/center/example/page.tsx": "mspt",
  "app/center/books/page.tsx": "ms",
  "app/center/books/[id]/page.tsx": "ms",
  "app/center/books/[id]/handover/page.tsx": "ms",
  "app/center/books/[id]/erase/page.tsx": "m",
  "app/center/books/[id]/second/page.tsx": "ms",
  "app/center/elders/page.tsx": "ms",
  "app/center/archive/page.tsx": "msp",
  "app/center/volunteers/page.tsx": "mspt",
  "app/center/tablets/page.tsx": "mt",
  "app/center/links/page.tsx": "m",
  "app/center/balance/buy/page.tsx": "m",
  "app/center/balance/page.tsx": "m",
  "app/center/print/page.tsx": "m",
  "app/center/print/new/page.tsx": "m",
  "app/center/stats/page.tsx": "mst",
  "app/center/help/page.tsx": "ms",
  "app/center/settings/page.tsx": "mt",
  "app/center/settings/brand/page.tsx": "mt",
  "app/center/settings/people/page.tsx": "m", // А2 (#1870): команде — только суперадмину, отдельный тест ниже
  "app/center/settings/log/page.tsx": "m",
  "app/center/settings/leave/page.tsx": "m",
};
/** Прежний адрес раздела: эту роль он ведёт на новый. */
const MOVED: Record<string, { who: string; to: string }> = { "app/center/families/page.tsx": { who: "ms", to: "/center/books" } };
const EXTRAS = "app/center/books/[id]/extras/[kind]/page.tsx";
/** Своя проверка: приглашение открывают по ссылке, древо и допы (Ц9) — отдельные тесты ниже, обращение — app/center/help/flow.test.ts (Ц8). */
const LOGIN = "app/center/aknc/page.tsx"; // А2: вход по общему коду АКНЦ — отдельный адрес, тест ниже
const OWN = [LOGIN, "app/center/join/[token]/page.tsx", "app/center/tree/[familyId]/page.tsx", "app/center/help/[id]/page.tsx", EXTRAS];

const files = (dir: string, name: string): string[] =>
  readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`, name) : e.name === name ? [`${dir}/${e.name}`] : []));

it("каждая страница кабинета — в таблице прав", () => {
  expect(files("app/center", "page.tsx").sort()).toEqual([...Object.keys(PAGES), ...OWN].sort());
});

it("центр закрывается 90 дней: украденный планшет руководитель и команда отключают, новый не подключить (У4)", async () => {
  const page = await load("app/center/tablets/page.tsx");
  const { addTabletAction, revokeTabletAction } = await import("@/app/center/tablets/actions");
  const { memoryTabletStore } = await import("@/lib/db/centers/kiosk");
  const kiosk = memoryTabletStore()!;
  const lost = async () => {
    const hash = randomUUID();
    await kiosk.addTabletCode(A, { codeHmac: hash, name: "Планшет у входа", createdBy: null, expiresAt: new Date(Date.now() + 60_000).toISOString(), actor: { kind: "manager", ref: null } });
    return (await kiosk.pair(hash, randomUUID(), new Date()))!.tabletId;
  };
  const two = [await lost(), await lost()];
  center.orgs.get(A)!.status = "leaving";
  for (const [i, enter] of [() => login([A, "manager"]), () => support(A)].entries()) {
    account.current = null;
    enter();
    const html = await open(page);
    expect(html).toContain(`data-tablet="${two[i]}"`);
    expect(html).not.toContain('name="name"');
    expect(await addTabletAction({}, new FormData())).toEqual({ error: true });
    const fd = new FormData();
    fd.set("id", two[i]!);
    await expect(revokeTabletAction(fd)).rejects.toThrow("→ /center/tablets");
    expect((await kiosk.tablets(A)).find((x) => x.id === two[i])?.revokedAt).toBeTruthy();
  }
});

it("меню и настройки ведут только туда, куда эту роль пускают", () => {
  const ACTORS: Record<string, Actor> = {
    m: { kind: "center", orgId: A, role: "org_manager", via: "account", accountId: "m", fresh: false },
    s: { kind: "center", orgId: A, role: "org_staff", via: "account", accountId: "s", fresh: false },
    p: { kind: "center", orgId: AKNC, role: "org_admin", via: "pin" },
    t: { kind: "center", orgId: A, role: "org_support", via: "support", supportId: "t" },
  };
  for (const [who, actor] of Object.entries(ACTORS)) {
    const org = center.orgs.get(who === "p" ? AKNC : A)!;
    const links = [...centerNav(actor, org), ...settingsNav(actor, org)].map((i) => `app${i.href}/page.tsx`);
    expect(links.length, who).toBeGreaterThan(3);
    expect(links.filter((f) => !PAGES[f]?.includes(who)), who).toEqual([]);
  }
});

describe("роль × страница", () => {
  const WHO: Record<string, () => string> = {
    m: () => (login([A, "manager"]), A),
    s: () => (login([A, "staff"]), A),
    p: () => (jar.set(CENTER_COOKIE, makeCenterToken(ENV.CENTER_PIN)), AKNC),
    t: () => (support(A), A),
  };
  it.each(Object.entries(PAGES))("%s", async (file, roles) => {
    const page = await load(file);
    if (file === "app/center/balance/buy/page.tsx") center.orgs.get(A)!.billing = "balance"; // Ц7: бесплатному центру покупать нечего
    // не вошёл: на /center — вход, остальное ведёт туда же
    const outside = await open(page, { id: ids[A]!.family });
    if (file === "app/center/page.tsx") expect(outside).toContain("auth-email");
    else expect(outside).toBe("→ /center");
    for (const [who, enter] of Object.entries(WHO)) {
      jar.clear();
      account.current = null;
      desk.memberRows.length = 0;
      enter();
      const html = await open(page, { id: ids[A]!.family });
      if (MOVED[file]?.who.includes(who)) expect(html, who).toBe(`→ ${MOVED[file].to}`);
      else if (!roles.includes(who)) expect(html, who).toBe("404");
      else expect(html, who).toContain("<h1");
      // ни одного имени другого центра; команде и общему PIN не видно и имён этого
      for (const name of NAMES[B]!) expect(html, `${who}: ${name}`).not.toContain(name);
      if (who === "t" || who === "p") for (const name of NAMES[A]!) expect(html, `${who}: ${name}`).not.toContain(name);
    }
  }, 30_000);

  it("А2 (#1870): «Сотрудники» и журнал в админском режиме — суперадмину по коду с почты; почт центра он не видит", async () => {
    vi.stubEnv("FLAGS_ON", `${ENV.FLAGS_ON},staff_v1`);
    const people = await load("app/center/settings/people/page.tsx");
    const log = await load("app/center/settings/log/page.tsx");
    login([A, "manager"]);
    const as = async (role: "superadmin" | "support", fresh: boolean) => {
      const row = await staffStore()!.upsertStaff({ email_hmac: "h", email_enc: "enc", role, by: "test", at: new Date().toISOString() });
      account.current = { accountId: randomUUID(), fresh, service };
      jar.set(SUPPORT_COOKIE, makeSupportPass(AUTH, A, row.id));
      return [await open(people), await open(log)] as const;
    };
    expect(await as("support", true)).toEqual(["404", "404"]);
    const [stale, journal] = await as("superadmin", false);
    expect(stale).toContain("people-reauth");
    expect(stale).not.toContain("people-invite");
    expect(journal).toContain("<h1");
    const [fresh] = await as("superadmin", true);
    expect(fresh).toContain("people-invite");
    expect(fresh).not.toContain("@example.test");
  }, 30_000);

  it("допы книги (Ц9): руководитель и сотрудник видят свою книгу, остальным — 404", async () => {
    vi.stubEnv("FLAGS_ON", `${ENV.FLAGS_ON},payments_v2,audiobook_v1,lang_kk,lang_change,tales_v2,book_any_lang`);
    const page = await load(EXTRAS);
    for (const kind of ["little", "tale", "audio", "lang", "copy", "x"])
      for (const [who, enter] of Object.entries(WHO)) {
        jar.clear();
        account.current = null;
        desk.memberRows.length = 0;
        enter();
        const html = await open(page, { id: ids[A]!.family, kind });
        const seen = "ms".includes(who) && ["little", "tale", "audio", "lang"].includes(kind);
        if (seen) expect(html, `${who} ${kind}`).toContain("<h1");
        else expect(html, `${who} ${kind}`).toBe("404");
        expect(await open(page, { id: ids[B]!.family, kind }), `${who} чужая`).toBe("404");
      }
  }, 30_000);

  it("флаг выключен: новых страниц нет, прежние открываются по общему PIN", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    jar.set(CENTER_COOKIE, makeCenterToken(ENV.CENTER_PIN));
    const old = ["app/center/page.tsx", "app/center/families/page.tsx", "app/center/archive/page.tsx", "app/center/volunteers/page.tsx"];
    for (const file of Object.keys(PAGES)) {
      const html = await open(await load(file), { id: "x" });
      if (old.includes(file)) expect(html, file).toContain("<h1");
      else expect(html, file).toBe("404");
    }
  }, 30_000);
});

describe("А2: общий код АКНЦ — только по отдельному адресу", () => {
  const home = () => load("app/center/page.tsx");
  const byCode = () => load(LOGIN);

  it("на /center про общий код и АКНЦ ни слова: ни гостю, ни вошедшему; вошедшему без центра — «Подключить центр»", async () => {
    const guest = await open(await home());
    expect(guest).toContain("auth-email");
    account.current = { accountId: randomUUID(), fresh: true, service };
    const mine = await open(await home());
    for (const html of [guest, mine]) expect(html).not.toMatch(/center-pin|общему коду|АКНЦ|PIN центра/);
    expect(mine).toContain('data-testid="center-none"');
    expect(mine).toMatch(/<a[^>]*href="\/centers\/start"[^>]*>Подключить центр/);
  });

  it("по адресу АКНЦ — форма кода; вошли по коду или почтой — сразу кабинет", async () => {
    const page = await byCode();
    const html = await open(page);
    expect(html).toContain("PIN центра");
    expect(html).toMatch(/noindex|Войти/);
    // #2144: до кода — без названия: страницу может открыть любой
    expect(html).toContain("Войти по общему коду центра");
    expect(centerNameIn(html.replaceAll("/center/aknc", ""))).toBeNull();
    jar.set(CENTER_COOKIE, makeCenterToken(ENV.CENTER_PIN));
    expect(await open(page)).toBe("→ /center");
    expect(await open(await home())).toContain("<h1");
    jar.clear();
    login([A, "staff"]);
    expect(await open(page)).toBe("→ /center");
  });

  it("код не задан или команда его выключила — обычный вход", async () => {
    center.orgs.get(AKNC)!.pin_login = false;
    expect(await open(await byCode())).toBe("→ /center");
    center.orgs.get(AKNC)!.pin_login = true;
    vi.stubEnv("CENTER_PIN", "");
    expect(await open(await byCode())).toBe("→ /center");
  });

  it("флаг выключен: /center — прежняя форма кода, новый адрес ведёт на неё: его можно раздать заранее", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    expect(await open(await home())).toContain("PIN центра");
    expect(await open(await byCode())).toBe("→ /center");
  });

  it("Ф0: до входа названия центра на экране нет, после кода — есть, как раньше", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const { generateMetadata } = (await import("@/app/center/page")) as { generateMetadata: () => Promise<{ title?: unknown }> };
    const guest = await open(await home());
    expect(guest).toContain("PIN центра");
    expect(centerNameIn(guest)).toBeNull();
    expect((await generateMetadata()).title).toBe("Кабинет центра · Книга семьи");
    jar.set(CENTER_COOKIE, makeCenterToken(ENV.CENTER_PIN));
    expect(await open(await home())).toContain("АКНЦ");
    expect((await generateMetadata()).title).toBe("Кабинет АКНЦ · Книга семьи");
  });
});

describe("свой центр — только из входа", () => {
  const books = () => load("app/center/books/page.tsx");

  it("подмена ks_org на чужой центр ничего не открывает", async () => {
    login([A, "manager"]);
    for (const foreign of [B, AKNC, "нет-такого"]) {
      jar.set(ORG_COOKIE, foreign);
      const html = await open(await books());
      expect(html).toContain(NAMES[A]![1]);
      for (const name of NAMES[B]!) expect(html).not.toContain(name);
      const json = await (await summary(new Request("http://x/api/center/summary"))).text();
      for (const name of NAMES[B]!) expect(json).not.toContain(name);
    }
  });

  it("сняли сотрудника — следующий запрос уже без доступа: и страница, и ручка", async () => {
    login([A, "staff"]);
    expect(await open(await books())).toContain(NAMES[A]![1]);
    desk.memberRows[0]!.removed_at = new Date().toISOString();
    expect(await open(await books())).toBe("→ /center");
    expect((await volunteers()).status).toBe(401);
  });

  it("древо и книга чужого центра — 404", async () => {
    const tree = await load("app/center/tree/[familyId]/page.tsx");
    const card = await load("app/center/books/[id]/page.tsx");
    login([A, "manager"]);
    expect(await open(card, { id: ids[A]!.family })).toContain(NAMES[A]![1]);
    for (const id of [ids[B]!.family, randomUUID(), "нет-такой"]) expect(await open(card, { id })).toBe("404");
    expect(await open(tree, { familyId: ids[B]!.family })).toBe("404");
    support(A);
    expect(await open(tree, { familyId: ids[A]!.family })).toBe("404");
  });

  it("центр закрыт или ещё на проверке — книг и имён нет", async () => {
    login([A, "manager"]);
    for (const status of ["draft", "review", "closed", "declined"] as const) {
      center.orgs.get(A)!.status = status;
      for (const file of ["app/center/families/page.tsx", "app/center/archive/page.tsx", "app/center/page.tsx"]) {
        const html = await open(await load(file));
        for (const name of NAMES[A]!) expect(html, `${status} ${file}`).not.toContain(name);
      }
    }
  });
});

describe("ручки кабинета", () => {
  const call = (body: unknown) => new Request("http://x/api/center/volunteers", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

  it("чужой волонтёр — 404, как несуществующий; у центра B ничего не изменилось", async () => {
    login([A, "manager"]);
    const r = await volunteerPatch(call({ id: ids[B]!.volunteer, active: false }));
    expect(r.status).toBe(404);
    expect((await getKioskStore().listVolunteers(B)).map((v) => v.id)).toContain(ids[B]!.volunteer);
  });

  it("админский режим: снимок ответов — номера вместо имён", async () => {
    support(A);
    const list = (await (await volunteers()).json()) as { volunteers: { name: string }[] };
    expect(list.volunteers.map((v) => v.name)).toEqual(["Волонтёр 1"]);
    const text = await (await summary(new Request("http://x/api/center/summary"))).text();
    for (const name of [...NAMES[A]!, ...NAMES[B]!, "Выдуманный город", "1940"]) expect(text).not.toContain(name);
    expect(text).toContain("Книга №");
    const patched = (await (await volunteerPatch(call({ id: ids[A]!.volunteer, active: true }))).json()) as { volunteer: object };
    expect(patched.volunteer).toEqual({ id: ids[A]!.volunteer });
  });

  it("журнал не записался — действия нет", async () => {
    login([A, "manager"]);
    vi.spyOn(desk, "log").mockRejectedValue(new Error("журнал недоступен"));
    expect((await volunteerPost(call({ name: "Новенькая Гамма" }))).status).toBe(500);
    expect((await getKioskStore().listVolunteers(A)).map((v) => v.name)).not.toContain("Новенькая Гамма");
  });

  it("сторож: каждая правка в ручках кабинета сначала пишет журнал", () => {
    const EXEMPT = ["app/api/center/login/route.ts", "app/api/center/logout/route.ts"]; // вход и выход по общему PIN: до входа центра нет
    const writes = files("app/api/center", "route.ts").filter((f) => /export async function (POST|PATCH|PUT|DELETE)/.test(readFileSync(f, "utf8")));
    const silent = writes.filter((f) => !EXEMPT.includes(f) && !/\b(auditCenter|orgAudit)\(/.test(readFileSync(f, "utf8")));
    expect(silent).toEqual([]);
    expect(writes.length).toBeGreaterThan(EXEMPT.length);
  });
});
