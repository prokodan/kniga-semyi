// 3А: «Слить в прод» — правка текста ИИ попадает в main (= сразу к семьям): только суперадмин, свежий код и ответ на вопрос.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${decodeURIComponent(to).replace(/\+/g, " ")}`);
  },
}));
vi.mock("@/lib/flags", () => ({ flag: () => true }));

const box = vi.hoisted(() => ({ role: "superadmin" as "superadmin" | "lab" | "support", staff: null as null | { fresh: boolean }, calls: [] as string[] }));
vi.mock("@/lib/staff/server", () => ({ currentStaff: async () => box.staff }));
vi.mock("@/lib/authz/server", async () => {
  const { can } = await import("@/lib/authz/can");
  const actor = () => ({ kind: box.role, staffId: "s1", via: "staff", grants: [] }) as never;
  return {
    allowed: async (_t: string, need: never) => (can(actor(), need) === "ok"),
    requireActor: async (_t: string, need: never) => {
      if (can(actor(), need) !== "ok") throw new Error("нет прав");
      return actor();
    },
  };
});
vi.mock("../../ai/_lib/session", () => ({ isLab: async () => box.role !== "support" }));
vi.mock("@/lib/quality/proposal-eval", async (orig) => ({ ...(await orig<object>()), approvalGate: () => ({ ok: true }) }));
vi.mock("../../languages/_lib/decisions", () => ({ reopenCards: async () => void box.calls.push("reopen") }));
vi.mock("./_lib/store", () => ({
  getProposal: async (id: string) => ({ id, pair: "ru-kk", status: "ready", pr_number: 77, findings: ["f"], eval_before: null, eval_after: null }),
  prInfo: async () => ({ pr: { state: "open", merged: false, draft: false, head_sha: "abc", mergeable: true }, checks: [] }),
  mergeToken: () => "t",
  mergePr: async () => void box.calls.push("mergePr"),
  closePr: async () => void box.calls.push("closePr"),
  updateProposal: async () => void box.calls.push("update"),
  releaseFindings: async () => (box.calls.push("release"), 1),
}));

const { approveAction, rejectAction } = await import("./actions");
const ID = "11111111-1111-4111-8111-111111111111";
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ id: ID, ...o })) fd.set(k, v);
  return fd;
};

beforeEach(() => {
  box.role = "superadmin";
  box.staff = null;
  box.calls.length = 0;
});

describe("слить правку в прод", () => {
  it("суперадмин ответил «да» — слито", async () => {
    await expect(approveAction(form({ confirm: "yes" }))).rejects.toThrow(/tone=ok/);
    expect(box.calls).toEqual(["mergePr", "update"]);
  });

  it("без ответа на вопрос — не сливаем", async () => {
    await expect(approveAction(form({}))).rejects.toThrow(/Ничего не изменилось/);
    expect(box.calls).toEqual([]);
  });

  it.each(["lab", "support"] as const)("%s слить не может", async (role) => {
    box.role = role;
    await expect(approveAction(form({ confirm: "yes" }))).rejects.toThrow(/to:/);
    expect(box.calls).toEqual([]);
  });

  it("сотрудник со старым кодом — сначала войти заново", async () => {
    box.staff = { fresh: false };
    await expect(approveAction(form({ confirm: "yes" }))).rejects.toThrow(/код/);
    expect(box.calls).toEqual([]);
  });
});

describe("отклонить правку", () => {
  it("«вернуть находки» возвращает карточки в «Решить»", async () => {
    await expect(rejectAction(form({ confirm: "77", reason: "неудачно", findings: "reopen" }))).rejects.toThrow(/tone=ok/);
    expect(box.calls).toEqual(expect.arrayContaining(["update", "release", "reopen", "closePr"]));
  });

  it("лаборатория чужое решение не отменяет", async () => {
    box.role = "lab";
    await expect(rejectAction(form({ confirm: "77", reason: "неудачно", findings: "dismiss" }))).rejects.toThrow(/суперадмин/);
    expect(box.calls).toEqual([]);
  });
});
