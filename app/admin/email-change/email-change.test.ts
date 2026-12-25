// Ф9 (#2042): страницы и действия смены почты без самих правил (они — в lib/db/staff/email-change.test.ts): кто может нажать, что видно
// без флага и что «Это не я» работает даже без него.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/lib/authz/can";
import type { Actor, Need } from "@/lib/authz/types";

const box = vi.hoisted(() => ({
  on: true,
  actor: null as unknown,
  staff: null as null | { row: { id: string }; fresh: boolean },
  state: "gone" as string,
  calls: [] as string[],
}));
const call = (name: string, value: unknown) => {
  box.calls.push(name);
  return Promise.resolve({ ok: true, value });
};
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${decodeURIComponent(to.replaceAll("+", " "))}`);
  },
  notFound: () => {
    throw new Error("404");
  },
}));
vi.mock("@/lib/authz/server", () => ({
  requireActor: async (_k: string, need: Need) => {
    if (can(box.actor as Actor, need) !== "ok") throw new Error("нет прав");
    return box.actor;
  },
}));
vi.mock("@/lib/staff/server", () => ({ staffOn: () => true, currentStaff: async () => box.staff }));
vi.mock("@/lib/auth/server", () => ({ clientIp: () => "203.0.113.1" }));
vi.mock("@/lib/flags/preview", () => ({ designV3: async () => false }));
vi.mock("@/lib/i18n/server", () => ({ getT: async () => ({ t: (k: string) => k, lang: "ru" }) }));
vi.mock("@/lib/staff/email-change-server", () => ({
  supportEmailOn: () => box.on,
  emailChange: () => ({
    find: () => call("find", { accountId: "acc" }),
    start: () => call("start", { id: "c", oldRejected: false, shown: [] }),
    resend: () => call("resend", { shown: [] }),
    approve: () => call("approve", null),
    stopByStaff: () => call("stop", null),
    confirmView: async () => ({ state: box.state, notBefore: null }),
    cancelView: async () => ({ state: box.state }),
    confirm: () => call("confirm", null),
    cancel: async () => {
      box.calls.push("cancel");
      return "stopped";
    },
  }),
}));
import { approveChangeAction, findAccountAction, resendLetterAction, startChangeAction, stopChangeAction } from "./actions";
import { confirmEmailAction } from "@/app/email-change/confirm/[secret]/actions";
import ConfirmEmailPage from "@/app/email-change/confirm/[secret]/page";
import { stopEmailAction } from "@/app/email-change/stop/[secret]/actions";
import StopEmailPage from "@/app/email-change/stop/[secret]/page";

const SECRET = "a".repeat(64);
const support = { kind: "operator", staffId: "s", via: "staff" };
const pin = { kind: "superadmin", staffId: "pin", via: "pin", grants: [] };
const fd = (o: Record<string, string> = {}) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const go = (p: Promise<unknown>) => p.then(() => "ok", (e: Error) => e.message); // prettier-ignore
const page = (P: typeof StopEmailPage) => go(P({ params: Promise.resolve({ secret: SECRET }), searchParams: Promise.resolve({}) }));
const FRESH = { find: findAccountAction, start: startChangeAction, resend: resendLetterAction, approve: approveChangeAction };

describe("смена почты через поддержку: экраны и кнопки", () => {
  beforeEach(() => {
    Object.assign(box, { on: true, actor: support, staff: { row: { id: "s" }, fresh: true }, state: "gone", calls: [] });
  });

  it("поддержка со свежим кодом — действия доходят до правил", async () => {
    expect(await go(findAccountAction(null, fd()))).toBe("to:/admin/email-change?account=acc");
    for (const name of ["start", "resend", "approve"] as const) expect(await go(FRESH[name](null, fd()))).toBe("ok");
    expect(await go(stopChangeAction(null, fd()))).toBe("ok");
    expect(box.calls).toEqual(["find", "start", "resend", "approve", "stop"]);
  });

  it("лаборатория, запасной PIN, несвежий код и выключенный флаг — ни одно действие не выполнено", async () => {
    for (const [o, answer] of [
      [{ actor: { kind: "lab", staffId: "l", via: "staff" } }, "Нет прав"],
      [{ actor: pin, staff: null }, "не по PIN"],
      [{ staff: { row: { id: "s" }, fresh: false } }, "войдите кодом ещё раз"],
      [{ on: false }, "to:/admin"],
    ] as const) {
      Object.assign(box, { on: true, actor: support, staff: { row: { id: "s" }, fresh: true } }, o);
      for (const act of Object.values(FRESH)) expect(await go(act(null, fd()))).toContain(answer);
    }
    expect(box.calls).toEqual([]);
  });

  it("остановить можно и без свежего кода, но не по PIN", async () => {
    box.staff = { row: { id: "s" }, fresh: false };
    expect(await go(stopChangeAction(null, fd()))).toBe("ok");
    Object.assign(box, { actor: pin, staff: null });
    expect(await go(stopChangeAction(null, fd()))).toContain("не по PIN");
    expect(box.calls).toEqual(["stop"]);
  });

  it("без флага: страницы кода нет и код не проверяется, а «Это не я» по настоящей ссылке работает", async () => {
    box.on = false;
    for (const state of ["enter", "waiting", "gone"]) {
      box.state = state;
      expect(await page(ConfirmEmailPage)).toBe("404");
    }
    expect(await go(confirmEmailAction(fd({ secret: SECRET, code: "123456" })))).toBe("to:/");
    box.state = "gone";
    expect(await page(StopEmailPage)).toBe("404");
    box.state = "can";
    expect(await page(StopEmailPage)).toBe("ok");
    expect(await go(stopEmailAction(fd({ secret: SECRET })))).toBe(`to:/email-change/stop/${SECRET}`);
    expect(box.calls).toEqual(["cancel"]);
  });

  it("открыть ссылку мало: показ страниц ничего не меняет, а чужой вид ссылки до правил не доходит", async () => {
    box.state = "enter";
    expect(await page(ConfirmEmailPage)).toBe("ok");
    box.state = "can";
    expect(await page(StopEmailPage)).toBe("ok");
    for (const secret of ["", "x", `${SECRET}0`, SECRET.toUpperCase()]) {
      expect(await go(confirmEmailAction(fd({ secret, code: "123456" })))).toBe("to:/");
      expect(await go(stopEmailAction(fd({ secret })))).toBe("to:/");
    }
    expect(box.calls).toEqual([]);
  });
});
