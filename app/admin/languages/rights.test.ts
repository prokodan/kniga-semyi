// 3А (А-2, А-8, В-48): решения по языкам — только суперадмин, а то, что не вернуть одной кнопкой, сначала спрашивает.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${decodeURIComponent(to).replace(/\+/g, " ")}`);
  },
}));
vi.mock("@/lib/flags", () => ({ flag: () => true }));
const box = vi.hoisted(() => ({ role: "superadmin" as "superadmin" | "lab" | "operator", ready: false, calls: [] as string[] }));
vi.mock("@/lib/authz/server", async () => {
  const { can } = await import("@/lib/authz/can");
  const actor = () => ({ kind: box.role, staffId: "s1", via: "staff", grants: [] }) as never;
  return {
    allowed: async (_t: string, need: never) => can(actor(), need) === "ok",
    requireActor: async (_t: string, need: never) => {
      if (can(actor(), need) !== "ok") throw new Error("нет прав");
      return actor();
    },
  };
});
vi.mock("../ai/_lib/session", () => ({ isLab: async () => box.role !== "operator" }));
vi.mock("./_lib/decisions", () => ({
  DecisionError: class extends Error {},
  acceptSafe: async () => (box.calls.push("acceptSafe"), 3),
  decideCard: async () => (box.calls.push("decideCard"), "ok"),
  libraryCount: async () => 5,
  promoteVoice: async () => void box.calls.push("promoteVoice"),
  returnPrompt: async () => (box.calls.push("returnPrompt"), "ok"),
}));
vi.mock("./_lib/data", () => ({ overview: async () => ({ gates: [{ lang: "kk", stage: "off", ready: box.ready }] }) }));
vi.mock("./_lib/rewards", () => ({ acceptSession: async () => (box.calls.push("acceptSession"), { status: "sent" }) }));
vi.mock("./_lib/sources", () => ({ loadLangReport: async () => ({}) }));
vi.mock("./_lib/stages", () => ({
  StageError: class extends Error {},
  actorTag: () => "s1",
  setLangStage: async (o: { to: string; reason: string }) => (box.calls.push(`stage:${o.to}:${o.reason}`), { from: "off", to: o.to }),
}));
vi.mock("@/lib/voice/library-texts", () => ({ libraryTexts: () => [{ key: "a".repeat(32), ref: "kk:q:1" }] }));
vi.mock("@/lib/voice/promote-select", () => ({ libraryLang: () => "kk" }));
const finding = { id: "11111111-1111-4111-8111-111111111111", pair: "ru-kk", component: "prompt", status: "new", proposal_id: null };
vi.mock("../quality/findings/_lib/store", () => ({
  canDispatch: () => true,
  dispatchPropose: async () => void box.calls.push("propose"),
  digestNow: async () => (box.calls.push("digest"), { status: "idle" }),
  digestRepo: () => ({
    repo: {
      findings: async () => [finding],
      updateFinding: async () => void box.calls.push("updateFinding"),
      setFindingStatus: async () => void box.calls.push("setStatus"),
    },
  }),
}));
vi.mock("../quality/checks/_lib/store", () => ({ checkStore: () => ({ store: { revoke: async () => void box.calls.push("revokeCheck") } }), CheckLinkError: class extends Error {}, createCheckLink: vi.fn(), loadMaterials: vi.fn() }));
vi.mock("../reviews/_lib/store", async (orig) => ({ ...(await orig<object>().catch(() => ({}))), reviewStore: () => ({ store: { revokeLink: async () => void box.calls.push("revokeLink") } }) }));

const lang = await import("./actions");
const now = await import("../quality/now-actions");
const findings = await import("../quality/findings/actions");
const checks = await import("../quality/checks/actions");
const reviews = await import("../reviews/actions");

const ID = finding.id;
const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
const YES = { confirm: "yes" };

beforeEach(() => {
  box.role = "superadmin";
  box.ready = false;
  box.calls.length = 0;
});

describe("лаборатория готовит, решает суперадмин", () => {
  it.each([
    ["принять все безопасные", () => lang.acceptSafeAction(form(YES))],
    ["решение по карточке", () => lang.decideAction(form({ id: ID, verdict: "accept" }))],
    ["вернуть правку", () => lang.returnPromptAction(form({ id: ID }))],
    ["этап языка", () => lang.stageAction(form({ ...YES, layer: "book", lang: "kk", to: "eval", reason: "проба" }))],
    ["перенести запись", () => lang.promoteVoiceAction(form({ ...YES, key: "a".repeat(32) }))],
    ["принять работу", () => lang.acceptSessionAction(form({ ...YES, link: ID }))],
    ["решение по замечанию", () => now.decideAction(form({ id: ID, verdict: "accept" }))],
    ["собрать правку из принятых", () => now.proposeAcceptedAction(form({ pair: "ru-kk" }))],
    ["собрать правку", () => findings.proposeAction(form({ pair: "ru-kk" }))],
    ["скрыть замечание", () => findings.setFindingAction(form({ pair: "ru-kk", id: ID, status: "dismissed" }))],
  ])("%s — лаборатории отказ, ничего не записано", async (_name, run) => {
    box.role = "lab";
    await expect(run()).rejects.toThrow(/tone=err/);
    expect(box.calls).toEqual([]);
  });

  it("разобрать новые отзывы лаборатория может: это подготовка, не решение", async () => {
    box.role = "lab";
    await expect(findings.digestAction(form({ pair: "ru-kk" }))).rejects.toThrow(/tone=ok/);
    expect(box.calls).toEqual(["digest"]);
  });

  it("оператор на эти действия не попадает вовсе", async () => {
    box.role = "operator";
    await expect(lang.acceptSafeAction(form(YES))).rejects.toThrow("to:/admin");
    await expect(now.decideAction(form({ id: ID, verdict: "accept" }))).rejects.toThrow("to:/admin");
    expect(box.calls).toEqual([]);
  });
});

describe("сначала вопрос", () => {
  it.each([
    ["acceptSafe", (y: object) => lang.acceptSafeAction(form({ ...y }))],
    ["promoteVoice", (y: object) => lang.promoteVoiceAction(form({ ...y, key: "a".repeat(32) }))],
    ["acceptSession", (y: object) => lang.acceptSessionAction(form({ ...y, link: ID }))],
    ["stage:eval:проба", (y: object) => lang.stageAction(form({ ...y, layer: "book", lang: "kk", to: "eval", reason: "проба" }))],
  ])("%s: без ответа ничего не меняем, с ответом — меняем", async (call, run) => {
    await expect(run({})).rejects.toThrow(/Ничего не изменилось/);
    expect(box.calls).toEqual([]);
    await expect(run(YES)).rejects.toThrow(/tone=ok/);
    expect(box.calls).toEqual([call]);
  });

  it("отозвать ссылку проверяющего — тоже после вопроса", async () => {
    await expect(checks.revokeCheckAction(form({ id: ID }))).rejects.toThrow(/Ничего не изменилось/);
    await expect(reviews.revokeLinkAction(form({ id: ID }))).rejects.toThrow(/Ничего не изменилось/);
    expect(box.calls).toEqual([]);
    await checks.revokeCheckAction(form({ id: ID, ...YES }));
    await reviews.revokeLinkAction(form({ id: ID, ...YES }));
    expect(box.calls).toEqual(["revokeCheck", "revokeLink"]);
  });

  it("этап вперёд при красных проверках — только с причиной; зелёные — без неё", async () => {
    const next = { ...YES, layer: "book", lang: "kk", to: "eval" };
    await expect(lang.stageAction(form(next))).rejects.toThrow(/напишите, почему/);
    expect(box.calls).toEqual([]);
    box.ready = true;
    await expect(lang.stageAction(form(next))).rejects.toThrow(/tone=ok/);
    expect(box.calls).toEqual(["stage:eval:"]);
  });
});
