// S1в, тесты-сторожа рефакторинга: гость по ссылке, центр, киоск и админка ведут себя как до lib/authz;
// опасные действия семьи — только владелец со свежим кодом (requireFamilyDanger, #978).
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

type Session = { accountId: string; fresh: boolean; service: { role: (f: string, a: string) => Promise<string | null> } };
const account: { current: Session | null } = { current: null };
vi.mock("@/lib/auth/server", () => ({ currentAccount: async () => account.current }));

import { makeSessionToken, ADMIN_COOKIE } from "@/app/admin/ai/_lib/pin";
import { CENTER_COOKIE, makeCenterToken } from "@/app/api/center/_lib/pin";
import { KIOSK_COOKIE, makeKioskToken } from "@/app/api/kiosk/_lib/pin";
import { errorResponse, requireFamily } from "@/app/api/_family/http";
import { isAdmin } from "@/app/admin/ai/_lib/session";
import { isCenter } from "@/app/api/center/_lib/session";
import { requireCenter, requireCenterApi } from "@/app/api/center/_lib/http";
import { isKiosk, requireKiosk } from "@/app/api/kiosk/_lib/session";
import { requireKioskApi } from "@/app/api/kiosk/_lib/http";
import { AccessError, getFamilyStore } from "@/lib/db/access";
import { AuthzError, familyForAction, requireActor, requireFamilyDanger, requireMemberAction } from "./server";

const ENV = { ADMIN_PIN: "admin-pin-1", CENTER_PIN: "center-pin-2", KIOSK_PIN: "kiosk-pin-3" };

async function newFamily() {
  const store = getFamilyStore();
  const created = await store.createFamily({
    name: "Тестовая семья",
    gift_date: null,
    contact: null,
    storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1940, birth_place: null },
    photo: null,
  });
  const token = (created as { family: { access_token: string } }).family.access_token;
  const id = (created as { family: { id: string } }).family.id;
  return { token, id };
}

beforeEach(() => {
  jar.clear();
  account.current = null;
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("SUPABASE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
});
afterEach(() => vi.unstubAllEnvs());

describe("requireFamily: гость по ссылке — как до S1в", () => {
  it("нет ссылки — 403 «Нужна ссылка семьи»", async () => {
    await expect(requireFamily(undefined)).rejects.toMatchObject({ code: "forbidden", message: "Нужна ссылка семьи" });
  });

  it("неверная ссылка — 403 с прежним текстом", async () => {
    const e = await requireFamily("0".repeat(64), "record").catch((x: unknown) => x);
    expect(e).toBeInstanceOf(AccessError);
    const res = errorResponse(e);
    expect(res.status).toBe(403);
    expect((await res.json()).message).toMatch(/Ссылка семьи не подходит/);
  });

  it("верная ссылка — семья для read / record / edit / pay (права редактора, Р7)", async () => {
    const f = await newFamily();
    for (const action of ["read", "record", "edit", "pay"] as const) {
      expect((await requireFamily(f.token, action)).family.id).toBe(f.id);
    }
  });

  it("опасное действие по одной ссылке — 403 need_owner", async () => {
    const f = await newFamily();
    const e = await requireFamily(f.token, "delete").catch((x: unknown) => x);
    expect(e).toBeInstanceOf(AuthzError);
    const res = errorResponse(e);
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe("need_owner");
  });
});

describe("requireFamilyDanger: опасные действия (#978) — владелец и свежий код", () => {
  const member = (role: string, fresh: boolean): Session => ({ accountId: "acc-1", fresh, service: { role: async () => role } });

  it("без аккаунта (флаг accounts_v1 выключен) — need_owner, 403", async () => {
    const f = await newFamily();
    const e = await requireFamilyDanger(f.token, "export").catch((x: unknown) => x);
    expect(e).toMatchObject({ verdict: "need_owner" });
    expect(errorResponse(e).status).toBe(403);
  });

  it("владелец со свежим кодом — можно; ссылка без семьи — прежний 403", async () => {
    const f = await newFamily();
    account.current = member("owner", true);
    for (const action of ["delete", "export", "transfer_owner", "manage_links", "manage_members", "move"] as const) {
      const out = await requireFamilyDanger(f.token, action);
      expect(out.actor).toMatchObject({ kind: "member", role: "owner", familyId: f.id });
    }
    await expect(requireFamilyDanger("0".repeat(64), "delete")).rejects.toBeInstanceOf(AccessError);
  });

  it("владелец, код старше 10 минут — need_reauth, 401", async () => {
    const f = await newFamily();
    account.current = member("owner", false);
    const e = await requireFamilyDanger(f.token, "delete").catch((x: unknown) => x);
    expect(e).toMatchObject({ verdict: "need_reauth" });
    const res = errorResponse(e);
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("need_reauth");
  });

  it("редактор и читатель — need_owner; не участник — как ссылка", async () => {
    const f = await newFamily();
    account.current = member("editor", true);
    await expect(requireFamilyDanger(f.token, "delete")).rejects.toMatchObject({ verdict: "need_owner" });
    account.current = member("viewer", true);
    await expect(requireFamilyDanger(f.token, "export")).rejects.toMatchObject({ verdict: "need_owner" });
    account.current = { accountId: "acc-2", fresh: true, service: { role: async () => null } };
    await expect(requireFamilyDanger(f.token, "delete")).rejects.toMatchObject({ verdict: "need_owner" });
  });

  it("кабинет по id семьи: без входа — no_actor (401)", async () => {
    const f = await newFamily();
    const e = await requireMemberAction(f.id, "delete").catch((x: unknown) => x);
    expect(e).toMatchObject({ verdict: "no_actor" });
    expect(errorResponse(e).status).toBe(401);
    account.current = member("owner", true);
    await expect(requireMemberAction(f.id, "delete")).resolves.toMatchObject({ kind: "member" });
  });
});

describe("центр, киоск, админка — как до S1в (А1е: cookie не смешиваются)", () => {
  it("cookie центра: кабинет да, киоск и админка нет", async () => {
    jar.set(CENTER_COOKIE, makeCenterToken(ENV.CENTER_PIN));
    expect(await isCenter()).toBe(true);
    await expect(requireCenterApi()).resolves.toBeUndefined();
    await expect(requireCenterApi("org_manage")).resolves.toBeUndefined();
    await expect(requireCenter("org_archive")).resolves.toBeUndefined();
    expect(await isKiosk()).toBe(false);
    expect(await isAdmin()).toBe(false);
  });

  it("cookie киоска: планшет и архив киоска да, кабинет центра и админка нет", async () => {
    jar.set(KIOSK_COOKIE, makeKioskToken(ENV.KIOSK_PIN));
    expect(await isKiosk()).toBe(true);
    await expect(requireKioskApi()).resolves.toBeUndefined();
    await expect(requireKiosk("org_archive")).resolves.toBeUndefined();
    expect(await isCenter()).toBe(false);
    await expect(requireCenter()).rejects.toThrow("REDIRECT /center");
    expect(await isAdmin()).toBe(false);
  });

  it("cookie админки: админка да, кабинет центра и киоск нет", async () => {
    jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
    expect(await isAdmin()).toBe(true);
    expect(await isCenter()).toBe(false);
    await expect(requireCenterApi()).rejects.toThrow(/PIN центра/);
    await expect(requireKioskApi()).rejects.toThrow(/PIN волонтёра/);
    await expect(requireActor("staff", { action: "refund" })).resolves.toMatchObject({ kind: "superadmin" });
    await expect(requireActor("staff", { action: "open_grant" })).resolves.toMatchObject({ kind: "superadmin" });
  });

  it("без cookie — никуда; без PIN в окружении — даже со старой cookie", async () => {
    expect(await isAdmin()).toBe(false);
    expect(await isCenter()).toBe(false);
    expect(await isKiosk()).toBe(false);
    await expect(requireKiosk()).rejects.toThrow("REDIRECT /kiosk");
    jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
    vi.stubEnv("ADMIN_PIN", "");
    expect(await isAdmin()).toBe(false);
    await expect(requireActor("staff", { action: "service_view" })).rejects.toMatchObject({ verdict: "no_actor" });
  });
});

describe("S3a: familyForAction — server actions семьи через authz", () => {
  it("верная ссылка — семья (edit, как у редактора); нет / неверная — null, без исключения", async () => {
    const { token, id } = await newFamily();
    expect((await familyForAction(token, "edit"))?.family.id).toBe(id);
    expect(await familyForAction(undefined, "edit")).toBeNull();
    expect(await familyForAction("", "edit")).toBeNull();
    expect(await familyForAction("0".repeat(64), "edit")).toBeNull();
  });

  it("опасное действие по ссылке — null (нужен владелец-аккаунт)", async () => {
    const { token } = await newFamily();
    expect(await familyForAction(token, "delete")).toBeNull();
    expect(await familyForAction(token, "export")).toBeNull();
  });
});
