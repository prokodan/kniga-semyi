// #1948 (решение Данила 25.12): сообщения семей читают оператор и суперадмин, лаборатория — нет.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/lib/authz/can";
import type { Actor, Need } from "@/lib/authz/types";

const box = vi.hoisted(() => ({ actor: null as unknown, read: 0 }));
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  notFound: () => {
    throw new Error("404");
  },
}));
vi.mock("@/lib/community/server", () => ({
  communityOn: () => true,
  listFeedback: async () => {
    box.read++;
    return [];
  },
}));
vi.mock("@/lib/authz/server", () => ({ STAFF_VIEW: { action: "service_view" }, allowed: async (_k: string, need: Need) => can(box.actor as Actor, need) === "ok" }));
vi.mock("../ai/_lib/session", () => ({ isAdminConfigured: () => true, isAdmin: async () => can(box.actor as Actor, { action: "service_view" }) === "ok" }));
import FeedbackPage from "./page";

const open = () => FeedbackPage().then(() => "открыта", (e: Error) => e.message); // prettier-ignore

describe("/admin/feedback (#1948)", () => {
  beforeEach(() => {
    box.read = 0;
  });

  it("лаборатория уходит на /admin, тексты семей не читаются", async () => {
    box.actor = { kind: "lab", staffId: "l", via: "staff" };
    expect(await open()).toBe("to:/admin");
    expect(box.read).toBe(0);
  });

  it("оператор и суперадмин (кодом и по PIN) — открыта", async () => {
    for (const actor of [
      { kind: "operator", staffId: "o", via: "staff" },
      { kind: "superadmin", staffId: "s", via: "staff", grants: [] },
      { kind: "superadmin", staffId: "pin", via: "pin", grants: [] },
    ]) {
      box.actor = actor;
      expect(await open()).toBe("открыта");
    }
  });
});
