// А5-1: break-glass — подтверждение (другим суперадмином / сам через 10 мин), срок 60 мин, журнал до открытия, тревоги.
import { describe, expect, it } from "vitest";
import { can } from "@/lib/authz/can";
import { createBreakGlass, GRANT_MINUTES, SOLO_DELAY_MINUTES, type AccessEntry } from "./breakglass";
import { MemoryStaffStore } from "./memory";
import { staffActor, type StaffRole } from "./types";

const FAM = "aaaaaaaa-1111-4111-8111-111111111111";
const DEMO = "bbbbbbbb-2222-4222-8222-222222222222";
const H = (n: number) => n.toString(16).padStart(64, "0");

function setup(roles: StaffRole[] = ["superadmin"], o: { logFails?: boolean } = {}) {
  const store = new MemoryStaffStore();
  const clock = { t: new Date("2026-12-12T08:00:00Z") };
  const log: AccessEntry[] = [];
  const alerts: string[] = [];
  const bg = createBreakGlass({
    store,
    family: async (id) => (id === FAM ? { isDemo: false } : id === DEMO ? { isDemo: true } : null),
    log: async (e) => {
      if (o.logFails) throw new Error("db down");
      log.push(e);
    },
    alert: async (text) => {
      alerts.push(text);
      return { sent: true };
    },
    now: () => clock.t,
    salt: "test-salt",
    envLabel: "staging",
  });
  const ids: string[] = [];
  return {
    store,
    clock,
    log,
    alerts,
    bg,
    ids,
    async init() {
      for (const [i, role] of roles.entries()) ids.push((await store.upsertStaff({ email_hmac: H(i + 1), email_enc: "v1.x", role, by: "test", at: clock.t.toISOString() })).id);
      return ids;
    },
    advance(min: number) {
      clock.t = new Date(clock.t.getTime() + min * 60_000);
    },
  };
}

const req = (staffId: string, extra: Partial<{ familyId: unknown; reason: unknown; ticket: unknown }> = {}) => ({
  staffId,
  familyId: FAM,
  reason: "support_request",
  ticket: "TG-12",
  ipHash: null,
  ...extra,
});

describe("break-glass: запрос", () => {
  it("проверки входа: причина, семья, демо, номер обращения без ПД, только суперадмин", async () => {
    const s = setup(["superadmin", "support"]);
    const [sa, support] = await s.init();
    expect(await s.bg.request(req(sa!, { reason: "" }))).toMatchObject({ ok: false, error: "bad_reason" });
    expect(await s.bg.request(req(sa!, { familyId: "fam-1" }))).toMatchObject({ ok: false, error: "bad_family" });
    expect(await s.bg.request(req(sa!, { familyId: DEMO }))).toMatchObject({ ok: false, error: "demo" });
    expect(await s.bg.request(req(sa!, { ticket: "+7 701 123 45 67" }))).toMatchObject({ ok: false, error: "bad_ticket" });
    expect(await s.bg.request(req(support!))).toMatchObject({ ok: false, error: "not_staff" });
    expect(s.log).toHaveLength(0);
  });

  it("запрос → grant_request в журнале семьи и обезличенная тревога; повтор — тот же запрос", async () => {
    const s = setup(["superadmin", "superadmin"]);
    const [a] = await s.init();
    const r = await s.bg.request(req(a!));
    expect(r.ok).toBe(true);
    expect(s.log).toEqual([expect.objectContaining({ action: "grant_request", family_id: FAM, actor_kind: "superadmin", actor_id: a, reason_code: "support_request" })]);
    expect(s.alerts).toHaveLength(1);
    expect(s.alerts[0]).toContain("ждёт подтверждения другим суперадмином");
    expect(s.alerts[0]).not.toContain(FAM);
    const again = await s.bg.request(req(a!));
    expect(again.ok && r.ok && again.value.id === r.value.id).toBe(true);
    expect(s.log).toHaveLength(1);
  });

  it("журнал не записался — запроса нет", async () => {
    const s = setup(["superadmin"], { logFails: true });
    const [a] = await s.init();
    expect(await s.bg.request(req(a!))).toMatchObject({ ok: false, error: "log_failed" });
    expect(s.store.grants.size).toBe(0);
  });
});

describe("break-glass: подтверждение", () => {
  it("двое суперадминов: свой запрос нельзя, другой подтверждает сразу → доступ 60 мин", async () => {
    const s = setup(["superadmin", "superadmin"]);
    const [a, b] = await s.init();
    const r = await s.bg.request(req(a!));
    if (!r.ok) throw new Error(r.message);
    expect(await s.bg.approve({ staffId: a!, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "need_other" });
    s.advance(SOLO_DELAY_MINUTES + 1);
    expect(await s.bg.approve({ staffId: a!, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "need_other" });
    const ok = await s.bg.approve({ staffId: b!, grantId: r.value.id, ipHash: null });
    expect(ok.ok).toBe(true);
    expect(s.log.map((e) => e.action)).toEqual(["grant_request", "grant_open"]);
    expect(s.alerts[1]).toContain("подтвердил другой суперадмин");
    // доступ — у автора запроса, не у подтвердившего
    expect(await s.bg.grantsFor(a!)).toEqual([FAM]);
    expect(await s.bg.grantsFor(b!)).toEqual([]);
    s.advance(GRANT_MINUTES - 1);
    expect(await s.bg.grantsFor(a!)).toEqual([FAM]);
    s.advance(2);
    expect(await s.bg.grantsFor(a!)).toEqual([]);
  });

  it("суперадмин один: тревога сразу, сам подтверждает не раньше чем через 10 мин", async () => {
    const s = setup(["superadmin", "support"]);
    const [a] = await s.init();
    const r = await s.bg.request(req(a!));
    if (!r.ok) throw new Error(r.message);
    expect(s.alerts[0]).toContain("суперадмин один");
    expect(await s.bg.approve({ staffId: a!, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "too_early" });
    s.advance(SOLO_DELAY_MINUTES - 1);
    expect(await s.bg.approve({ staffId: a!, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "too_early" });
    s.advance(1);
    const ok = await s.bg.approve({ staffId: a!, grantId: r.value.id, ipHash: null });
    expect(ok).toMatchObject({ ok: true, value: { self_approved: true } });
    expect(s.alerts[1]).toContain("подтвердил сам");
    expect(await s.bg.grantsFor(a!)).toEqual([FAM]);
  });

  it("журнал не записался — доступ не открыт", async () => {
    const s = setup(["superadmin", "superadmin"]);
    const [a, b] = await s.init();
    const r = await s.bg.request(req(a!));
    if (!r.ok) throw new Error(r.message);
    const failing = createBreakGlass({
      store: s.store,
      family: async () => ({ isDemo: false }),
      log: async () => {
        throw new Error("down");
      },
      alert: async () => ({ sent: true }),
      now: () => s.clock.t,
    });
    expect(await failing.approve({ staffId: b!, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "log_failed" });
    expect(await s.bg.grantsFor(a!)).toEqual([]);
  });

  it("поддержка и лаборатория подтверждать не могут; запрос старше суток устарел", async () => {
    const s = setup(["superadmin", "support", "lab", "superadmin"]);
    const [a, support, lab, b] = await s.init();
    const r = await s.bg.request(req(a!));
    if (!r.ok) throw new Error(r.message);
    expect(await s.bg.approve({ staffId: support!, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "not_staff" });
    expect(await s.bg.approve({ staffId: lab!, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "not_staff" });
    s.advance(25 * 60);
    expect(await s.bg.approve({ staffId: b!, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "stale" });
  });

  it("гонка двух подтверждений — открывается один раз", async () => {
    const s = setup(["superadmin", "superadmin", "superadmin"]);
    const [a, b, c] = await s.init();
    const r = await s.bg.request(req(a!));
    if (!r.ok) throw new Error(r.message);
    const [x, y] = await Promise.all([
      s.bg.approve({ staffId: b!, grantId: r.value.id, ipHash: null }),
      s.bg.approve({ staffId: c!, grantId: r.value.id, ipHash: null }),
    ]);
    expect([x.ok, y.ok].filter(Boolean)).toHaveLength(1);
    // А5-2 (#1120): проигравшее подтверждение успело записать grant_open — после неудачного открытия пишет «отменено»
    const actions = s.log.map((e) => e.action);
    expect(actions.filter((a) => a === "grant_open")).toHaveLength(2);
    expect(actions.filter((a) => a === "grant_cancel")).toHaveLength(1);
    expect(actions.lastIndexOf("grant_cancel")).toBeGreaterThan(actions.indexOf("grant_open"));
    expect(await s.bg.grantsFor(a!)).toEqual([FAM]);
  });
});

describe("break-glass: закрытие и срок", () => {
  it("вручную — grant_close; отмена запроса — grant_cancel; по сроку — уборка пишет grant_close", async () => {
    const s = setup(["superadmin", "superadmin"]);
    const [a, b] = await s.init();
    const r1 = await s.bg.request(req(a!));
    if (!r1.ok) throw new Error(r1.message);
    await s.bg.approve({ staffId: b!, grantId: r1.value.id, ipHash: null });
    expect(await s.bg.close({ staffId: b!, grantId: r1.value.id, ipHash: null })).toMatchObject({ ok: true, value: { close_reason: "manual" } });
    expect(await s.bg.grantsFor(a!)).toEqual([]);

    const r2 = await s.bg.request(req(a!));
    if (!r2.ok) throw new Error(r2.message);
    expect(r2.value.id).not.toBe(r1.value.id);
    expect(await s.bg.close({ staffId: a!, grantId: r2.value.id, ipHash: null })).toMatchObject({ ok: true, value: { close_reason: "cancelled" } });

    const r3 = await s.bg.request(req(a!));
    if (!r3.ok) throw new Error(r3.message);
    await s.bg.approve({ staffId: b!, grantId: r3.value.id, ipHash: null });
    s.advance(GRANT_MINUTES + 1);
    expect(await s.bg.sweepExpired()).toBe(1);
    expect(await s.bg.sweepExpired()).toBe(0);
    expect((await s.store.grantById(r3.value.id))?.close_reason).toBe("expired");
    expect(s.log.map((e) => e.action)).toEqual([
      "grant_request",
      "grant_open",
      "grant_close",
      "grant_request",
      "grant_cancel",
      "grant_request",
      "grant_open",
      "grant_close",
    ]);
  });
});

describe("break-glass: «Скрыть сейчас» (#1945)", () => {
  async function opened(o: { logFails?: boolean } = {}) {
    const s = setup(["superadmin", "superadmin"]);
    const [a, b] = await s.init();
    for (const staffId of [a!, b!]) {
      const r = await s.bg.request(req(staffId));
      if (!r.ok) throw new Error(r.message);
      await s.bg.approve({ staffId: staffId === a ? b! : a!, grantId: r.value.id, ipHash: null });
    }
    s.log.length = 0;
    if (o.logFails) s.log.push = () => { throw new Error("db down"); }; // prettier-ignore
    return { s, a: a!, b: b! };
  }

  it("закрывает все мои открытые доступы с записью в журнал семьи; чужой доступ и запрос без подтверждения не трогает", async () => {
    const { s, a, b } = await opened();
    expect(await s.bg.closeMine({ staffId: a, ipHash: "h" })).toEqual({ closed: 1, failed: 0 });
    expect(await s.bg.grantsFor(a)).toEqual([]);
    expect(await s.bg.grantsFor(b)).toEqual([FAM]);
    expect(s.log).toMatchObject([{ action: "grant_close", actor_id: a, family_id: FAM, ip_hash: "h" }]);
    const next = await s.bg.request(req(a));
    if (!next.ok) throw new Error(next.message);
    expect(await s.bg.closeMine({ staffId: a, ipHash: null })).toEqual({ closed: 0, failed: 0 });
    expect((await s.store.grantById(next.value.id))?.closed_at).toBeNull();
  });

  it("журнал не записался — доступ остался открыт, и это видно в ответе", async () => {
    const { s, a } = await opened({ logFails: true });
    expect(await s.bg.closeMine({ staffId: a, ipHash: null })).toEqual({ closed: 0, failed: 1 });
    expect(await s.bg.grantsFor(a)).toEqual([FAM]);
  });
});

describe("роли сотрудников → lib/authz", () => {
  it("superadmin видит семью только с подтверждённым грантом; support / lab — нет; center в админку не входит", async () => {
    const s = setup(["superadmin", "superadmin"]);
    const [a, b] = await s.init();
    const row = (await s.store.staffById(a!))!;
    expect(can(staffActor(row, [])!, { action: "read", family: { id: FAM } })).toBe("need_grant");
    const r = await s.bg.request(req(a!));
    if (!r.ok) throw new Error(r.message);
    expect(can(staffActor(row, await s.bg.grantsFor(a!))!, { action: "read", family: { id: FAM } })).toBe("need_grant");
    await s.bg.approve({ staffId: b!, grantId: r.value.id, ipHash: null });
    expect(can(staffActor(row, await s.bg.grantsFor(a!))!, { action: "read", family: { id: FAM } })).toBe("ok");

    const base = { id: "s", active: true };
    expect(staffActor({ ...base, role: "support" }, [FAM])).toMatchObject({ kind: "operator" });
    expect(can(staffActor({ ...base, role: "support" }, [FAM])!, { action: "read", family: { id: FAM } })).toBe("forbidden");
    expect(can(staffActor({ ...base, role: "lab" }, [])!, { action: "lab" })).toBe("ok");
    expect(can(staffActor({ ...base, role: "support" }, [])!, { action: "lab" })).toBe("forbidden");
    expect(staffActor({ ...base, role: "center" }, [])).toBeNull();
    expect(staffActor({ ...base, role: "superadmin", active: false }, [])).toBeNull();
  });
});
