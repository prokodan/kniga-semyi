// А1б: «Перевыпустить ссылку» — журнал до перевыпуска, тревога без токена и имени, новая ссылка только в ответе.
import { describe, expect, it, vi } from "vitest";
import { reissueFlow, REISSUE_ACTION, type ReissueDeps } from "./reissue";

const FAM = "11111111-2222-4333-8444-555555555555";
const TOKEN = "c".repeat(64);
const base = { familyId: FAM, reason: "incident", ticket: "#42", actorId: "admin:abc", ipHash: null, salt: "s", envLabel: "staging" };

function deps(over: Partial<ReissueDeps> = {}) {
  const calls: string[] = [];
  const d: ReissueDeps = {
    allowed: vi.fn(() => true),
    family: vi.fn(async () => ({ isDemo: false })),
    log: vi.fn(async () => void calls.push("log")),
    reissue: vi.fn(async () => (calls.push("reissue"), { token: TOKEN, revoked: 2 })),
    alert: vi.fn(async () => (calls.push("alert"), { sent: true })),
    ...over,
  };
  return { d, calls };
}

describe("reissueFlow", () => {
  it("порядок: журнал → перевыпуск → тревога; токен — только в ответе", async () => {
    const { d, calls } = deps();
    const out = await reissueFlow(base, d);
    expect(calls).toEqual(["log", "reissue", "alert"]);
    expect(out).toMatchObject({ ok: true, token: TOKEN, revoked: 2 });
    expect(d.log).toHaveBeenCalledWith(expect.objectContaining({ action: REISSUE_ACTION, family_id: FAM, reason_code: "incident", ticket: "#42" }));
    const logged = JSON.stringify((d.log as ReturnType<typeof vi.fn>).mock.calls);
    const alerted = JSON.stringify((d.alert as ReturnType<typeof vi.fn>).mock.calls);
    for (const s of [logged, alerted]) expect(s).not.toContain(TOKEN);
    expect(alerted).not.toContain(FAM);
    expect(alerted).toContain("отозвано: 2");
  });

  it("журнал не записался — ссылку не трогаем", async () => {
    const { d } = deps({ log: vi.fn(async () => Promise.reject(new Error("db"))) });
    const out = await reissueFlow(base, d);
    expect(out).toMatchObject({ ok: false, error: "log_failed" });
    expect(d.reissue).not.toHaveBeenCalled();
  });

  it("без причины, с ПД в номере обращения или чужим id — отказ без журнала", async () => {
    for (const bad of [{ reason: "" }, { ticket: "+7 701 000 00 00" }, { familyId: "x" }]) {
      const { d } = deps();
      expect((await reissueFlow({ ...base, ...bad }, d)).ok).toBe(false);
      expect(d.log).not.toHaveBeenCalled();
    }
  });

  it("Т7а (#1016 п. 4): права спрашиваются всегда — и для неверного id; нет права — отказ до журнала и перевыпуска", async () => {
    const no = deps({ allowed: vi.fn(() => false) });
    for (const familyId of [FAM, "x", null]) {
      expect(await reissueFlow({ ...base, familyId }, no.d)).toMatchObject({ ok: false, error: "forbidden" });
    }
    expect(no.d.allowed).toHaveBeenCalledWith(FAM);
    expect(no.d.allowed).toHaveBeenCalledWith(null);
    expect(no.d.log).not.toHaveBeenCalled();
    expect(no.d.reissue).not.toHaveBeenCalled();
    const yes = deps();
    await reissueFlow({ ...base, familyId: "x" }, yes.d);
    expect(yes.d.allowed).toHaveBeenCalledWith(null); // неверный id: право всё равно спрошено, отказ — «неизвестная семья»
  });

  it("демо тоже перевыпускается (в тревоге — пометка «демо»)", async () => {
    const { d } = deps({ family: vi.fn(async () => ({ isDemo: true })) });
    expect((await reissueFlow(base, d)).ok).toBe(true);
    expect(JSON.stringify((d.alert as ReturnType<typeof vi.fn>).mock.calls)).toContain("(демо)");
  });

  it("бот не ответил — ссылка всё равно новая, оператор видит причину", async () => {
    const { d } = deps({ alert: vi.fn(async () => Promise.reject(new Error("tg"))) });
    expect(await reissueFlow(base, d)).toMatchObject({ ok: true, alert: { sent: false } });
  });
});
