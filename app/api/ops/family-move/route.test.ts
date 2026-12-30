// #1717: переезд, запущенный из workflow, виден семье в журнале доступа — как запуск кнопкой в /admin/families.
import { beforeEach, describe, expect, it, vi } from "vitest";

const box = vi.hoisted(() => ({ created: true, ok: true, log: [] as Record<string, unknown>[], logFails: false, center: [] as unknown[] }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/observability/server", () => ({ reportServerError: () => undefined }));
vi.mock("@/lib/db/access-log", () => ({
  appendAccessLog: async (row: Record<string, unknown>) => {
    if (box.logFails) throw new Error("db down");
    box.log.push(row);
  },
}));
const status = { state: "planned", from: "eu", to: "kz1" };
const answer = () => (box.ok ? { ok: true, status, created: box.created } : { ok: false, reason: "preflight:flag", message: "нет" });
vi.mock("@/lib/regions/move/server", () => ({
  moveFamily: async () => answer(),
  rollbackFamilyMove: async () => answer(),
  moveFamilyPlan: async () => ({ verdict: "ok", files: 0 }),
  moveStatus: async () => null,
  moveCenter: async (step: string, r: unknown) => (box.center.push([step, r]), { ok: true, state: "here" }),
}));
import { POST } from "./route";

const F = "f1000000-0000-4000-8000-000000000001";
async function call(body: Record<string, unknown>) {
  const r = await POST(new Request("http://x/api/ops/family-move", { method: "POST", headers: { authorization: "Bearer s3cret" }, body: JSON.stringify({ family: F, to: "kz1", ...body }) }));
  return (await r.json()) as Record<string, unknown>;
}

describe("family-move: журнал семьи (#1717)", () => {
  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    Object.assign(box, { created: true, ok: true, log: [], logFails: false });
  });

  it("запуск и откат — по одной строке: сервис, регионы, код причины", async () => {
    await call({ action: "start", apply: true, reason: "support" });
    await call({ action: "rollback", apply: true, reason: "owner_request" });
    expect(box.log).toMatchObject([
      { actor_kind: "system", family_id: F, action: "move_request", resource: "region:eu->kz1", reason_code: "support" },
      { actor_kind: "system", family_id: F, action: "move_rollback", resource: "region:kz1->eu", reason_code: "owner_request" },
    ]);
  });

  it("ничего не произошло — строки нет: dry run, отказ, повтор идущего переезда", async () => {
    await call({ action: "start" });
    await call({ action: "plan" });
    await call({ action: "status" });
    box.ok = false;
    await call({ action: "start", apply: true });
    await call({ action: "rollback", apply: true });
    Object.assign(box, { ok: true, created: false });
    await call({ action: "start", apply: true });
    expect(box.log).toEqual([]);
  });

  it("журнал не записался — переезд идёт, ответ об этом говорит", async () => {
    box.logFails = true;
    expect(await call({ action: "start", apply: true })).toMatchObject({ ok: true, journaled: false });
  });
});

describe("переезд центра (#1819)", () => {
  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    box.center = [];
  });

  it("без apply — только план; с apply — ровно тот шаг, который просили", async () => {
    const go = { org: "centeraaaaaaaa", from: "eu", to: "kz1" };
    for (const action of ["center-plan", "center-start", "center-run", "center-undo"]) expect(await call({ action, org: go.org })).toMatchObject({ dryRun: true });
    expect(box.center).toEqual(Array(4).fill(["plan", go]));
    box.center = [];
    for (const action of ["center-plan", "center-start", "center-run", "center-undo"]) await call({ action, org: go.org, apply: true });
    expect(box.center).toEqual(["plan", "start", "run", "undo"].map((s) => [s, go]));
  });

  it("неверный центр или регион — отказ; без секрета — тоже", async () => {
    for (const bad of [{ org: "A b" }, { org: undefined }, { org: "centeraaaaaaaa", from: "../x" }, { org: "centeraaaaaaaa", to: "" }]) {
      expect(await call({ action: "center-start", apply: true, ...bad })).toMatchObject({ error: "bad_request" });
    }
    const r = await POST(new Request("http://x/api/ops/family-move", { method: "POST", body: JSON.stringify({ action: "center-start", org: "centeraaaaaaaa", to: "kz1", apply: true }) }));
    expect(r.status).toBe(401);
    expect(box.center).toEqual([]);
  });
});
