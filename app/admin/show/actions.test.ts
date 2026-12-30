// Ф3: «Закрытый показ» — список меняет только суперадмин со свежим кодом, каждая правка сначала попадает в журнал.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryPlatformStore } from "@/lib/staff/memory";
import type { ShowRecord } from "@/lib/show/state";

const box = vi.hoisted(() => ({ store: null as unknown, log: [] as Record<string, unknown>[], logFails: false, asked: [] as unknown[], denied: false, told: [] as string[] }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
}));
vi.mock("@/lib/db/staff", () => ({ staffStore: () => null, platformStore: () => box.store }));
vi.mock("@/lib/staff/server", () => ({ staffHasSuperadmin: async () => true, staffOn: () => true, currentStaff: async () => null }));
vi.mock("@/lib/privacy/server", () => ({ envLabel: () => "тест", sendAccessAlert: async (t: string) => (box.told.push(t), { sent: true }) }));
vi.mock("@/lib/auth/server", () => ({ authService: () => ({ ok: true, service: { staffEmail: (e: string) => (e.includes("@") ? { emailHmac: `h:${e}`, emailEnc: "v1.x" } : null) } }) }));
vi.mock("@/lib/db/auth", () => ({ authStore: () => ({ accountByHmac: async (h: string) => (h === "h:mama@t.kz" ? { id: "acc-1" } : null) }) }));
vi.mock("@/lib/db/access-log", () => ({
  appendAccessLog: async (row: Record<string, unknown>) => {
    if (box.logFails) throw new Error("журнал не ответил");
    box.log.push(row);
  },
}));
vi.mock("../_lib/super", async (orig) => ({
  ...(await orig<typeof import("../_lib/super")>()),
  superAction: async (path: string, need: unknown, o: unknown) => {
    box.asked.push([path, need, o]);
    if (box.denied) throw new Error("to:/admin/fresh");
    return { actor: { kind: "superadmin", staffId: "me", via: "staff", grants: [] }, staff: null, ipHash: "" };
  },
}));
import { addShowAccountAction, removeShowAccountAction, setShowSwitchAction } from "./actions";

let store: MemoryPlatformStore;
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
async function run(action: (fd: FormData) => Promise<unknown>, o: Record<string, string>) {
  const to = await action(form(o)).then(
    () => "",
    (e: Error) => e.message,
  );
  const q = new URL(to.replace(/^to:/, ""), "http://x").searchParams;
  return { ok: q.get("ok"), err: q.get("err") };
}
const saved = async (): Promise<ShowRecord> => JSON.parse((await store.getSetting("closed_show")) ?? "{}") as ShowRecord;

beforeEach(async () => {
  box.store = store = new MemoryPlatformStore();
  box.log.length = box.asked.length = box.told.length = 0;
  box.logFails = box.denied = false;
  await store.swapSetting("closed_show", null, JSON.stringify({ v: 1, centers: false, rod: false, aknc: false, accounts: [] }));
});

describe("список аккаунтов", () => {
  it("добавить и убрать: право суперадмина со свежим кодом, строка в журнале, почты нет ни в списке, ни в журнале, ни в боте", async () => {
    expect((await run(addShowAccountAction, { email: "mama@t.kz" })).ok).toContain("в списке");
    expect((await saved()).accounts.map((a) => a.id)).toEqual(["acc-1"]);
    expect((await run(removeShowAccountAction, { id: "acc-1" })).ok).toContain("Доступ закрыт");
    expect((await saved()).accounts).toEqual([]);
    expect(box.log.map((l) => [l.action, l.resource, l.actor_id])).toEqual([
      ["show_add", "acc-1", "me"],
      ["show_remove", "acc-1", "me"],
    ]);
    for (const l of box.log) expect(String(l.action)).toMatch(/^[a-z][a-z_]{1,29}$/); // проверка базы access_log.action
    for (const a of box.asked) expect(a).toEqual(["/admin/show", { action: "platform_manage" }, { fresh: true }]);
    expect(JSON.stringify([box.log, box.told, await saved()])).not.toContain("mama@");
  });

  it("аккаунта с такой почтой нет или это не почта — отказ, список прежний", async () => {
    expect((await run(addShowAccountAction, { email: "nikto@t.kz" })).err).toContain("Аккаунта с этой почтой нет");
    expect((await run(addShowAccountAction, { email: "мама" })).err).toContain("Проверьте почту");
    expect((await saved()).accounts).toEqual([]);
    expect(box.log).toEqual([]);
  });

  it("не суперадмин или без свежего кода — ничего не меняется", async () => {
    box.denied = true;
    for (const [a, o] of [[addShowAccountAction, { email: "mama@t.kz" }], [removeShowAccountAction, { id: "acc-1" }], [setShowSwitchAction, { key: "rod", on: "true", confirm: "yes" }]] as const) await run(a, o);
    expect(await saved()).toMatchObject({ rod: false, accounts: [] });
    expect(box.log).toEqual([]);
  });

  it("журнал не ответил — правки нет", async () => {
    box.logFails = true;
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await run(addShowAccountAction, { email: "mama@t.kz" })).err).toContain("Не сохранилось");
    expect((await saved()).accounts).toEqual([]);
  });

  it("пока правили, список поменяли в другом окне — чужая правка не затёрта", async () => {
    const other = JSON.stringify({ v: 1, centers: false, rod: false, aknc: false, accounts: [{ id: "acc-2", at: "x", by: "y" }] });
    const read = store.getSetting.bind(store);
    vi.spyOn(store, "getSetting").mockImplementationOnce(async (k) => {
      const was = await read(k);
      await store.swapSetting(k, was, other);
      return was;
    });
    expect((await run(addShowAccountAction, { email: "mama@t.kz" })).err).toContain("поменяли в другом окне");
    expect(await store.getSetting("closed_show")).toBe(other);
  });
});

describe("«Открыть всем»", () => {
  it("каждый переключатель меняет только своё; открыть — с ответом на вопрос, закрыть — сразу", async () => {
    expect((await run(setShowSwitchAction, { key: "centers", on: "true" })).err).toContain("Отметьте");
    expect(await saved()).toMatchObject({ centers: false });
    expect((await run(setShowSwitchAction, { key: "centers", on: "true", confirm: "yes" })).ok).toContain("да");
    expect(await saved()).toMatchObject({ centers: true, rod: false, aknc: false });
    expect((await run(setShowSwitchAction, { key: "centers", on: "false" })).ok).toContain("нет");
    expect(await saved()).toMatchObject({ centers: false, rod: false, aknc: false });
    expect((await run(setShowSwitchAction, { key: "accounts", on: "true", confirm: "yes" })).err).toContain("Нет такого");
    expect(box.log.map((l) => [l.action, l.resource])).toEqual([
      ["show_open", "centers"],
      ["show_close", "centers"],
    ]);
  });
});
