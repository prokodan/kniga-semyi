// 3А: открыть «Языки» или «Решить» — только посмотреть. Правка текста ИИ сливается в main (= сразу в проде) кнопкой, не при открытии.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const calls: string[] = [];
let gate: { ok: true } | { ok: false; reason: string } = { ok: true };
const kv = new Map<string, unknown>();
const P = { id: "p-1", pair: "ru-kk", status: "ready", pr_number: 77, findings: ["f-1"], eval_before: null, eval_after: null };

vi.mock("@/app/admin/quality/changes/_lib/store", () => ({
  loadProposals: async () => ({ proposals: [P] }),
  getProposal: async (id: string) => (id === P.id ? P : null),
  mergeToken: () => "t",
  prInfo: async () => ({ pr: { state: "open", merged: false, draft: false, head_sha: "abc", mergeable: true }, checks: [] }),
  mergePr: async () => void calls.push("mergePr"),
  closePr: async () => void calls.push("closePr"),
  updateProposal: async (_id: string, patch: { status?: string }) => void calls.push(`proposal:${patch.status}`),
  releaseFindings: async () => (calls.push("release"), 1),
}));
vi.mock("@/app/admin/quality/findings/_lib/store", () => ({
  canDispatch: () => true,
  dispatchPropose: async () => void calls.push("dispatch"),
  digestRepo: () => ({
    repo: {
      findings: async () => [{ id: "f-1", pair: "ru-kk", component: "prompt", status: "new", fix: { kind: "none" }, evidence: [], proposal_id: null }],
      updateFinding: async (id: string, patch: { status?: string }) => void calls.push(`finding:${id}:${patch.status}`),
    },
  }),
}));
vi.mock("@/lib/quality/proposal-eval", async (orig) => ({ ...(await orig<object>()), approvalGate: () => gate }));
vi.mock("./kv", () => ({
  kvGet: async (k: string) => kv.get(k) ?? null,
  kvSet: async (k: string, v: unknown) => (calls.push(`kv:${k}`), kv.set(k, v), true),
}));

const mod = await import("./decisions");

beforeEach(() => {
  calls.length = 0;
  kv.clear();
  kv.set("decision.auto", ["f-1"]);
  gate = { ok: true };
});

describe("очередь правок текстов ИИ", () => {
  it("готовая правка: чтение ничего не сливает и не пишет", async () => {
    expect(await mod.promptQueue()).toEqual([{ id: "p-1", pr: 77, state: "ready" }]);
    expect(calls).toEqual([]);
  });

  it("проверки красные: чтение не закрывает правку и не трогает карточку", async () => {
    gate = { ok: false, reason: "Проверка ci не зелёная (failure)." };
    expect(await mod.promptQueue()).toEqual([{ id: "p-1", pr: 77, state: "failed", reason: "Проверка ci не зелёная (failure)." }]);
    expect(calls).toEqual([]);
  });

  it("проверки идут — «ждём»", async () => {
    gate = { ok: false, reason: "Проверка e2e ещё идёт." };
    expect((await mod.promptQueue())[0]).toMatchObject({ state: "wait" });
    expect(calls).toEqual([]);
  });

  it("правок из «Решить» нет — GitHub не спрашиваем", async () => {
    kv.clear();
    expect(await mod.promptQueue()).toEqual([]);
  });

  it("«Принять» правку промпта: в ответе сказано, что в прод она уйдёт только по кнопке", async () => {
    const msg = await mod.decideCard("f-1", "accepted");
    expect(msg).not.toMatch(/сольётся сам/);
    expect(msg).toMatch(/кнопк/);
  });
});

describe("«Вернуть карточку»", () => {
  it("красная правка: закрываем, карточка возвращается с причиной", async () => {
    gate = { ok: false, reason: "Проверка ci не зелёная (failure)." };
    expect(await mod.returnPrompt("p-1")).toMatch(/вернулась/);
    expect(calls).toContain("proposal:rejected");
    expect(calls).toContain("closePr");
    expect(calls).toContain("finding:f-1:new");
    expect(calls).not.toContain("mergePr");
    expect(kv.get("decision.returned")).toMatchObject({ "f-1": expect.stringContaining("ci") });
  });

  it("если проверки уже зелёные — не закрываем", async () => {
    await expect(mod.returnPrompt("p-1")).rejects.toThrow(/готова/);
    expect(calls).toEqual([]);
  });
});
