// Ц2 (docs/v3/CENTERS.md §5.1, §5.6, §5.7): кто пришёл в кабинет и к планшету, и кому открывается книга центра. Память процесса, имена вымышлены.
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined) }),
  headers: async () => new Headers(),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));
const account: { current: { accountId: string; fresh: boolean; service: { role: () => Promise<null> } } | null } = { current: null };
const accounts = { on: false };
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => account.current,
  accountsOn: () => accounts.on,
  authService: () => ({ ok: true, service: { role: async () => null, hasOwner: async () => false, bookOwner: async () => null, ownerNotice: async () => ({ masked: null }) } }),
}));

import { ADMIN_COOKIE, makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { CENTER_COOKIE, makeCenterToken } from "@/app/api/center/_lib/pin";
import { KIOSK_COOKIE, makeKioskToken } from "@/app/api/kiosk/_lib/pin";
import { ORG_COOKIE, SUPPORT_COOKIE, TABLET_COOKIE } from "@/lib/centers/cookies";
import { createBookIn } from "@/lib/centers/create";
import { AKNC } from "@/lib/centers/ids";
import { registerCenterDoor } from "@/lib/centers/lock";
import { makeSupportPass } from "@/lib/centers/support-token";
import { getFamilyByToken } from "@/lib/db/access";
import { memoryCenterStore, type MemoryCenterStore } from "@/lib/db/centers";
import { memoryDeskStore, type MemoryDeskStore } from "@/lib/db/centers/desk";
import { EXAMPLE_A as A, EXAMPLE_B as B } from "@/lib/db/centers/example";
import { hashToken } from "@/lib/db/token-core";
import type { MemberRole } from "@/lib/types";
import { actorFor, canWriteHere, payGate, requireFamilyActor, requireFamilyDanger, requireFamilyLink } from "./server";
import { pinStaffId } from "./actor";

const PEPPER = "center-actor-test-pepper-0123456789abcdef";
const AUTH = "center-actor-auth-pepper-0123456789abcdef";
const ENV = { FLAGS_ON: "centers_v1", ADMIN_PIN: "admin-pin-1", CENTER_PIN: "center-pin-2", KIOSK_PIN: "kiosk-pin-3", TOKEN_PEPPER: PEPPER, AUTH_PEPPER: AUTH, ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
const g = globalThis as { __centerMemory?: unknown; __deskMemory?: unknown };
let center: MemoryCenterStore;
let desk: MemoryDeskStore;

beforeEach(() => {
  jar.clear();
  account.current = null;
  accounts.on = false;
  delete g.__centerMemory;
  delete g.__deskMemory;
  registerCenterDoor(null);
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  center = memoryCenterStore()!;
  desk = memoryDeskStore()!;
});
afterEach(() => vi.unstubAllEnvs());

function login(...of: [string, MemberRole][]): string {
  const accountId = randomUUID();
  for (const [org_id, role] of of) desk.memberRows.push({ org_id, account_id: accountId, role, title: null, added_by: null, created_at: new Date().toISOString(), removed_at: null });
  account.current = { accountId, fresh: true, service: { role: async () => null } };
  return accountId;
}
function tablet(orgId: string, o: { family?: string; day?: boolean; mode?: "work" | "show" } = {}) {
  const secret = randomUUID();
  const day = { id: randomUUID(), volunteerId: randomUUID(), closesAt: new Date(Date.now() + 60_000).toISOString(), closedAt: null as string | null, volunteer: { orgId, active: true } };
  const row = { id: randomUUID(), org_id: orgId, name: "Зал", mode: o.mode ?? ("work" as const), day_id: o.day === false ? null : day.id, family_id: o.family ?? null, bad_codes: 0, paused_until: null, paired_by: null, paired_at: day.closesAt, last_seen_at: null, revoked_at: null as string | null, token_hash: hashToken(secret, PEPPER) };
  desk.tablets.push(row);
  desk.days.set(day.id, day);
  jar.set(TABLET_COOKIE, secret);
  return { row, day };
}
const centerPinIn = () => jar.set(CENTER_COOKIE, makeCenterToken(ENV.CENTER_PIN));
const kioskPinIn = () => jar.set(KIOSK_COOKIE, makeKioskToken(ENV.KIOSK_PIN));
const pinOff = () => void (center.orgs.get(AKNC)!.pin_login = false);

describe("кабинет: actorFor(center)", () => {
  it("сотрудник — по строке org_members; сняли — следующий запрос уже без доступа", async () => {
    const id = login([A, "manager"]);
    expect(await actorFor("center")).toEqual({ kind: "center", orgId: A, role: "org_manager", via: "account", accountId: id, fresh: true });
    desk.memberRows[0]!.removed_at = new Date().toISOString();
    expect(await actorFor("center")).toBeNull();
  });

  it("ks_org только выбирает из своих: чужой, неизвестный и мусор не открывают ничего", async () => {
    login([A, "staff"], [B, "manager"]);
    expect(await actorFor("center")).toMatchObject({ orgId: A, role: "org_staff" });
    jar.set(ORG_COOKIE, B);
    expect(await actorFor("center")).toMatchObject({ orgId: B, role: "org_manager" });
    for (const foreign of [AKNC, "cneverseen0001", "'; drop"]) {
      jar.set(ORG_COOKIE, foreign);
      expect(await actorFor("center"), foreign).toMatchObject({ orgId: A, role: "org_staff" });
    }
    login();
    jar.set(ORG_COOKIE, A);
    expect(await actorFor("center")).toBeNull();
  });

  it("общий PIN — только АКНЦ и пока его не выключили; свой вход рядом с ним работает", async () => {
    centerPinIn();
    expect(await actorFor("center")).toEqual({ kind: "center", orgId: AKNC, role: "org_admin", via: "pin" });
    login([A, "manager"]);
    expect(await actorFor("center")).toMatchObject({ orgId: A, via: "account" });
    jar.set(ORG_COOKIE, AKNC);
    expect(await actorFor("center")).toMatchObject({ orgId: AKNC, via: "pin" });
    pinOff();
    expect(await actorFor("center")).toMatchObject({ orgId: A, via: "account" });
    account.current = null;
    expect(await actorFor("center")).toBeNull();
  });

  it("админский режим: подпись, тот же сотрудник, право сейчас, 60 минут", async () => {
    const admin = makeSessionToken(ENV.ADMIN_PIN);
    const staffId = pinStaffId(admin);
    jar.set(ADMIN_COOKIE, admin);
    jar.set(SUPPORT_COOKIE, makeSupportPass(AUTH, B, staffId));
    expect(await actorFor("center")).toEqual({ kind: "center", orgId: B, role: "org_support", via: "support", supportId: staffId });
    jar.delete(ADMIN_COOKIE); // вышел из админки
    expect(await actorFor("center")).toBeNull();
    jar.set(ADMIN_COOKIE, admin);
    for (const bad of [makeSupportPass(AUTH, B, "admin:000000000000"), makeSupportPass("x".repeat(40), B, staffId), makeSupportPass(AUTH, B, staffId, new Date(Date.now() - 61 * 60_000)), "a.b"]) {
      jar.set(SUPPORT_COOKIE, bad);
      expect(await actorFor("center")).toBeNull();
    }
  });

  it("флаг выключен — таблицы центров не читаются, вход как раньше", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const [org, mine] = [vi.spyOn(center, "org"), vi.spyOn(desk, "centersOf")];
    pinOff();
    login([A, "manager"]);
    expect(await actorFor("center")).toBeNull();
    centerPinIn();
    kioskPinIn();
    expect(await actorFor("center")).toMatchObject({ orgId: AKNC, via: "pin" });
    expect(await actorFor("kiosk")).toMatchObject({ orgId: AKNC, role: "volunteer", via: "pin" });
    expect(org).not.toHaveBeenCalled();
    expect(mine).not.toHaveBeenCalled();
  });

  it("база не ответила — никто не вошёл", async () => {
    login([A, "manager"]);
    centerPinIn();
    vi.spyOn(desk, "centersOf").mockRejectedValue(new Error("нет базы"));
    vi.spyOn(center, "org").mockRejectedValue(new Error("нет базы"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await actorFor("center")).toBeNull();
  });
});

describe("планшет: actorFor(kiosk)", () => {
  it("открыт день — волонтёр со своей книгой; закрыт, истёк, «Показ», волонтёр выключен или чужой — только планшет", async () => {
    const family = randomUUID();
    const { row, day } = tablet(A, { family });
    expect(await actorFor("kiosk")).toEqual({ kind: "center", orgId: A, role: "volunteer", via: "tablet", tabletId: row.id, volunteerId: day.volunteerId, bookId: family });
    const bare = { kind: "center", orgId: A, role: "org_tablet", via: "tablet", tabletId: row.id };
    const spoil: (() => () => void)[] = [
      () => ((day.closedAt = "2026-01-01T00:00:00Z"), () => (day.closedAt = null)),
      () => {
        const was = day.closesAt;
        day.closesAt = new Date(Date.now() - 1).toISOString();
        return () => (day.closesAt = was);
      },
      () => ((row.mode = "show"), () => (row.mode = "work")),
      () => ((day.volunteer.active = false), () => (day.volunteer.active = true)),
      () => ((day.volunteer.orgId = B), () => (day.volunteer.orgId = A)),
    ];
    for (const s of spoil) {
      const back = s();
      expect(await actorFor("kiosk")).toEqual(bare);
      back();
    }
  });

  it("отключён или центр закрыт — сразу никто; неизвестный секрет — никто", async () => {
    const { row } = tablet(A);
    row.revoked_at = new Date().toISOString();
    expect(await actorFor("kiosk")).toBeNull();
    row.revoked_at = null;
    center.orgs.get(A)!.status = "closed";
    expect(await actorFor("kiosk")).toBeNull();
    jar.set(TABLET_COOKIE, "чужой");
    expect(await actorFor("kiosk")).toBeNull();
  });

  it("общий PIN киоска — пока действует", async () => {
    kioskPinIn();
    expect(await actorFor("kiosk")).toMatchObject({ orgId: AKNC, role: "volunteer", via: "pin" });
    pinOff();
    expect(await actorFor("kiosk")).toBeNull();
  });
});

describe("дверь к книге центра", () => {
  const elder = { name: "Книга", gift_date: null, contact: null, photo: null, storyteller: { name: "Рассказчик", name_ko: null, birth_year: null, birth_place: null } };
  const book = async (orgId: string, show: { staff: boolean; screen: boolean }) => {
    const made = await createBookIn(center, orgId, { family: elder, origin: "kiosk", actor: { kind: "tablet" }, show });
    if (made.repeated) throw new Error("повтор");
    return { id: made.family.id, token: made.family.access_token };
  };
  const opens = async (b: { token: string }) => Boolean(await getFamilyByToken(b.token));
  const may = async (b: { token: string }, action: Parameters<typeof requireFamilyActor>[1]) => requireFamilyActor(b.token, action).then(() => true, () => false);

  it("без входа и чужим закрыта; сотруднику — при показе сотрудникам, и только читать и править", async () => {
    const shown = await book(A, { staff: true, screen: false });
    const hidden = await book(A, { staff: false, screen: true });
    expect([await opens(shown), await opens(hidden)]).toEqual([false, false]);
    login([A, "staff"]);
    expect([await opens(shown), await opens(hidden)]).toEqual([true, false]);
    expect(await Promise.all((["read", "edit", "record", "pay", "kin_manage"] as const).map((a) => may(shown, a)))).toEqual([true, true, false, false, false]);
    expect((await requireFamilyLink(shown.token, "edit")).actor).toMatchObject({ role: "org_staff", orgId: A });
    await expect(requireFamilyDanger(shown.token, "export")).rejects.toThrow();
    accounts.on = true;
    expect(await payGate(shown.token, shown.id)).toEqual({ ok: false, masked: null });
    expect(await canWriteHere(shown.token, shown.id)).toBe(false);
    login([B, "manager"]);
    expect(await opens(shown)).toBe(false);
  });

  it("планшету — только та книга, которую он сейчас пишет: читать и писать", async () => {
    const [mine, other] = [await book(A, { staff: false, screen: false }), await book(A, { staff: true, screen: true })];
    const { row, day } = tablet(A, { family: mine.id });
    expect([await opens(mine), await opens(other)]).toEqual([true, false]);
    expect(await Promise.all((["read", "record", "edit", "pay"] as const).map((a) => may(mine, a)))).toEqual([true, true, false, false]);
    day.closedAt = new Date().toISOString();
    expect(await opens(mine)).toBe(false);
    day.closedAt = null;
    row.revoked_at = new Date().toISOString();
    expect(await opens(mine)).toBe(false);
  });

  it("общий PIN киоска открывает книги АКНЦ, пока действует; чужие — нет. PIN кабинета и админский режим — ничего", async () => {
    const [aknc, foreign] = [await book(AKNC, { staff: true, screen: true }), await book(A, { staff: true, screen: true })];
    centerPinIn();
    const admin = makeSessionToken(ENV.ADMIN_PIN);
    jar.set(ADMIN_COOKIE, admin);
    expect(await opens(aknc)).toBe(false);
    jar.set(SUPPORT_COOKIE, makeSupportPass(AUTH, A, pinStaffId(admin)));
    expect(await opens(foreign)).toBe(false);
    kioskPinIn();
    expect([await opens(aknc), await opens(foreign)]).toEqual([true, false]);
    pinOff();
    expect(await opens(aknc)).toBe(false);
  });

  it("закрытое хранение не открывается никому; книга у семьи — обычная ссылка", async () => {
    const b = await book(A, { staff: true, screen: true });
    login([A, "manager"]);
    const row = [...center.rows.values()].find((r) => r.family_id === b.id)!;
    row.custody = "closed";
    expect(await opens(b)).toBe(false);
    row.custody = "family";
    account.current = null;
    expect(await opens(b)).toBe(true);
  });
});
