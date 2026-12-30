// А5-1: StaffStore на Kysely над PGlite со всеми миграциями — те же сценарии break-glass, что на памяти, плюс ограничения
// схемы (срок гранта ≤ 60 мин, номер обращения без ПД, гонка подтверждений) и выбор провайдеров / регион по стране.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { createBreakGlass, type AccessEntry } from "@/lib/staff/breakglass";
import { MemoryStaffStore } from "@/lib/staff/memory";
import type { StaffStore } from "@/lib/staff/types";
import { SqlPlatformStore, SqlStaffStore } from "./sql";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const FAM = "aaaaaaaa-1111-4111-8111-111111111111";
const H = (n: number) => n.toString(16).padStart(64, "0");

function contract(name: string, make: () => Promise<StaffStore>) {
  describe(`StaffStore: ${name}`, () => {
    it("сотрудник: та же почта — та же строка, роль меняется; число суперадминов — только активные", async () => {
      const s = await make();
      const at = "2026-12-12T08:00:00.000Z";
      const a = await s.upsertStaff({ email_hmac: H(1), email_enc: "v1.a", role: "lab", by: "pin", at });
      const a2 = await s.upsertStaff({ email_hmac: H(1), email_enc: "v1.a", role: "superadmin", by: "pin", at });
      expect(a2.id).toBe(a.id);
      expect(a2.role).toBe("superadmin");
      await s.upsertStaff({ email_hmac: H(2), email_enc: "v1.b", role: "superadmin", by: "pin", at });
      expect(await s.activeSuperadmins()).toBe(2);
      const b = (await s.staffByHmac(H(2)))!;
      expect(await s.setStaff(b.id, { active: false, by: a.id, at })).toBe(true);
      expect(await s.activeSuperadmins()).toBe(1);
      expect((await s.listStaff()).map((x) => x.email_hmac)).toEqual([H(1), H(2)]);
    });

    it("break-glass целиком: запрос → подтверждение другим → 60 мин → закрытие по сроку", async () => {
      const s = await make();
      const t0 = new Date("2026-12-12T08:00:00Z");
      const clock = { t: t0 };
      const log: AccessEntry[] = [];
      const bg = createBreakGlass({ store: s, family: async () => ({ isDemo: false }), log: async (e) => void log.push(e), alert: async () => ({ sent: true }), now: () => clock.t });
      const a = await s.upsertStaff({ email_hmac: H(11), email_enc: "v1.a", role: "superadmin", by: "pin", at: t0.toISOString() });
      const b = await s.upsertStaff({ email_hmac: H(12), email_enc: "v1.b", role: "superadmin", by: "pin", at: t0.toISOString() });
      const r = await bg.request({ staffId: a.id, familyId: FAM, reason: "incident", ticket: null, ipHash: null });
      if (!r.ok) throw new Error(r.message);
      expect(await bg.approve({ staffId: a.id, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: false, error: "need_other" });
      expect(await bg.approve({ staffId: b.id, grantId: r.value.id, ipHash: null })).toMatchObject({ ok: true });
      expect(await bg.grantsFor(a.id)).toEqual([FAM]);
      clock.t = new Date(t0.getTime() + 61 * 60_000);
      expect(await bg.grantsFor(a.id)).toEqual([]);
      expect(await bg.sweepExpired()).toBe(1);
      expect((await s.grantById(r.value.id))?.close_reason).toBe("expired");
      expect(log.map((e) => e.action)).toEqual(["grant_request", "grant_open", "grant_close"]);
    });

    it("открыть дважды нельзя (гонка двух подтверждений)", async () => {
      const s = await make();
      const a = await s.upsertStaff({ email_hmac: H(21), email_enc: "v1.a", role: "superadmin", by: "pin", at: "2026-12-12T08:00:00.000Z" });
      const g = await s.insertGrant({ family_id: FAM, requested_by: a.id, reason_code: "legal", ticket: null, requested_at: "2026-12-12T08:00:00.000Z", not_before: "2026-12-12T08:00:00.000Z" });
      const o = { approvedBy: a.id, selfApproved: false, at: "2026-12-12T08:01:00.000Z", expiresAt: "2026-12-12T09:01:00.000Z" };
      expect(await s.openGrant(g.id, o)).toBe(true);
      expect(await s.openGrant(g.id, o)).toBe(false);
      expect(await s.closeGrant(g.id, { by: a.id, at: "2026-12-12T08:30:00.000Z", reason: "manual" })).toBe(true);
      expect(await s.closeGrant(g.id, { by: a.id, at: "2026-12-12T08:31:00.000Z", reason: "manual" })).toBe(false);
    });
  });
}

const CLEAN = async () => {
  await db.deleteFrom("break_glass_grants").execute();
  await db.deleteFrom("staff").execute();
};

contract("память", async () => new MemoryStaffStore());
contract("Kysely (PGlite)", async () => {
  await CLEAN();
  return new SqlStaffStore(db);
});

describe("схема break_glass_grants и staff (PGlite)", () => {
  beforeEach(CLEAN);

  it("срок гранта больше 60 мин, ПД в номере обращения и неизвестная роль — отказ базы", async () => {
    const s = new SqlStaffStore(db);
    const a = await s.upsertStaff({ email_hmac: H(31), email_enc: "v1.a", role: "superadmin", by: "pin", at: "2026-12-12T08:00:00.000Z" });
    const g = await s.insertGrant({ family_id: FAM, requested_by: a.id, reason_code: "legal", ticket: null, requested_at: "2026-12-12T08:00:00.000Z", not_before: "2026-12-12T08:00:00.000Z" });
    await expect(s.openGrant(g.id, { approvedBy: a.id, selfApproved: false, at: "2026-12-12T08:00:00.000Z", expiresAt: "2026-12-12T09:30:00.000Z" })).rejects.toThrow(/break_glass_grants/);
    await expect(
      s.insertGrant({ family_id: FAM, requested_by: a.id, reason_code: "legal", ticket: "+7 701 000 00 00", requested_at: "2026-12-12T08:00:00.000Z", not_before: "2026-12-12T08:00:00.000Z" }),
    ).rejects.toThrow(/break_glass_grants/);
    await expect(s.upsertStaff({ email_hmac: H(32), email_enc: "v1.a", role: "god" as never, by: "pin", at: "2026-12-12T08:00:00.000Z" })).rejects.toThrow(/staff/);
    await expect(s.upsertStaff({ email_hmac: "a@b.kz", email_enc: "v1.a", role: "lab", by: "pin", at: "2026-12-12T08:00:00.000Z" })).rejects.toThrow(/staff/);
  });

  it("выбор провайдера и регион по стране", async () => {
    const p = new SqlPlatformStore(db);
    expect(await p.getSetting("platform.pay_provider")).toBeNull();
    await p.setSetting("platform.pay_provider", "demo", "2026-12-12T08:00:00.000Z");
    await p.setSetting("platform.pay_provider", "demo", "2026-12-12T08:01:00.000Z");
    expect(await p.getSetting("platform.pay_provider")).toBe("demo");
    // Ф3: запись со сверкой — вторая правка поверх чужой не проходит
    expect(await p.swapSetting("closed_show", null, '{"a":1}', "2026-12-12T08:00:00.000Z")).toBe(true);
    expect(await p.swapSetting("closed_show", null, '{"a":2}', "2026-12-12T08:00:00.000Z")).toBe(false);
    expect(await p.swapSetting("closed_show", '{"a":2}', '{"a":3}', "2026-12-12T08:00:00.000Z")).toBe(false);
    expect(await p.swapSetting("closed_show", '{"a":1}', '{"a":3}', "2026-12-12T08:00:00.000Z")).toBe(true);
    expect(await p.getSetting("closed_show")).toBe('{"a":3}');
    await p.setRegionDefault("KZ", "eu", "2026-12-12T08:00:00.000Z");
    const row = await db.selectFrom("region_defaults").select(["region_id"]).where("country", "=", "KZ").executeTakeFirst();
    expect(row?.region_id).toBe("eu");
  });
});
