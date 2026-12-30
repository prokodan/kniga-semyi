// Ф3 (docs/v3/CENTERS.md §20): закрытый показ центров. Список пуст — не видит никто; видит только аккаунт из списка и только работающий центр;
// убрали — закрыт следующий же запрос, в том числе с уже открытого планшета. Память процесса, имена вымышлены.
import { randomUUID } from "node:crypto";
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
  redirect: (to: string) => {
    throw new Error(`→ ${to}`);
  },
}));
const box = vi.hoisted(() => ({ raw: null as string | null, account: null as { accountId: string; fresh: boolean; service: object } | null, owners: new Map<string, string>() }));
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => box.account,
  accountsOn: () => true,
  authService: () => ({ ok: true, service: { role: async () => null, hasOwner: async () => false, bookOwner: async (f: string) => box.owners.get(f) ?? null, ownerNotice: async () => ({ masked: null }) } }),
}));
vi.mock("@/lib/db/staff", async (real) => ({ ...(await real<object>()), platformStore: () => ({ getSetting: async () => box.raw }) }));

import { POST as pair } from "@/app/api/kiosk/tablet/pair/route";
import { actorFor } from "@/lib/authz/server";
import { applyCenter } from "@/lib/centers/apply";
import { TABLET_COOKIE } from "@/lib/centers/cookies";
import { createBookIn } from "@/lib/centers/create";
import { createHandover, openTake } from "@/lib/centers/handover";
import { AKNC } from "@/lib/centers/ids";
import { codeKey, newTabletCode, tabletCodeHmac } from "@/lib/centers/kiosk/codes";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { linkPath, openCommunityLink, openLink } from "@/lib/centers/links";
import { cabinetShown } from "@/lib/centers/look";
import { inviteMember, openInvite } from "@/lib/centers/people";
import { memoryCenterStore } from "@/lib/db/centers";
import { memoryDeskStore, requireDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { memoryTabletStore } from "@/lib/db/centers/kiosk";
import { hashToken } from "@/lib/db/token-core";
import type { MemberRole } from "@/lib/types";
import { centerForMe, centerMayMail, centerMayMailOwner, centerOpen, centersForMe, centersShownTo, onlyOpen } from "./shown";

const PEPPER = "closed-show-test-pepper-0123456789abcdef";
const ENV = { FLAGS_ON: "centers_v1,accounts_v1,design_v3,i18n_v1", ADMIN_PIN: "", CENTER_PIN: "", KIOSK_PIN: "", TOKEN_PEPPER: PEPPER, AUTH_PEPPER: "closed-show-auth-pepper-0123456789abcdef", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "", CRON_SECRET: "" };
const boss = { kind: "manager" as const, ref: "acc" };
let desk: MemoryDeskStore;
let ip = 0;

/** Состояние показа: кто в списке и что открыто всем. */
const show = (accounts: string[], open: Partial<Record<"centers" | "rod" | "aknc", boolean>> = {}) =>
  void (box.raw = JSON.stringify({ v: 1, centers: false, rod: false, aknc: false, ...open, accounts: accounts.map((id) => ({ id, at: "x", by: "y" })) }));
function member(org: string, role: MemberRole = "manager"): string {
  const id = randomUUID();
  desk.memberRows.push({ org_id: org, account_id: id, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  return id;
}
const come = (accountId: string | null) => void (box.account = accountId ? { accountId, fresh: true, service: { role: async () => null } } : null);
function tablet(orgId: string) {
  const secret = randomUUID();
  const closesAt = new Date(Date.now() + 60_000).toISOString();
  const day = { id: randomUUID(), volunteerId: randomUUID(), closesAt, closedAt: null as string | null, volunteer: { orgId, active: true } };
  desk.tablets.push({ id: randomUUID(), org_id: orgId, name: "Зал", mode: "work", day_id: day.id, family_id: null, bad_codes: 0, paused_until: null, paired_by: null, paired_at: closesAt, last_seen_at: null, revoked_at: null, token_hash: hashToken(secret, PEPPER) });
  desk.days.set(day.id, day);
  jar.set(TABLET_COOKIE, secret);
}
async function book(org: string) {
  const made = await createBookIn(memoryCenterStore()!, org, {
    family: { name: "Семья Выдуманных", gift_date: null, contact: null, photo: null, storyteller: { name: "Анна Выдуманная", name_ko: null, birth_year: 1940, birth_place: "Город" } },
    origin: "kiosk",
    actor: boss,
    show: { staff: true, screen: true },
  });
  if (made.repeated) throw new Error("повтор");
  return made.family.id;
}

beforeEach(() => {
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  const g = globalThis as Record<string, unknown>;
  for (const k of ["__centerMemory", "__deskMemory", "__centerBooksMemory", "__handoverMemory", "__authMemory"]) delete g[k];
  jar.clear();
  box.owners.clear();
  come(null);
  show([]);
  ip++;
  desk = memoryDeskStore()!;
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.unstubAllEnvs());

describe("пустой список — не видит никто", () => {
  it("ни гость, ни руководитель, ни планшет, ни письмо", async () => {
    const m = member(A);
    for (const who of [null, m]) {
      come(who);
      expect([await centersForMe(), await centerForMe(A), await cabinetShown()]).toEqual([false, false, false]);
      expect(await actorFor("center")).toBeNull();
    }
    tablet(A);
    expect(await actorFor("kiosk")).toBeNull();
    expect((await kioskNow()).kind).toBe("off");
    expect(await centerMayMail(A, m)).toBe(false);
    expect(await onlyOpen([{ id: A }, { id: B }], (o) => o.id)).toEqual([]);
  });

  it("флаг выключен — список ничего не открывает", async () => {
    const m = member(A);
    show([m], { centers: true, aknc: true });
    vi.stubEnv("FLAGS_ON", "none");
    come(m);
    expect([await centersForMe(), await centersShownTo(m), await centerOpen(A), await centerOpen(AKNC)]).toEqual([false, false, false, false]);
  });
});

describe("аккаунт из списка", () => {
  it("руководитель видит свой центр; сотрудник не из списка — нет; чужой центр не работает", async () => {
    const [m, staff, other] = [member(A), member(A, "staff"), member(B)];
    show([m]);
    come(m);
    expect(await actorFor("center")).toMatchObject({ orgId: A, role: "org_manager" });
    expect(await cabinetShown()).toBe(true);
    come(staff);
    expect(await actorFor("center")).toBeNull();
    show([m, staff]);
    expect(await actorFor("center")).toMatchObject({ orgId: A, role: "org_staff" });
    come(other);
    expect(await actorFor("center")).toBeNull();
    expect(await onlyOpen([{ id: A }, { id: B }], (o) => o.id)).toEqual([{ id: A }]);
  });

  it("сотрудник из списка без руководителя из списка центр не открывает", async () => {
    member(A);
    const staff = member(A, "staff");
    show([staff]);
    come(staff);
    expect(await centerOpen(A)).toBe(false);
    expect(await actorFor("center")).toBeNull();
  });

  it("убрали из списка — закрыт следующий же запрос: кабинет и уже открытый планшет", async () => {
    const m = member(A);
    show([m]);
    come(m);
    tablet(A);
    expect(await actorFor("kiosk")).toMatchObject({ orgId: A, role: "volunteer" });
    expect(await kioskNow()).toMatchObject({ kind: "tablet", orgId: A });
    show([]);
    expect(await actorFor("center")).toBeNull();
    expect(await actorFor("kiosk")).toBeNull();
    expect((await kioskNow()).kind).not.toBe("tablet");
  });

  it("новый центр создаёт только аккаунт из списка", async () => {
    const who = randomUUID();
    const submit = vi.fn(async () => "ok" as const);
    const fd = new FormData();
    for (const [k, v] of Object.entries({ country: "KZ", name: "Музей «Пример»", city: "Алматы", contact: "Анна", phone: "+7 700 000 00 00", kind: "museum" })) fd.set(k, v);
    const apply = () => applyCenter(fd, { accountId: who, lang: "ru", origin: "https://x.test" }, { store: { submit } as never, mail: (async () => ({ shown: false })) as never, alert: async () => undefined });
    expect(await apply()).toEqual({ ok: false, error: "err" });
    expect(submit).not.toHaveBeenCalled();
    show([who]);
    expect((await apply()).ok).toBe(true);
  });
});

describe("ссылки центра", () => {
  it("чужому — тот же ответ, что на несуществующую: приглашение, «забрать книгу», скидка общины", async () => {
    const [m, guest] = [member(A), randomUUID()];
    show([m, guest]);
    const org = (await memoryCenterStore()!.org(A))!;
    const take = await createHandover({ orgId: A, kind: "link", familyIds: [await book(A)], by: null, actor: boss });
    if (!take.ok) throw new Error(take.error);
    const takeToken = take.path.split("/").at(-1)!;
    const link = randomUUID();
    expect(await openCommunityLink(A, { id: link, by: null }, boss)).toBe("community");
    const linkToken = linkPath("community", link)!.split("/").at(-1)!;
    let invite = "";
    const sent = await inviteMember(
      {
        store: requireDeskStore(),
        service: { staffEmail: (e: string) => ({ emailHmac: `h:${e}`, emailEnc: "v1.x" }), emailHmacOf: async () => null },
        mail: async (_to: string, p: { url: string }) => ((invite = p.url.split("/").at(-1)!), { shown: false }),
      } as unknown as Parameters<typeof inviteMember>[0],
      { org, email: "new@example.test", role: "staff", lang: "ru", origin: "https://x.test", by: m, actor: boss },
    );
    expect(sent.ok).toBe(true);
    const all = async (who: string | null) => {
      come(who);
      return { take: (await openTake(takeToken, who)).state, link: (await openLink("community", linkToken)) !== null, invite: (await openInvite(invite)) !== null };
    };
    expect(await all(guest)).toEqual({ take: "open", link: true, invite: true });
    for (const who of [null, randomUUID()]) {
      expect(await openTake(takeToken, who)).toEqual({ state: "gone", view: null });
      expect(await all(who)).toMatchObject({ take: "gone", link: false });
    }
    show([guest]); // руководителя убрали: центр не работает и для тех, кто в списке
    expect(await all(guest)).toEqual({ take: "gone", link: false, invite: false });
    show([], { centers: true });
    expect(await all(randomUUID())).toEqual({ take: "open", link: true, invite: true });
  });

  it("планшет: код работающего центра подходит; код закрытого и любой неверный — «такой страницы нет»", async () => {
    const m = member(A);
    member(B);
    show([m]);
    const code = async (org: string) => {
      const c = newTabletCode();
      await memoryTabletStore()!.addTabletCode(org, { name: "Зал", codeHmac: tabletCodeHmac(codeKey()!, c), createdBy: null, expiresAt: new Date(Date.now() + 600_000).toISOString(), actor: boss });
      return c;
    };
    const go = async (c: string) => (await pair(new Request("http://x/api/kiosk/tablet/pair", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `198.51.100.${ip}` }, body: JSON.stringify({ code: c }) }))).status;
    expect(await go(await code(B))).toBe(404);
    expect(await go("ABCD2345")).toBe(404);
    expect(jar.has(TABLET_COOKIE)).toBe(false);
    expect(await go(await code(A))).toBe(200);
    expect(jar.has(TABLET_COOKIE)).toBe(true);
  }, 20_000);
});

describe("письма", () => {
  it("уходят только тому, кто видит центр, и только от работающего центра", async () => {
    const [m, staff] = [member(A), member(A, "staff")];
    show([m]);
    expect([await centerMayMail(A, m), await centerMayMail(A, staff), await centerMayMail(B, m)]).toEqual([true, false, false]);
    box.owners.set("fam-1", m);
    box.owners.set("fam-2", staff);
    expect([await centerMayMailOwner(A, "fam-1"), await centerMayMailOwner(A, "fam-2"), await centerMayMailOwner(A, "без владельца")]).toEqual([true, false, false]);
    show([], { centers: true });
    expect([await centerMayMail(A, staff), await centerMayMailOwner(A, "без владельца")]).toEqual([true, true]);
  });
});
