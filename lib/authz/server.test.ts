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
// Т9: флаг accounts_v1, владелец книги и участники — подменные (роль по аккаунту и семье)
const accounts = {
  on: false,
  owner: new Set<string>(),
  roles: new Map<string, string>(),
  ownerId: async (f: string): Promise<string | null> => (accounts.owner.has(f) ? "acc-own" : null),
};
vi.mock("@/lib/auth/server", () => ({
  currentAccount: async () => account.current,
  accountsOn: () => accounts.on,
  authService: () => ({
    ok: true,
    service: {
      role: async (f: string, a: string) => accounts.roles.get(`${f}:${a}`) ?? null,
      hasOwner: async (f: string) => accounts.owner.has(f),
      bookOwner: async (f: string) => accounts.ownerId(f),
      ownerNotice: async (f: string) => (accounts.owner.has(f) ? { masked: "o•••@t•••.kz", claimedAt: null, hasOwner: true } : { masked: null, claimedAt: null, hasOwner: false }),
    },
  }),
}));
// Т9: вид ссылки — подменный для личной ссылки участника (kind member); иначе — как в памяти (ссылка семьи)
const links = new Map<string, { familyId: string; kind: string; accountId: string | null }>();
vi.mock("@/lib/db/access", async (orig) => {
  const real = await orig<typeof import("@/lib/db/access")>();
  return {
    ...real,
    linkByToken: async (t: string) => links.get(t) ?? real.linkByToken(t),
    familyIdByToken: async (t: string) => links.get(t)?.familyId ?? real.familyIdByToken(t),
    getFamilyStore: () => {
      const store = real.getFamilyStore();
      return new Proxy(store, {
        get(target, prop) {
          if (prop === "getFamilyByToken") {
            return async (t: string) => {
              const l = links.get(t);
              return l ? target.getFamilyById(l.familyId) : target.getFamilyByToken(t);
            };
          }
          const v = Reflect.get(target, prop, target);
          return typeof v === "function" ? v.bind(target) : v;
        },
      });
    },
  };
});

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
import { linkStore } from "@/lib/db/links";
import { CENTER_ORG } from "./types";
import { AuthzError, canWriteHere, familyForAction, payGate, requireActor, requireFamilyActor, requireFamilyDanger, requireFamilyLink, requireMemberAction, rodActor, treeFamilyActor } from "./server";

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
  accounts.on = false;
  accounts.owner.clear();
  accounts.roles.clear();
  links.clear();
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
    await expect(requireCenterApi()).resolves.toBe(CENTER_ORG);
    await expect(requireCenterApi("org_manage")).resolves.toBe(CENTER_ORG);
    await expect(requireCenter("org_archive")).resolves.toBe(CENTER_ORG);
    expect(await isKiosk()).toBe(false);
    expect(await isAdmin()).toBe(false);
  });

  it("cookie киоска: планшет и архив киоска да, кабинет центра и админка нет", async () => {
    jar.set(KIOSK_COOKIE, makeKioskToken(ENV.KIOSK_PIN));
    expect(await isKiosk()).toBe(true);
    await expect(requireKioskApi()).resolves.toBe(CENTER_ORG);
    await expect(requireKiosk("org_archive")).resolves.toBe(CENTER_ORG);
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

describe("Т9: роль «рассказчик» по ссылке, переходный период, роль по членству (флаг accounts_v1)", () => {
  const ACTIONS = ["read", "record", "edit", "pay"] as const;
  const verdicts = async (token: string) =>
    Promise.all(ACTIONS.map((a) => requireFamilyActor(token, a).then(() => "ok", (e: unknown) => (e instanceof AuthzError ? e.verdict : String(e)))));
  const session = (accountId: string, fresh = true): Session => ({ accountId, fresh, service: { role: async () => null } });

  it("флаг выключен — ссылка как раньше, даже у книги с владельцем (оплата по ссылке есть)", async () => {
    const f = await newFamily();
    accounts.owner.add(f.id);
    expect(await verdicts(f.token)).toEqual(["ok", "ok", "ok", "ok"]);
  });

  it("переходный период: у книги нет владельца — ссылка сохраняет прежние права, включая оплату", async () => {
    accounts.on = true;
    const f = await newFamily();
    expect(await verdicts(f.token)).toEqual(["ok", "ok", "ok", "ok"]);
  });

  it("у книги есть владелец — ссылка = рассказчик: запись, чтение, правки; оплата — need_owner (403)", async () => {
    accounts.on = true;
    const f = await newFamily();
    accounts.owner.add(f.id);
    expect(await verdicts(f.token)).toEqual(["ok", "ok", "ok", "need_owner"]);
    const res = errorResponse(await requireFamilyActor(f.token, "pay").catch((x: unknown) => x));
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe("need_owner");
  });

  it("вошёл владелец — по той же ссылке оплата есть; соавтор — без оплаты, запись есть", async () => {
    accounts.on = true;
    const f = await newFamily();
    accounts.owner.add(f.id);
    account.current = { ...session("acc-owner"), service: { role: async () => "owner" } };
    expect(await verdicts(f.token)).toEqual(["ok", "ok", "ok", "ok"]);
    account.current = { ...session("acc-co"), service: { role: async () => "editor" } };
    expect(await verdicts(f.token)).toEqual(["ok", "ok", "ok", "need_owner"]);
    // вошёл чужой аккаунт (не участник) — как ссылка: рассказчик
    account.current = session("acc-stranger");
    expect(await verdicts(f.token)).toEqual(["ok", "ok", "ok", "need_owner"]);
  });

  it("личная ссылка участника (#1081): права — роль участника; участника убрали — ссылка не подходит", async () => {
    accounts.on = true;
    const f = await newFamily();
    accounts.owner.add(f.id);
    const personal = "a".repeat(64);
    links.set(personal, { familyId: f.id, kind: "member", accountId: "acc-co" });
    accounts.roles.set(`${f.id}:acc-co`, "editor");
    expect(await verdicts(personal)).toEqual(["ok", "ok", "ok", "need_owner"]);
    const owner = "b".repeat(64);
    links.set(owner, { familyId: f.id, kind: "member", accountId: "acc-owner" });
    accounts.roles.set(`${f.id}:acc-owner`, "owner");
    expect(await verdicts(owner)).toEqual(["ok", "ok", "ok", "ok"]);
    // свежесть кода — только если вошёл тот же аккаунт
    account.current = session("acc-owner", true);
    await expect(requireFamilyActor(owner, "export")).resolves.toMatchObject({ actor: { kind: "member", role: "owner", fresh: true } });
    account.current = session("acc-other", true);
    await expect(requireFamilyActor(owner, "export")).rejects.toMatchObject({ verdict: "need_reauth" });
    account.current = null;
    accounts.roles.delete(`${f.id}:acc-co`);
    const e = await requireFamilyActor(personal, "record").catch((x: unknown) => x);
    expect(e).toBeInstanceOf(AccessError);
    expect(errorResponse(e).status).toBe(403);
  });

  it("requireFamilyLink (#1016 п. 6): без ссылки, неверная — прежние 403; верная — id семьи и право", async () => {
    await expect(requireFamilyLink(undefined, "read")).rejects.toMatchObject({ code: "forbidden", message: "Нужна ссылка семьи" });
    await expect(requireFamilyLink("0".repeat(64), "record")).rejects.toMatchObject({ code: "forbidden", message: expect.stringMatching(/Ссылка семьи не подходит/) });
    accounts.on = true;
    const f = await newFamily();
    await expect(requireFamilyLink(f.token, "record")).resolves.toMatchObject({ familyId: f.id, actor: { kind: "link" } });
    accounts.owner.add(f.id);
    await expect(requireFamilyLink(f.token, "edit")).resolves.toMatchObject({ actor: { kind: "link", narrator: true } });
    await expect(requireFamilyLink(f.token, "pay")).rejects.toMatchObject({ verdict: "need_owner" });
    // read — без чтения аккаунта (лёгкие ручки опроса)
    account.current = { ...session("acc-v"), service: { role: async () => "viewer" } };
    await expect(requireFamilyLink(f.token, "read")).resolves.toMatchObject({ familyId: f.id });
    await expect(requireFamilyLink(f.token, "record")).rejects.toMatchObject({ verdict: "forbidden" });
  });
});

describe("Т10: читатель, экраны оплаты (payGate) и режим «читаю и слушаю» (canWriteHere)", () => {
  const session = (accountId: string, role: string): Session => ({ accountId, fresh: true, service: { role: async () => role } });
  const personal = (f: string, acc: string, role: string, token: string) => {
    links.set(token, { familyId: f, kind: "member", accountId: acc });
    accounts.roles.set(`${f}:${acc}`, role);
    return token;
  };

  it("читатель по личной ссылке: читает; запись и правки — forbidden; оплата и опасное — need_owner", async () => {
    accounts.on = true;
    const f = await newFamily();
    accounts.owner.add(f.id);
    const t = personal(f.id, "acc-reader", "viewer", "c".repeat(64));
    const v = async (a: Parameters<typeof requireFamilyActor>[1]) => requireFamilyActor(t, a).then(() => "ok", (e: unknown) => (e instanceof AuthzError ? e.verdict : String(e)));
    expect([await v("read"), await v("record"), await v("edit"), await v("pay"), await v("manage_members")]).toEqual(["ok", "forbidden", "forbidden", "need_owner", "need_owner"]);
  });

  it("payGate: флаг выключен и книга без владельца — кнопки как раньше", async () => {
    const f = await newFamily();
    accounts.owner.add(f.id);
    expect(await payGate(f.token, f.id)).toEqual({ ok: true }); // флаг выключен
    accounts.on = true;
    const g = await newFamily();
    expect(await payGate(g.token, g.id)).toEqual({ ok: true }); // переходный период
  });

  it("payGate: у книги есть владелец — рассказчик, читатель и соавтор получают текст с маской владельца; владелец — кнопки", async () => {
    accounts.on = true;
    const f = await newFamily();
    accounts.owner.add(f.id);
    expect(await payGate(f.token, f.id)).toEqual({ ok: false, masked: "o•••@t•••.kz" });
    expect(await payGate(personal(f.id, "acc-reader", "viewer", "d".repeat(64)), f.id)).toEqual({ ok: false, masked: "o•••@t•••.kz" });
    expect(await payGate(personal(f.id, "acc-co", "editor", "e".repeat(64)), f.id)).toEqual({ ok: false, masked: "o•••@t•••.kz" });
    expect(await payGate(personal(f.id, "acc-own", "owner", "f".repeat(64)), f.id)).toEqual({ ok: true });
    // владелец вошёл и открыл книгу по ссылке семьи
    account.current = session("acc-own", "owner");
    expect(await payGate(f.token, f.id)).toEqual({ ok: true });
  });

  it("payGate: сбой проверки или снятая личная ссылка — кнопки как раньше (отказ даст сервер)", async () => {
    accounts.on = true;
    const f = await newFamily();
    accounts.owner.add(f.id);
    const t = "9".repeat(64);
    links.set(t, { familyId: f.id, kind: "member", accountId: "acc-gone" }); // роли нет — участника убрали
    expect(await payGate(t, f.id)).toEqual({ ok: true });
  });

  it("canWriteHere: читатель — нет; рассказчик по ссылке, соавтор, владелец — да; флаг выключен — да", async () => {
    const f = await newFamily();
    accounts.owner.add(f.id);
    const reader = personal(f.id, "acc-reader", "viewer", "a1".repeat(32));
    expect(await canWriteHere(reader, f.id)).toBe(true); // флаг выключен — как до Т10
    accounts.on = true;
    expect(await canWriteHere(reader, f.id)).toBe(false);
    expect(await canWriteHere(f.token, f.id)).toBe(true);
    expect(await canWriteHere(personal(f.id, "acc-co", "editor", "b2".repeat(32)), f.id)).toBe(true);
    expect(await canWriteHere(personal(f.id, "acc-own", "owner", "c3".repeat(32)), f.id)).toBe(true);
    // вошёл читатель и открыл книгу по ссылке семьи — тоже читатель
    account.current = session("acc-reader", "viewer");
    expect(await canWriteHere(f.token, f.id)).toBe(false);
  });
});

describe("Р5б: rodActor — кто по ссылке видит Род (флаг rod_v1)", () => {
  const T1 = "e2".repeat(32);
  const setup = async (flags = "rod_v1") => {
    vi.stubEnv("FLAGS_ON", flags);
    accounts.on = true;
    const f = await newFamily();
    accounts.owner.add(f.id);
    return f;
  };
  const signIn = (id: string, f: string, role: string | null) => {
    if (role) accounts.roles.set(`${f}:${id}`, role);
    account.current = { accountId: id, fresh: false, service: { role: async (x, a) => accounts.roles.get(`${x}:${a}`) ?? null } };
  };

  it("владелец и соавтор этой книги — да; читатель и посторонний — нет", async () => {
    const f = await setup();
    for (const role of ["owner", "editor"]) {
      signIn("acc-x", f.id, role);
      expect(await rodActor(f.token)).toMatchObject({ familyId: f.id, actor: { kind: "member", role } });
    }
    signIn("acc-x", f.id, "viewer");
    expect(await rodActor(f.token)).toBeNull();
    signIn("acc-y", f.id, null);
    expect(await rodActor(f.token)).toBeNull();
  });

  it("ни одна ссылка сама Рода не открывает — и с включённым показом древа семьи рассказчику", async () => {
    const f = await setup("rod_v1,family_tree");
    await linkStore()!.setNarratorTree(f.id, "acc-own");
    expect(await rodActor(f.token)).toBeNull();
    for (const role of ["owner", "editor"]) {
      accounts.roles.set(`${f.id}:acc-z`, role);
      links.set(T1, { familyId: f.id, kind: "member", accountId: "acc-z" });
      expect(await rodActor(T1)).toBeNull(); // личная ссылка участника без его входа
    }
    links.set(T1, { familyId: f.id, kind: "kiosk", accountId: null });
    expect(await rodActor(T1)).toBeNull();
    for (const bad of [null, undefined, "", "0".repeat(64)]) expect(await rodActor(bad)).toBeNull();
  });

  it("флаг или вход выключены — null; сбой проверки роли — тоже", async () => {
    const f = await setup("family_tree");
    signIn("acc-x", f.id, "owner");
    expect(await rodActor(f.token)).toBeNull();
    vi.stubEnv("FLAGS_ON", "rod_v1");
    accounts.on = false;
    expect(await rodActor(f.token)).toBeNull();
    accounts.on = true;
    expect(await rodActor(f.token)).not.toBeNull();
    account.current = { accountId: "acc-x", fresh: false, service: { role: async () => Promise.reject(new Error("нет связи")) } };
    expect(await rodActor(f.token)).toBeNull();
  });

  it("управлять Родом (rod_manage): владелец — со свежим кодом, соавтор — нет", async () => {
    const f = await setup();
    signIn("acc-x", f.id, "owner");
    await expect(requireFamilyDanger(f.token, "rod_manage")).rejects.toMatchObject({ verdict: "need_reauth" });
    account.current!.fresh = true;
    expect(await requireFamilyDanger(f.token, "rod_manage")).toBeTruthy();
    signIn("acc-e", f.id, "editor");
    account.current!.fresh = true;
    await expect(requireFamilyDanger(f.token, "rod_manage")).rejects.toMatchObject({ verdict: "need_owner" });
  });
});

describe("Р3б: treeFamilyActor — кто по ссылке видит древо семьи (флаг family_tree)", () => {
  const T1 = "e1".repeat(32);
  async function owned(on: boolean) {
    vi.stubEnv("FLAGS_ON", "family_tree");
    accounts.on = true;
    const f = await newFamily();
    accounts.owner.add(f.id);
    if (on) await linkStore()!.setNarratorTree(f.id, "acc-own");
    return f;
  }
  const signIn = (id: string, f: string, role: string) => {
    accounts.roles.set(`${f}:${id}`, role);
    account.current = { accountId: id, fresh: false, service: { role: async (x, a) => accounts.roles.get(`${x}:${a}`) ?? null } };
  };

  it("рассказчик по ссылке семьи — только если владелец этой книги включил переключатель", async () => {
    expect(await treeFamilyActor((await owned(false)).token)).toBeNull();
    const f = await owned(true);
    expect(await treeFamilyActor(f.token)).toMatchObject({ familyId: f.id, actor: { kind: "link", narrator: true } });
  });

  it("вошёл участник — его роль, переключатель ни при чём; вошёл посторонний — рассказчик", async () => {
    const f = await owned(false);
    for (const role of ["owner", "editor", "viewer"]) {
      signIn("acc-x", f.id, role);
      expect(await treeFamilyActor(f.token)).toMatchObject({ actor: { kind: "member", role, accountId: "acc-x" } });
    }
    accounts.roles.clear();
    expect(await treeFamilyActor(f.token)).toBeNull();
    await linkStore()!.setNarratorTree(f.id, "acc-own");
    expect(await treeFamilyActor(f.token)).toMatchObject({ actor: { kind: "link" } });
  });

  it("личная ссылка участника без входа и ссылка центра переключателем не открываются", async () => {
    const f = await owned(true);
    accounts.roles.set(`${f.id}:acc-reader`, "viewer");
    links.set(T1, { familyId: f.id, kind: "member", accountId: "acc-reader" });
    expect(await treeFamilyActor(T1)).toBeNull();
    links.set(T1, { familyId: f.id, kind: "kiosk", accountId: null });
    expect(await treeFamilyActor(T1)).toBeNull();
  });

  it("сменился владелец, книга без владельца, вход или флаг выключены, нет ссылки, сбой — null", async () => {
    const f = await owned(true);
    const was = accounts.ownerId;
    accounts.ownerId = async () => "acc-heir";
    expect(await treeFamilyActor(f.token)).toBeNull();
    accounts.ownerId = async () => Promise.reject(new Error("база не ответила"));
    expect(await treeFamilyActor(f.token)).toBeNull();
    accounts.ownerId = was;
    expect(await treeFamilyActor(f.token)).not.toBeNull();
    accounts.owner.clear();
    expect(await treeFamilyActor(f.token)).toBeNull();
    accounts.owner.add(f.id);
    accounts.on = false;
    expect(await treeFamilyActor(f.token)).toBeNull();
    accounts.on = true;
    vi.stubEnv("FLAGS_ON", "none");
    expect(await treeFamilyActor(f.token)).toBeNull();
    for (const t of [null, undefined, "", "0".repeat(64)]) expect(await treeFamilyActor(t)).toBeNull();
  });
});
