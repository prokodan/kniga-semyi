// #1947: у «ИИ» нет своего входа и выхода — только /admin. 3А: выключить провайдера или шаг может только суперадмин и после вопроса.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { can } from "@/lib/authz/can";
import type { Actor, Need } from "@/lib/authz/types";

const box = vi.hoisted(() => ({ actor: null as unknown, bot: [] as string[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  unstable_rethrow: () => undefined,
  unstable_isUnrecognizedActionError: () => false,
}));
const ok = (need: Need) => box.actor !== null && can(box.actor as Actor, need) === "ok";
vi.mock("@/lib/authz/server", () => ({ STAFF_VIEW: { action: "service_view" }, allowed: async (_k: string, need: Need) => ok(need) }));
vi.mock("./_lib/session", () => ({ isAdminConfigured: () => true, isAdmin: async () => ok({ action: "service_view" }), isLab: async () => ok({ action: "lab" }) }));
vi.mock("@/lib/privacy/server", () => ({ envLabel: () => "тест", sendAccessAlert: async (t: string) => void box.bot.push(t) }));
import { getAdminSource } from "./_lib/data";
import * as actions from "./actions";
import AiPage from "./page";

const LAB = { kind: "lab", staffId: "l", via: "staff" };
const SUPER = { kind: "superadmin", staffId: "s", via: "staff", grants: [] };
const PIN = { kind: "superadmin", staffId: "pin", via: "pin", grants: [] };

const said = async (p: Promise<unknown>) => {
  const to = await p.then(
    () => "",
    (e: Error) => e.message,
  );
  const u = new URL(to.replace(/^to:/, ""), "http://x");
  return { path: u.pathname, ok: u.searchParams.get("ok"), err: u.searchParams.get("err") };
};
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
const step = async (s: string) => (await getAdminSource().listRoutes()).find((r) => r.step === s)!.enabled;

describe("/admin/ai (#1947)", () => {
  beforeEach(() => {
    box.actor = null;
    box.bot = [];
  });

  it("без входа страница и действия ведут на /admin; своих входа и выхода нет", async () => {
    expect((await said(AiPage({ searchParams: Promise.resolve({}) }))).path).toBe("/admin");
    expect((await said(actions.toggleRoute(form({ step: "assemble", enabled: "false", confirm: "yes" })))).path).toBe("/admin");
    expect(Object.keys(actions)).not.toContain("login");
    expect(Object.keys(actions)).not.toContain("logout");
  });

  it("лаборатория шаг и провайдера не выключает, даже с ответом на вопрос", async () => {
    box.actor = LAB;
    expect((await said(actions.toggleRoute(form({ step: "assemble", enabled: "false", confirm: "yes" })))).err).toContain("только суперадмин");
    expect((await said(actions.toggleProvider(form({ provider: "gemini", enabled: "false", confirm: "yes" })))).err).toContain("только суперадмин");
    expect(await step("assemble")).toBe(true);
    expect(box.bot).toEqual([]);
  });

  it("суперадмин: без ответа на вопрос — ничего; с ответом — выключено и строка в бот; включить обратно — без вопроса", async () => {
    for (const actor of [SUPER, PIN]) {
      box.actor = actor;
      box.bot = [];
      expect((await said(actions.toggleRoute(form({ step: "assemble", enabled: "false" })))).err).toContain("Ничего не изменилось");
      expect(await step("assemble")).toBe(true);
      expect((await said(actions.toggleRoute(form({ step: "assemble", enabled: "false", confirm: "yes" })))).ok).toBeTruthy();
      expect(await step("assemble")).toBe(false);
      expect(box.bot).toEqual(["⚙️ ИИ (тест): шаг assemble выключен"]);
      expect((await said(actions.toggleRoute(form({ step: "assemble", enabled: "true" })))).ok).toBeTruthy();
      expect(await step("assemble")).toBe(true);
    }
  });
});
