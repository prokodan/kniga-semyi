// А5-1: хранилище сотрудников и break-glass в памяти процесса — локально без DATABASE_URL и в тестах.
import { randomUUID } from "node:crypto";
import type { CloseReason, GrantRow, PlatformStore, StaffRole, StaffRow, StaffStore } from "./types";

export class MemoryStaffStore implements StaffStore {
  readonly staff = new Map<string, StaffRow>();
  readonly grants = new Map<string, GrantRow>();

  async staffByHmac(emailHmac: string) {
    return [...this.staff.values()].find((s) => s.email_hmac === emailHmac) ?? null;
  }
  async staffById(id: string) {
    return this.staff.get(id) ?? null;
  }
  async listStaff() {
    return [...this.staff.values()].sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  async upsertStaff(r: { email_hmac: string; email_enc: string; role: StaffRole; by: string; at: string }) {
    const cur = await this.staffByHmac(r.email_hmac);
    if (cur) {
      Object.assign(cur, { role: r.role, active: true, email_enc: r.email_enc, updated_at: r.at, updated_by: r.by });
      return { ...cur };
    }
    const row: StaffRow = {
      id: randomUUID(),
      email_hmac: r.email_hmac,
      email_enc: r.email_enc,
      role: r.role,
      active: true,
      created_at: r.at,
      created_by: r.by,
      updated_at: r.at,
      updated_by: r.by,
    };
    this.staff.set(row.id, row);
    return { ...row };
  }
  async setStaff(id: string, p: { role?: StaffRole; active?: boolean; by: string; at: string }) {
    const cur = this.staff.get(id);
    if (!cur) return false;
    if (p.role) cur.role = p.role;
    if (p.active !== undefined) cur.active = p.active;
    cur.updated_at = p.at;
    cur.updated_by = p.by;
    return true;
  }
  async activeSuperadmins() {
    return [...this.staff.values()].filter((s) => s.active && s.role === "superadmin").length;
  }

  async insertGrant(r: Pick<GrantRow, "family_id" | "requested_by" | "reason_code" | "ticket" | "requested_at" | "not_before">) {
    const row: GrantRow = {
      id: randomUUID(),
      ...r,
      approved_by: null,
      self_approved: false,
      opened_at: null,
      expires_at: null,
      closed_at: null,
      closed_by: null,
      close_reason: null,
    };
    this.grants.set(row.id, row);
    return { ...row };
  }
  async grantById(id: string) {
    const g = this.grants.get(id);
    return g ? { ...g } : null;
  }
  async listGrants(limit: number) {
    return [...this.grants.values()].sort((a, b) => b.requested_at.localeCompare(a.requested_at)).slice(0, limit).map((g) => ({ ...g }));
  }
  async openGrant(id: string, o: { approvedBy: string; selfApproved: boolean; at: string; expiresAt: string }) {
    const g = this.grants.get(id);
    if (!g || g.opened_at || g.closed_at) return false;
    Object.assign(g, { approved_by: o.approvedBy, self_approved: o.selfApproved, opened_at: o.at, expires_at: o.expiresAt });
    return true;
  }
  async closeGrant(id: string, o: { by: string | null; at: string; reason: CloseReason }) {
    const g = this.grants.get(id);
    if (!g || g.closed_at) return false;
    Object.assign(g, { closed_at: o.at, closed_by: o.by, close_reason: o.reason });
    return true;
  }
  async openFamiliesFor(staffId: string, now: string) {
    return [...this.grants.values()]
      .filter((g) => g.requested_by === staffId && g.opened_at && !g.closed_at && g.expires_at && g.expires_at > now)
      .map((g) => g.family_id);
  }
  async expiredUnclosed(now: string, limit: number) {
    return [...this.grants.values()].filter((g) => g.opened_at && !g.closed_at && g.expires_at && g.expires_at <= now).slice(0, limit);
  }
}

export class MemoryPlatformStore implements PlatformStore {
  readonly settings = new Map<string, string>();
  readonly regionDefaults = new Map<string, string>();
  async getSetting(key: string) {
    return this.settings.get(key) ?? null;
  }
  async setSetting(key: string, value: string) {
    this.settings.set(key, value);
  }
  async swapSetting(key: string, from: string | null, to: string) {
    if ((this.settings.get(key) ?? null) !== from) return false;
    this.settings.set(key, to);
    return true;
  }
  async setRegionDefault(country: string, regionId: string) {
    this.regionDefaults.set(country, regionId);
  }
}
