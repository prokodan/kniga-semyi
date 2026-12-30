// #1946: форма «Добавить сотрудника» с почтой последнего суперадмина и другой ролью снимала последнего суперадмина.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStaffStore } from "@/lib/staff/memory";
import type { StaffRole } from "@/lib/staff/types";

const box = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
}));
vi.mock("@/lib/db/staff", () => ({ staffStore: () => box.store }));
vi.mock("@/lib/staff/server", () => ({ staffHasSuperadmin: async () => true, staffOn: () => true, currentStaff: async () => null }));
vi.mock("@/lib/privacy/server", () => ({ envLabel: () => "тест", sendAccessAlert: async () => ({ sent: true }) }));
vi.mock("@/lib/auth/server", () => ({ authService: () => ({ ok: true, service: { staffEmail: (e: string) => ({ emailHmac: `h:${e}`, emailEnc: "v1.x" }) } }) }));
vi.mock("../_lib/super", async (orig) => ({
  ...(await orig<typeof import("../_lib/super")>()),
  superAction: async () => ({ actor: { kind: "superadmin", staffId: "me", via: "staff", grants: [] }, staff: null, ipHash: "" }),
}));
import { addStaffAction } from "./actions";

let store: MemoryStaffStore;
const put = (email: string, role: StaffRole) => store.upsertStaff({ email_hmac: `h:${email}`, email_enc: "v1.x", role, by: "t", at: "2026-12-25T00:00:00Z" });
async function add(email: string, role: StaffRole) {
  const fd = new FormData();
  fd.set("email", email);
  fd.set("role", role);
  const to = await addStaffAction(fd).then(
    () => "",
    (e: Error) => e.message,
  );
  const q = new URL(to.replace(/^to:/, ""), "http://x").searchParams;
  return { ok: q.get("ok"), err: q.get("err") };
}

describe("«Добавить сотрудника» (#1946)", () => {
  beforeEach(() => {
    box.store = store = new MemoryStaffStore();
  });

  it("почта последнего суперадмина с другой ролью — отказ, роль прежняя", async () => {
    await put("a@t.kz", "superadmin");
    expect((await add("a@t.kz", "support")).err).toContain("последний суперадмин");
    expect((await store.staffByHmac("h:a@t.kz"))?.role).toBe("superadmin");
  });

  it("суперадминов двое, та же роль и новая почта — как раньше", async () => {
    await put("a@t.kz", "superadmin");
    expect((await add("a@t.kz", "superadmin")).ok).toContain("сохранён");
    expect((await add("new@t.kz", "lab")).ok).toContain("сохранён");
    await put("b@t.kz", "superadmin");
    expect((await add("a@t.kz", "support")).ok).toContain("сохранён");
    expect(await store.activeSuperadmins()).toBe(1);
  });
});
