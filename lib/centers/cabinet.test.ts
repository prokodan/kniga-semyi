// Ц2 (docs/v3/CENTERS.md §5.7, §6): сотрудники и приглашения, переключатель, админский режим, админка центров, вход по общему коду.
// Главное: сначала журнал, потом действие; чужой центр выбрать нельзя; последнего руководителя не снять. Память процесса, всё выдумано.
import { createHash, randomUUID } from "node:crypto";
import { readdirSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
}));
const account: { current: { accountId: string; fresh: boolean; service: unknown } | null } = { current: null };
const mails = new Map<string, string>();
const hmac = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
let books: unknown[] = [];
const service = {
  staffEmail: (email: string) => (/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(email.trim()) ? { emailEnc: "enc", emailHmac: hmac(email) } : null),
  emailHmacOf: async (id: string) => (mails.has(id) ? hmac(mails.get(id)!) : null),
  myFamilies: async () => books,
};
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => account.current,
  requireAccount: async () => account.current,
  accountsOn: () => true,
  requestOrigin: () => "https://example.test",
  authService: () => ({ ok: true, service }),
}));
const access = vi.hoisted(() => ({ rows: [] as { action: string; resource: string; reason_code?: string | null }[], fail: false }));
vi.mock("@/lib/db/access-log", async (real) => ({
  ...(await real<object>()),
  appendAccessLog: async (row: (typeof access.rows)[number]) => {
    if (access.fail) throw new Error("журнал недоступен");
    access.rows.push(row);
  },
}));

/** Письма руководителям: вид и кому. Почты тут выдуманные, расшифровывать нечего. */
const told = vi.hoisted(() => [] as { kind: string; to: string }[]);
const telling = vi.hoisted(() => ({ ok: true }));
vi.mock("./mail-account", async (real) => ({
  ...(await real<object>()),
  mailManagers: async (org: { id: string }, p: { kind: string }) => {
    const bosses = (await memoryDeskStore()!.members(org.id)).filter((m) => m.role === "manager" && !m.removed_at);
    if (telling.ok) for (const m of bosses) told.push({ kind: p.kind, to: m.account_id });
    return telling.ok ? bosses.length : 0;
  },
}));

import EnterPage from "@/app/account/enter/page";
import { openCabinetAction, setPinAction } from "@/app/admin/centers/[id]/actions";
import { ADMIN_COOKIE, makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { POST as pinLogin } from "@/app/api/center/login/route";
import { leaveSupportAction, openCenterAction } from "@/app/center/actions";
import { joinAction } from "@/app/center/join/[token]/actions";
import { inviteAction, removeAction, setRoleAction } from "@/app/center/settings/people/actions";
import { actorFor, requireOrg, requireOrgsStaff } from "@/lib/authz/server";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryCareStore } from "@/lib/db/centers/care";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { staffStore } from "@/lib/db/staff";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import type { MemberRole } from "@/lib/types";
import { ORG_COOKIE, SUPPORT_COOKIE } from "./cookies";
import { AKNC } from "./ids";
import { inviteMember, joinCenter, MAX_INVITES, openInvite } from "./people";

const ENV = { FLAGS_ON: "centers_v1", ADMIN_PIN: "admin-pin-1", CENTER_PIN: "center-pin-2", TOKEN_PEPPER: "cabinet-test-token-pepper-0123456789", AUTH_PEPPER: "cabinet-test-auth-pepper-0123456789abcdef", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const g = globalThis as { __centerMemory?: unknown; __deskMemory?: unknown; __staffMemory?: unknown };
let center: MemoryCenterStore;
let desk: MemoryDeskStore;
const events = (org: string) => center.events.filter((e) => e.orgId === org).map((e) => `${e.actorKind}:${e.action}`);

beforeEach(() => {
  jar.clear();
  mails.clear();
  books = [];
  account.current = null;
  access.rows.length = 0;
  access.fail = false;
  delete g.__centerMemory;
  delete g.__deskMemory;
  delete g.__staffMemory;
  told.length = 0;
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

function member(org_id: string, role: MemberRole, email = `${randomUUID()}@example.test`): string {
  const id = randomUUID();
  mails.set(id, email);
  desk.memberRows.push({ org_id, account_id: id, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  return id;
}
const enter = (accountId: string, fresh = true) => void (account.current = { accountId, fresh, service });
const team = () => void jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
/** Сотрудник команды, вошедший кодом на почту: роль и свежесть кода. */
async function teamByMail(role: "superadmin" | "support", fresh = true): Promise<void> {
  vi.stubEnv("FLAGS_ON", "centers_v1,staff_v1");
  const id = randomUUID();
  mails.set(id, `${id}@example.test`);
  await staffStore()!.upsertStaff({ email_hmac: hmac(mails.get(id)!), email_enc: "enc", role, by: "test", at: new Date().toISOString() });
  enter(id, fresh);
}
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
/** Чем кончилось действие: адрес перехода. */
const went = (p: Promise<unknown>) => p.then(() => "осталось", (e: Error) => e.message);

describe("приглашение сотрудника", () => {
  const sent: string[] = [];
  const mail = vi.fn(async (_to: string, p: { url: string }) => (sent.push(p.url.split("/").pop()!), { shown: undefined }));
  const invite = (email: string, o: Partial<Parameters<typeof inviteMember>[1]> = {}, m: unknown = mail) =>
    inviteMember({ service: service as never, store: desk, mail: m as never }, { org: { id: A, name: "Музей" }, email, role: "staff", by: null, actor: { kind: "manager", ref: null }, origin: "https://example.test", lang: "ru", ...o });
  beforeEach(() => void (sent.length = 0));

  it("ссылка — ключ к почте: принимает только её хозяин и один раз", async () => {
    expect(await invite("New@Example.test")).toMatchObject({ ok: true });
    expect(desk.inviteRows[0]!.token_hmac).not.toContain(sent[0]!); // в базе — хэш, а не ссылка
    const [stranger, me] = [randomUUID(), randomUUID()];
    mails.set(stranger, "other@example.test");
    mails.set(me, "new@example.test");
    expect(await joinCenter(sent[0]!, { accountId: stranger, service: service as never })).toEqual({ r: "other" });
    expect(await joinCenter(sent[0]!, { accountId: me, service: service as never })).toEqual({ r: "ok", orgId: A });
    expect(await joinCenter(sent[0]!, { accountId: me, service: service as never })).toEqual({ r: "gone" });
    enter(me);
    expect(await actorFor("center")).toMatchObject({ orgId: A, role: "org_staff" });
  });

  it("второе письмо гасит первое; уже сотрудник, кривая почта, предел — отказ без письма", async () => {
    await invite("one@example.test");
    await invite("one@example.test");
    expect(await openInvite(sent[0]!)).toBeNull();
    expect(await openInvite(sent[1]!)).toMatchObject({ org_id: A });
    member(A, "staff", "here@example.test");
    mail.mockClear();
    expect(await invite(" HERE@example.test ")).toEqual({ ok: false, error: "already" });
    expect(await invite("не почта")).toEqual({ ok: false, error: "email" });
    for (let i = 1; i < MAX_INVITES; i++) await invite(`n${i}@example.test`);
    mail.mockClear();
    expect(await invite("more@example.test")).toEqual({ ok: false, error: "many" });
    expect(mail).not.toHaveBeenCalled();
  });

  it("письмо не ушло — приглашения нет; истекло, отозвано, центр закрыт — «нет»", async () => {
    expect(await invite("x@example.test", {}, async () => Promise.reject(new Error("smtp")))).toEqual({ ok: false, error: "mail" });
    expect(await desk.invites(A)).toEqual([]);
    await invite("y@example.test");
    center.orgs.get(A)!.status = "closed";
    expect(await openInvite(sent[0]!)).toBeNull();
    center.orgs.get(A)!.status = "active";
    desk.inviteRows.at(-1)!.expires_at = new Date(Date.now() - 1).toISOString();
    expect(await openInvite(sent[0]!)).toBeNull();
    expect(await openInvite("не-ссылка")).toBeNull();
  });

  it("экран «Присоединиться»: не вошёл — на вход и обратно; вошёл — открывается этот центр", async () => {
    await invite("me@example.test");
    const page = `/center/join/${sent[0]}`;
    expect(await went(joinAction(form({ token: sent[0]! })))).toBe(`→ /login?next=${encodeURIComponent(page)}`);
    const me = member(B, "manager", "me@example.test");
    enter(me);
    expect(await went(joinAction(form({ token: sent[0]! })))).toBe("→ /center");
    expect(jar.get(ORG_COOKIE)).toBe(A);
  });
});

describe("страница «Сотрудники»", () => {
  it("последнего руководителя не снять и не понизить; без свежего кода и сотруднику — нельзя", async () => {
    const boss = member(A, "manager");
    const staff = member(A, "staff");
    enter(boss);
    expect(await went(removeAction(form({ id: boss })))).toMatch(/\?r=last$/);
    expect(await went(setRoleAction(form({ id: boss, role: "staff" })))).toMatch(/\?r=last$/);
    enter(boss, false);
    expect(await went(removeAction(form({ id: staff })))).toBe("→ /center/settings/people");
    enter(staff);
    expect(await went(removeAction(form({ id: boss })))).toBe("→ /center");
    expect((await desk.members(A)).every((m) => !m.removed_at)).toBe(true);
    enter(boss);
    expect(await went(removeAction(form({ id: staff })))).toMatch(/\?r=removed$/);
    enter(staff);
    await expect(requireOrg("org_view")).rejects.toMatchObject({ verdict: "no_actor" });
  });

  it("сотрудник чужого центра не находится: ни снять, ни сменить роль", async () => {
    const [mine, foreign] = [member(A, "manager"), member(B, "staff")];
    enter(mine);
    expect(await went(removeAction(form({ id: foreign, org: B })))).toMatch(/\?r=gone$/);
    expect(await went(setRoleAction(form({ id: foreign, role: "manager", org: B })))).toMatch(/\?r=gone$/);
    expect(desk.memberRows.find((m) => m.account_id === foreign)).toMatchObject({ role: "staff", removed_at: null });
    expect(events(B)).toEqual([]);
  });

  it("роль — только руководитель или сотрудник; приглашение уходит письмом, действие — в журнале", async () => {
    enter(member(A, "manager"));
    expect(await went(inviteAction(form({ email: "z@example.test", role: "org_support" })))).toMatch(/\?r=err$/);
    expect(await went(inviteAction(form({ email: "z@example.test", role: "staff" })))).toMatch(/\?r=sent$/);
    expect(events(A)).toContain("manager:member_invited");
  });
});

describe("переключатель", () => {
  it("свой центр открывается, чужой — нет: выбор не меняется", async () => {
    const me = member(A, "manager");
    desk.memberRows.push({ ...desk.memberRows[0]!, org_id: B, role: "staff" });
    enter(me);
    await went(openCenterAction(form({ org: B })));
    expect(await actorFor("center")).toMatchObject({ orgId: B, role: "org_staff" });
    await went(openCenterAction(form({ org: AKNC })));
    expect(jar.get(ORG_COOKIE)).toBe(B);
  });

  it("после входа: один центр и нет книг — в центр; есть книги, два центра или флаг выключен — «Мои книги»", async () => {
    const me = member(A, "manager");
    enter(me);
    expect(await went(EnterPage())).toBe("→ /center");
    books = [{}];
    expect(await went(EnterPage())).toBe("→ /account");
    books = [];
    vi.stubEnv("FLAGS_ON", "none");
    expect(await went(EnterPage())).toBe("→ /account");
  });
});

describe("админский режим", () => {
  const open = (o: Record<string, string> = {}) => went(openCabinetAction(form({ id: A, reason: "support_request", ...o })));

  it("вход и выход — в обоих журналах, причина обязательна", async () => {
    expect(await open()).toMatch(/^→ \/admin/); // не вошёл в админку
    team();
    expect(await open({ reason: "" })).toMatch(/err=/);
    expect(await open({ ticket: "+7 700 000 00 00" })).toMatch(/err=/);
    expect(jar.has(SUPPORT_COOKIE)).toBe(false);
    expect(await open({ ticket: "#12" })).toBe("→ /center");
    expect(await actorFor("center")).toMatchObject({ orgId: A, role: "org_support" });
    expect(await went(leaveSupportAction())).toBe(`→ /admin/centers/${A}`);
    expect(jar.has(SUPPORT_COOKIE)).toBe(false);
    expect(events(A)).toEqual(["support:support_in", "support:support_out"]);
    expect(access.rows.map((r) => [r.action, r.resource, r.reason_code])).toEqual([
      ["org_support_in", `org:${A}`, "support_request"],
      ["org_support_out", `org:${A}`, null],
    ]);
  });

  it("любой из двух журналов не записался — режима нет и действия нет", async () => {
    team();
    access.fail = true;
    expect(await open()).toMatch(/err=/);
    access.fail = false;
    vi.spyOn(desk, "log").mockRejectedValueOnce(new Error("журнал"));
    expect(await open()).toMatch(/err=/);
    expect(jar.has(SUPPORT_COOKIE)).toBe(false);

    await teamByMail("superadmin");
    await open();
    member(A, "manager");
    const staff = member(A, "staff");
    access.fail = true;
    expect(await went(removeAction(form({ id: staff })))).toMatch(/\?r=err$/);
    expect(desk.memberRows.find((m) => m.account_id === staff)!.removed_at).toBeNull();
    // выйти можно и с неработающим журналом: меньше доступа — не хуже
    expect(await went(leaveSupportAction())).toBe(`→ /admin/centers/${A}`);
    expect(jar.has(SUPPORT_COOKIE)).toBe(false);
  });

  it("действие команды видно и руководителю, и нам", async () => {
    await teamByMail("superadmin");
    await open();
    member(A, "manager");
    const staff = member(A, "staff");
    expect(await went(removeAction(form({ id: staff })))).toMatch(/\?r=removed$/);
    expect(events(A)).toContain("support:member_removed");
    expect(access.rows.map((r) => r.action)).toContain("org_member_removed");
  });

  // А2 (#1870): иначе оператор позвал бы в центр вторую свою почту и вошёл бы уже сотрудником — к книгам и именам
  it("сотрудников зовёт и меняет только суперадмин со свежим кодом: оператор и запасной PIN — нет", async () => {
    const boss = member(A, "manager");
    const invite = () => went(inviteAction(form({ email: "second@example.test", role: "staff" })));
    team();
    await open();
    expect(await invite()).toBe("→ /center");
    jar.clear();
    await teamByMail("support");
    await open();
    expect(await actorFor("center")).toMatchObject({ role: "org_support" });
    expect(await invite()).toBe("→ /center");
    expect(await went(setRoleAction(form({ id: boss, role: "staff" })))).toBe("→ /center");
    expect(await went(removeAction(form({ id: boss })))).toBe("→ /center");
    await expect(requireOrg("org_people")).rejects.toMatchObject({ verdict: "forbidden" });
    jar.clear();
    await teamByMail("superadmin", false);
    await open();
    expect(await invite()).toBe("→ /center/settings/people"); // там форма кода
    await expect(requireOrg("org_people")).rejects.toMatchObject({ verdict: "need_reauth" });
    expect(await desk.invites(A)).toEqual([]);
    expect(told).toEqual([]);
  });

  it("команда позвала человека — каждому руководителю письмо; руководитель зовёт сам — писем о себе нет", async () => {
    const [one, two] = [member(A, "manager"), member(A, "manager")];
    member(A, "staff");
    enter(one);
    expect(await went(inviteAction(form({ email: "a@example.test", role: "staff" })))).toMatch(/\?r=sent$/);
    expect(told).toEqual([]);
    await teamByMail("superadmin");
    await open();
    expect(await went(inviteAction(form({ email: "b@example.test", role: "manager" })))).toMatch(/\?r=sent$/);
    expect(told.map((m) => m.kind)).toEqual(["team_invited", "team_invited"]);
    expect(told.map((m) => m.to).sort()).toEqual([one, two].sort());
    // письмо не ушло — приглашение есть, а команде сказано предупредить самой
    telling.ok = false;
    expect(await went(inviteAction(form({ email: "c@example.test", role: "staff" })))).toMatch(/\?r=untold$/);
    telling.ok = true;
    expect(await desk.invites(A)).toHaveLength(3);
  });

  it("руководителя ещё нет — писать некому, первого суперадмин зовёт без предупреждений", async () => {
    await teamByMail("superadmin");
    await open();
    expect(await went(inviteAction(form({ email: "first@example.test", role: "manager" })))).toMatch(/\?r=sent$/);
    expect(told).toEqual([]);
  });
});

describe("общий код АКНЦ", () => {
  const login = async (pin = ENV.CENTER_PIN) => (await pinLogin(new Request("http://x/api/center/login", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `10.1.0.${Math.floor(Math.random() * 250)}` }, body: JSON.stringify({ pin }) }))).status;
  const set = (on: boolean) => went(setPinAction(form({ id: AKNC, on: on ? "1" : "0" })));

  it("выключает только команда и только когда есть руководитель и планшет; выключен — PIN не пускает, прежняя cookie тоже", async () => {
    expect(await login()).toBe(200);
    expect(await actorFor("center")).toMatchObject({ orgId: AKNC, via: "pin" });
    expect(await set(false)).toMatch(/^→ \/admin/); // без входа команды — нет
    expect(center.orgs.get(AKNC)!.pin_login).toBe(true);
    team();
    expect(await set(false)).toMatch(/err=/); // некому войти по-новому
    member(AKNC, "manager");
    desk.tablets.push({ id: randomUUID(), org_id: AKNC, name: "Зал", mode: "work", day_id: null, family_id: null, bad_codes: 0, paused_until: null, paired_by: null, paired_at: new Date().toISOString(), last_seen_at: null, revoked_at: null, token_hash: "h" });
    access.fail = true;
    expect(await set(false)).toMatch(/err=/); // журнал не записался
    expect(center.orgs.get(AKNC)!.pin_login).toBe(true);
    access.fail = false;
    expect(await set(false)).toMatch(/ok=/);
    expect(await actorFor("center")).toBeNull();
    expect(await login()).toBe(403);
    expect(await set(true)).toMatch(/ok=/);
    expect(await actorFor("center")).toMatchObject({ orgId: AKNC, via: "pin" });
  });

  it("флаг выключен — код работает, как раньше, что бы ни стояло в строке центра", async () => {
    center.orgs.get(AKNC)!.pin_login = false;
    vi.stubEnv("FLAGS_ON", "none");
    expect(await login()).toBe(200);
  });
});

describe("админка центров", () => {
  const dir = "app/admin/centers";
  const TICKET = randomUUID();
  const pages = (d: string): string[] => readdirSync(path.join(process.cwd(), d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? pages(`${d}/${e.name}`) : e.name === "page.tsx" ? [`${d}/${e.name}`] : []));
  const render = async (file: string) => {
    // Ц8: обращению нужен свой id; номер один и тот же, поэтому второй раз строка не добавится
    if (file.includes("/help/[id]/")) await memoryCareStore()!.createTicket(A, { id: TICKET, topic: "other", bookNumber: null, by: null, message: { id: TICKET, bodyEnc: "" } }, { kind: "manager" });
    const page = ((await import(/* @vite-ignore */ path.join(process.cwd(), file))) as { default: (p: object) => Promise<unknown> }).default;
    return Promise.resolve()
      .then(() => page({ params: Promise.resolve({ id: file.includes("/help/") ? TICKET : A }), searchParams: Promise.resolve({}) }))
      .then(() => "открыта", (e: Error) => e.message);
  };

  it.each(pages(dir))("%s: флаг выключен — 404 (кроме общей «Печати»), не команда — на /admin, команда — открыта", async (file) => {
    expect(await render(file)).toBe("→ /admin");
    enter(member(A, "manager")); // руководитель центра — не команда сервиса
    expect(await render(file)).toBe("→ /admin");
    team();
    expect(await render(file)).toBe("открыта");
    vi.stubEnv("FLAGS_ON", "none");
    // «Печать» одна для центров и семей (3А): без центров на ней остаются заказы семей
    expect(await render(file)).toBe(file.endsWith("/centers/print/page.tsx") ? "открыта" : "404");
  });

  it("общий код кабинета и руководитель центра команде не равны", async () => {
    enter(member(A, "manager"));
    await expect(requireOrgsStaff("orgs_view")).rejects.toMatchObject({ verdict: "no_actor" });
    vi.stubEnv("FLAGS_ON", "none");
    await expect(requireOrgsStaff("orgs_view")).rejects.toMatchObject({ verdict: "off" });
    await expect(requireOrg("org_view")).rejects.toMatchObject({ verdict: "off" });
  });
});
