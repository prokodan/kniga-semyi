// Ф-контроль: закрытый показ глазами постороннего. Каждая страница, ручка и действие центров вызываются по-настоящему — гостем,
// чужим аккаунтом, руководителем, которого убрали из списка, и планшетом его центра. Входы берём с диска: новый попадёт сюда сам.
// Никто не должен увидеть имя, название центра или рассказ и ничего не должен поменять. Память процесса, имена вымышлены.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { inspect } from "node:util";
import { createElement } from "react";
import { renderToReadableStream } from "react-dom/server.edge";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    has: (name: string) => jar.has(name),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined, unstable_cache: (f: unknown) => f }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("404");
  },
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
  permanentRedirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
  usePathname: () => "/center",
  useRouter: () => ({ push() {}, refresh() {}, replace() {}, prefetch() {}, back() {} }),
  useSearchParams: () => new URLSearchParams(),
}));
const box = vi.hoisted(() => ({ raw: null as string | null, account: null as { accountId: string; fresh: boolean; service: unknown } | null }));
const service = {
  role: async () => null,
  hasOwner: async () => false,
  bookOwner: async () => null,
  ownerNotice: async () => ({ masked: null }),
  displayName: async () => "Гость",
  maskedEmail: async () => "г•••@example.test",
  emailHmacOf: async () => "h:guest",
  maskStaffEmail: () => "н•••@example.test",
  staffEmail: (e: string) => ({ emailHmac: `h:${e}`, emailEnc: "v1.x" }),
  booksOf: async () => [],
};
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => box.account,
  accountsOn: () => true,
  googleOn: () => false,
  requestOrigin: () => "https://example.test",
  requireAccount: async () => box.account,
  authService: () => ({ ok: true, service }),
}));
vi.mock("@/lib/db/staff", async (real) => ({ ...(await real<object>()), platformStore: () => ({ getSetting: async () => box.raw }) }));

import { GET as summary } from "@/app/api/center/summary/route";
import { GET as pulse } from "@/app/api/kiosk/tablet/route";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { ORG_COOKIE, TABLET_COOKIE } from "@/lib/centers/cookies";
import { createBookIn } from "@/lib/centers/create";
import { createHandover } from "@/lib/centers/handover";
import { linkPath, openCommunityLink } from "@/lib/centers/links";
import { inviteMember } from "@/lib/centers/people";
import { memoryCenterStore } from "@/lib/db/centers";
import { memoryDeskStore, requireDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A } from "@/lib/db/centers/example";
import { hashToken } from "@/lib/db/token-core";

const PEPPER = "outsider-test-pepper-0123456789abcdef";
const ENV = { FLAGS_ON: "*", VERCEL_ENV: "", ADMIN_PIN: "", CENTER_PIN: "center-pin-2", KIOSK_PIN: "kiosk-pin-3", TOKEN_PEPPER: PEPPER, AUTH_PEPPER: "outsider-test-auth-pepper-0123456789ab", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "", CRON_SECRET: "", TELEGRAM_BOT_TOKEN: "", MAIL_MODE: "dev" };
const CENTER = "Дом Аврориных";
const SECRETS = ["Авроровых", "Аврора Первая", "Волонтёрова", CENTER, "Аврорин переулок"];
const boss = { kind: "manager" as const, ref: "acc" };
const manager = randomUUID();
const tabletSecret = randomUUID();
const at = { family: "", orgBook: "", volunteer: "", tablet: "", take: "", community: "", gift: randomUUID().replaceAll("-", "").repeat(2), invite: "" };

/** Центры показаны только этим аккаунтам. */
const show = (accounts: string[]) => void (box.raw = JSON.stringify({ v: 1, centers: false, rod: false, aknc: false, accounts: accounts.map((id) => ({ id, at: "x", by: "y" })) }));

/** Кто пришёл. У каждого чужого в cookie уже лежит выбранный центр: подделать её может любой. */
const WHO: Record<string, () => void> = {
  "гость без входа": () => undefined,
  "чужой аккаунт": () => void (box.account = { accountId: randomUUID(), fresh: true, service }),
  "руководитель, которого убрали из списка": () => void (box.account = { accountId: manager, fresh: true, service }),
  "планшет его центра с открытым днём": () => void jar.set(TABLET_COOKIE, tabletSecret),
};
function come(who: string) {
  jar.clear();
  jar.set(ORG_COOKIE, A);
  box.account = null;
  WHO[who]!();
}

const files = (dir: string, name: RegExp): string[] =>
  readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(`${dir}/${e.name}`, name) : name.test(e.name) ? [`${dir}/${e.name}`] : []));
const load = async (file: string) => (await import(/* @vite-ignore */ path.join(process.cwd(), file))) as Record<string, unknown>;
const DIRS = ["app/center", "app/kiosk", "app/take", "app/gift", "app/community", "app/(centers)/centers/start", "app/account/center-access", "app/account/enter"];
const PAGES = DIRS.flatMap((d) => files(d, /^page\.tsx$/));
const ROUTES = [...files("app/api/center", /^route\.ts$/), ...files("app/api/kiosk", /^route\.ts$/), ...files("app/kiosk", /^route\.ts$/)];
const ACTIONS = [...DIRS, "components/center", "components/kiosk"].flatMap((d) => files(d, /^(?!.*\.test\.).*\.tsx?$/)).filter((f) => /^"use server"/m.test(readFileSync(path.join(process.cwd(), f), "utf8")));

const token = (file: string) => (file.includes("/gift/") ? at.gift : file.includes("/community/") ? at.community : file.includes("/join/") ? at.invite : at.take);
const params = (file: string) => Promise.resolve({ id: at.family, familyId: at.family, kind: "narration", token: token(file), path: ["sessions"] });

/** Данные центров целиком — чтобы увидеть, что посторонний ничего не поменял. */
const stores = () =>
  inspect(
    ["__centerMemory", "__deskMemory", "__handoverMemory", "__centerBooksMemory", "__familyMemoryStore"].map((k) => (globalThis as Record<string, unknown>)[k]),
    { depth: 12, maxArrayLength: null, maxStringLength: null, sorted: true },
  );
const leaks = (text: string) => SECRETS.filter((s) => text.includes(s));
/** Отказ, а не поломка: 404, переход, отказ прав. Любая другая ошибка — тест ничего не проверил. */
const refusal = (e: unknown) => e instanceof Error && (e.message === "404" || e.message.startsWith("→ ") || /^(Authz|Access|CenterAuth|KioskAuth)Error$/.test(e.constructor.name));

beforeAll(async () => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  const center = memoryCenterStore()!;
  const org = center.orgs.get(A)!;
  Object.assign(org, { name: CENTER, status: "active", billing: "free" });
  const made = await createBookIn(center, A, {
    family: { name: "Семья Авроровых", gift_date: null, contact: null, photo: null, storyteller: { name: "Аврора Первая", name_ko: null, birth_year: 1940, birth_place: "Аврорин переулок" } },
    origin: "kiosk",
    actor: boss,
    show: { staff: true, screen: true },
  });
  if (made.repeated) throw new Error("повтор");
  at.family = made.family.id;
  at.volunteer = (await getKioskStore().addVolunteer(A, "Волонтёрова Альфа")).id;
  const desk = memoryDeskStore()!;
  desk.memberRows.push({ org_id: A, account_id: manager, role: "manager", title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  const closesAt = new Date(Date.now() + 3_600_000).toISOString();
  const day = { id: randomUUID(), volunteerId: at.volunteer, closesAt, closedAt: null as string | null, volunteer: { orgId: A, active: true } };
  at.tablet = randomUUID();
  desk.tablets.push({ id: at.tablet, org_id: A, name: "Зал", mode: "work", day_id: day.id, family_id: at.family, bad_codes: 0, paused_until: null, paired_by: null, paired_at: closesAt, last_seen_at: null, revoked_at: null, token_hash: hashToken(tabletSecret, PEPPER) });
  desk.days.set(day.id, day);

  show([manager]);
  const take = await createHandover({ orgId: A, kind: "link", familyIds: [at.family], by: null, actor: boss });
  if (!take.ok) throw new Error(take.error);
  at.take = take.path.split("/").at(-1)!;
  const link = randomUUID();
  await openCommunityLink(A, { id: link, by: null }, boss);
  at.community = linkPath("community", link)!.split("/").at(-1)!;
  await inviteMember(
    { store: requireDeskStore(), service: { ...service, emailHmacOf: async () => null }, mail: async (_to: string, p: { url: string }) => ((at.invite = p.url.split("/").at(-1)!), { shown: false }) } as unknown as Parameters<typeof inviteMember>[0],
    { org, email: "new@example.test", role: "staff", lang: "ru", origin: "https://example.test", by: manager, actor: boss },
  );
  await Promise.all([...PAGES, ...ROUTES, ...ACTIONS].map(load)); // первая загрузка страниц — до часов теста
}, 120_000);
beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  show([]);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

it("проверка не пустая: из списка — видно, убрали — тот же кабинет и тот же планшет закрыты следующим запросом", async () => {
  expect([PAGES.length, ROUTES.length, ACTIONS.length].map((n) => n > 15)).toEqual([true, true, true]);
  for (const v of [at.family, at.take, at.community, at.invite]) expect(v).toBeTruthy();
  const get = async (route: (req: Request) => Promise<Response>) => {
    const r = await route(new Request("https://example.test/"));
    return { status: r.status, text: await r.text() };
  };
  show([manager]);
  come("руководитель, которого убрали из списка");
  const cabinet = await get(summary);
  expect(cabinet.status).toBe(200);
  expect(leaks(cabinet.text)).not.toEqual([]);
  show([]);
  expect((await get(summary)).status).toBe(401);
  show([manager]);
  come("планшет его центра с открытым днём");
  expect((await get(pulse)).status).toBe(200);
  show([]);
  expect((await get(pulse)).status).toBe(401);
});

describe.each(Object.keys(WHO))("%s", (who) => {
  it("страницы: 404, переход или вход — без имён и названия центра", async () => {
    const seen: string[] = [];
    for (const file of PAGES) {
      come(who);
      const errors: unknown[] = [];
      let html = "";
      try {
        const stream = await renderToReadableStream(createElement((await load(file)).default as never, { params: params(file), searchParams: Promise.resolve({}) }), { onError: (e: unknown) => void errors.push(e) });
        await stream.allReady;
        html = await new Response(stream).text();
      } catch (e) {
        if (!errors.includes(e)) errors.push(e);
      }
      const broken = errors.filter((e) => !refusal(e));
      if (broken.length) seen.push(`${file}: сломалась — ${broken[0] instanceof Error ? broken[0].message.slice(0, 160) : "ошибка"}`);
      const said = html + errors.map((e) => (e instanceof Error ? e.message : "")).join(" ");
      if (leaks(said).length) seen.push(`${file}: ${leaks(said).join(", ")}`);
    }
    expect(seen).toEqual([]);
  }, 60_000);

  it("ручки: отказ на любой метод, ни имени в ответе, ни следа в данных", async () => {
    /** Открыты всем нарочно: выход только стирает cookie. */
    const free = ["app/api/center/logout/route.ts", "app/api/kiosk/logout/route.ts"];
    const seen: string[] = [];
    const before = stores();
    for (const file of ROUTES) {
      const mod = await load(file);
      for (const method of ["GET", "POST", "PATCH", "PUT", "DELETE"]) {
        const run = mod[method] as ((req: Request, ctx: unknown) => Promise<Response>) | undefined;
        if (!run) continue;
        come(who);
        const body = JSON.stringify({ pin: "0000", code: "0000", id: at.volunteer, active: false, name: "Чужой", book: at.family, mode: "show", consent: true, familyId: at.family });
        const req = new Request(`https://example.test/${file}`, { method, headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.7", "x-family-token": at.family }, ...(method === "GET" ? {} : { body }) });
        try {
          const r = await run(req, { params: params(file) });
          const text = await r.text();
          if (!free.includes(file) && (r.status < 300 || r.status >= 500)) seen.push(`${method} ${file}: ${r.status}`);
          if (leaks(text + (r.headers.get("location") ?? "")).length) seen.push(`${method} ${file}: ${leaks(text).join(", ")}`);
        } catch (e) {
          if (!refusal(e)) seen.push(`${method} ${file}: сломалась — ${e instanceof Error ? e.message.slice(0, 160) : "ошибка"}`);
        }
      }
    }
    expect(seen).toEqual([]);
    expect(stores()).toBe(before);
  }, 60_000);

  it("действия прямым запросом: отказ, ни имени в ответе, ни следа в данных", async () => {
    const seen: string[] = [];
    for (const file of ACTIONS) {
      for (const [name, run] of Object.entries(await load(file))) {
        if (typeof run !== "function") continue;
        come(who);
        const fd = new FormData();
        const all = { id: at.family, book: at.family, familyId: at.family, family: at.family, volunteer: at.volunteer, volunteerId: at.volunteer, tablet: at.tablet, tabletId: at.tablet, org: A, orgId: A, account: manager, accountId: manager, token: token(file), name: "Чужой", email: "x@example.test", role: "manager", plan: "now", kind: "narration", answer: "yes", ok: "yes", sure: "yes", count: "1", text: "Чужой текст" };
        for (const [k, v] of Object.entries(all)) fd.set(k, v);
        const args = /^(showCode|codeState|hideCode)Action$/.test(name) ? [at.family, randomUUID()] : name === "openedAction" ? ["community", at.community] : run.length > 1 ? [null, fd] : [fd];
        const before = stores();
        let said = "";
        try {
          said = inspect(await (run as (...a: unknown[]) => Promise<unknown>)(...args), { depth: 6 });
        } catch (e) {
          said = e instanceof Error ? e.message : "ошибка";
          if (!refusal(e)) seen.push(`${file} ${name}: сломалось — ${said.slice(0, 160)}`);
        }
        if (leaks(said).length) seen.push(`${file} ${name}: ${leaks(said).join(", ")}`);
        if (stores() !== before) seen.push(`${file} ${name}: поменяло данные`);
      }
    }
    expect(seen).toEqual([]);
  }, 60_000);
});
