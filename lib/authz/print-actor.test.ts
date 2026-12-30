// П0 (docs/v3/PRINT.md §5): кто пришёл в кабинет типографии и что ему открыто. Память процесса, типографии вымышлены.
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined) }),
  headers: async () => new Headers(),
}));
const account: { current: { accountId: string; fresh: boolean; service: { role: () => Promise<null> } } | null } = { current: null };
vi.mock("@/lib/auth/server", () => ({ currentAccount: async () => account.current, accountsOn: () => false, authService: () => ({ ok: false }) }));

import { ADMIN_COOKIE, makeSessionToken } from "@/app/admin/ai/_lib/pin";
import { partnerRow, resetPrintMemory, type PrintMemory } from "@/lib/db/print/memory";
import { PARTNER_COOKIE, PARTNER_VIEW_COOKIE } from "@/lib/print/cookies";
import type { PartnerRole, PartnerStatus } from "@/lib/print/types";
import { makePrintViewPass } from "@/lib/print/view-pass";
import { pinStaffId } from "./actor";
import { AuthzError, printVisit, requirePartner, requirePrintStaff } from "./server";

const AUTH = "print-actor-auth-pepper-0123456789abcdef";
const ENV = { FLAGS_ON: "print_partners_v1", ADMIN_PIN: "admin-pin-1", AUTH_PEPPER: AUTH, TOKEN_PEPPER: "print-actor-pepper-0123456789abcdef", ACCOUNT_KEY: "ab".repeat(32), DATABASE_URL: "", SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_URL: "" };
let m: PrintMemory;

beforeEach(() => {
  jar.clear();
  account.current = null;
  m = resetPrintMemory();
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
});
afterEach(() => vi.unstubAllEnvs());

function partner(status: PartnerStatus = "active"): string {
  const p = partnerRow({ status });
  m.print_partners.push(p);
  return p.id;
}
function login(fresh: boolean, ...of: [string, PartnerRole][]) {
  const accountId = randomUUID();
  of.forEach(([partner_id, role], i) => m.print_members.push({ partner_id, account_id: accountId, role, added_by: null, created_at: new Date(i).toISOString(), removed_at: null }));
  account.current = { accountId, fresh, service: { role: async () => null } };
}
const adminIn = () => jar.set(ADMIN_COOKIE, makeSessionToken(ENV.ADMIN_PIN));
const verdict = async (a: Parameters<typeof printVisit>[0]) => (await printVisit(a)).verdict;

describe("кабинет типографии", () => {
  it("флаг выключен — раздела нет ни у кого", async () => {
    login(true, [partner(), "manager"]);
    adminIn();
    vi.stubEnv("FLAGS_ON", "none");
    expect(await verdict("print_view")).toBe("off");
    await expect(requirePrintStaff("print_orders")).rejects.toMatchObject({ verdict: "off" });
  });

  it("не вошёл, вошёл без места, место сняли — никого", async () => {
    expect(await verdict("print_view")).toBe("no_actor");
    login(true);
    expect(await verdict("print_view")).toBe("no_actor");
    login(true, [partner(), "staff"]);
    expect(await verdict("print_view")).toBe("ok");
    m.print_members.at(-1)!.removed_at = new Date().toISOString();
    expect(await verdict("print_view")).toBe("no_actor");
  });

  it("сотрудник — заказы; тариф, расчёты и люди — у руководителя, люди со свежим кодом", async () => {
    login(true, [partner(), "staff"]);
    expect([await verdict("print_view"), await verdict("print_tariff"), await verdict("print_settle"), await verdict("print_people")]).toEqual(["ok", "forbidden", "forbidden", "forbidden"]);
    login(false, [partner(), "manager"]);
    expect([await verdict("print_tariff"), await verdict("print_settle"), await verdict("print_people")]).toEqual(["ok", "ok", "need_reauth"]);
    login(true, [partner(), "manager"]);
    expect(await verdict("print_people")).toBe("ok");
  });

  it("партнёр — только свой: cookie с чужим id ничего не открывает, из двух своих выбирает", async () => {
    const [a, b, other] = [partner(), partner(), partner()];
    login(true, [a, "manager"], [b, "manager"]);
    expect((await requirePartner("print_view")).partner.id).toBe(a);
    jar.set(PARTNER_COOKIE, b);
    expect((await requirePartner("print_view")).partner.id).toBe(b);
    jar.set(PARTNER_COOKIE, other);
    expect((await requirePartner("print_view")).partner.id).toBe(a);
  });

  it("пауза — новых не берут; закрыт — только посмотреть и сверить деньги", async () => {
    login(true, [partner("paused"), "manager"]);
    expect([await verdict("print_accept"), await verdict("print_work")]).toEqual(["forbidden", "ok"]);
    login(true, [partner("closed"), "manager"]);
    expect([await verdict("print_view"), await verdict("print_settle"), await verdict("print_tariff")]).toEqual(["ok", "ok", "forbidden"]);
    await expect(requirePartner("print_work")).rejects.toBeInstanceOf(AuthzError);
  });
});

describe("команда", () => {
  it("просмотр кабинета: только с cookie этого же сотрудника; без людей, файлов и действий", async () => {
    const p = partner();
    const token = makeSessionToken(ENV.ADMIN_PIN);
    jar.set(PARTNER_VIEW_COOKIE, makePrintViewPass(AUTH, p, pinStaffId(token)));
    expect(await verdict("print_view")).toBe("no_actor");
    jar.set(ADMIN_COOKIE, token);
    const { entry } = await printVisit("print_view");
    expect(entry).toMatchObject({ actor: { role: "print_view", partnerId: p }, partner: { id: p } });
    for (const a of ["print_work", "print_file", "print_delivery", "print_people"] as const) expect(await verdict(a), a).toBe("forbidden");
    jar.set(PARTNER_VIEW_COOKIE, makePrintViewPass(AUTH, p, "другой"));
    expect(await verdict("print_view")).toBe("no_actor");
  });

  it("в админку печати партнёр не попадает", async () => {
    login(true, [partner(), "manager"]);
    await expect(requirePrintStaff("print_orders")).rejects.toMatchObject({ verdict: "no_actor" });
  });
});
