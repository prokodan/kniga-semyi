// 3А: флаг семьи меняет только суперадмин; строка журнала — до правки, не записалась — флаг прежний.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/lib/authz/can";
import type { Actor, Need } from "@/lib/authz/types";

const box = vi.hoisted(() => ({ actor: null as unknown, order: [] as string[], logFails: false }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
}));
vi.mock("@/lib/authz/server", () => ({ allowed: async (_k: string, need: Need) => can(box.actor as Actor, need) === "ok" }));
vi.mock("../_lib/privacy", () => ({ adminActorId: async () => "me", ipHash: () => "ip" }));
vi.mock("../ai/_lib/session", () => ({ isAdmin: async () => true }));
vi.mock("@/lib/db/access-log", () => ({
  appendAccessLog: async (r: { action: string; resource: string; actor_kind: string }) => {
    if (box.logFails) throw new Error("db down");
    box.order.push(`${r.actor_kind} ${r.action} ${r.resource}`);
  },
}));
vi.mock("./_lib/load", () => ({
  setFamilyLab: async (_f: string, n: string, on: boolean) => void box.order.push(`set ${n} ${on}`),
  clearFamilyLabOff: async (_f: string, n: string) => void box.order.push(`clear ${n}`),
}));
import { labAction } from "./lab-action";

const FAMILY = "11111111-1111-4111-8111-111111111111";
async function press(lab: string) {
  const fd = new FormData();
  fd.set("family", FAMILY);
  fd.set("lab", lab);
  const to = await labAction(fd).then(
    () => "",
    (e: Error) => e.message,
  );
  const q = new URL(to.replace(/^to:/, ""), "http://x").searchParams;
  return { ok: q.get("ok"), err: q.get("err") };
}

describe("флаг семьи", () => {
  beforeEach(() => {
    box.order = [];
    box.logFails = false;
  });

  it("лаборатория и оператор — отказ, ничего не записано", async () => {
    for (const actor of [
      { kind: "lab", staffId: "l", via: "staff" },
      { kind: "operator", staffId: "o", via: "staff" },
    ]) {
      box.actor = actor;
      expect((await press("on:third_lang")).err).toContain("только суперадмин");
    }
    expect(box.order).toEqual([]);
  });

  it("суперадмин (и по PIN): сначала журнал, потом флаг", async () => {
    box.actor = { kind: "superadmin", staffId: "pin", via: "pin", grants: [] };
    expect((await press("on:third_lang")).ok).toContain("включён");
    expect(box.order).toEqual(["superadmin family_flag flag:third_lang:on", "set third_lang true"]);
  });

  it("журнал не записался — флаг прежний", async () => {
    box.actor = { kind: "superadmin", staffId: "s", via: "staff", grants: [] };
    box.logFails = true;
    expect((await press("off:third_lang")).err).toContain("флаг не изменён");
    expect(box.order).toEqual([]);
  });
});
