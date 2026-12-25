// А5-1 (флаг staff_v1; ADR 0003 §2, §3, §5; docs/AUTHZ.md §5): сотрудники и break-glass — типы и порт хранилища.
// Чистый модуль (без server-only и окружения): тесты гоняют его на памяти и на PGlite (lib/db/staff/store.test.ts).
// Принцип приватности №1: почты сотрудника открытым текстом нет — HMAC (как accounts.email_hmac) и шифртекст для маски.
import { CENTER_ORG, type Actor } from "@/lib/authz/types";

export const STAFF_ROLES = ["superadmin", "support", "lab", "center"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const STAFF_ROLE_RU: Record<StaffRole, string> = {
  superadmin: "суперадмин",
  support: "поддержка",
  lab: "лаборатория",
  center: "центр (администратор)",
};

export function isStaffRole(v: unknown): v is StaffRole {
  return typeof v === "string" && (STAFF_ROLES as readonly string[]).includes(v);
}

export interface StaffRow {
  id: string;
  email_hmac: string;
  email_enc: string;
  role: StaffRole;
  active: boolean;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
}

export type CloseReason = "manual" | "expired" | "rejected" | "cancelled";

export interface GrantRow {
  id: string;
  family_id: string;
  requested_by: string;
  reason_code: string;
  ticket: string | null;
  requested_at: string;
  /** Раньше этого времени свой запрос подтвердить нельзя (один суперадмин — запрос + 10 мин). */
  not_before: string;
  approved_by: string | null;
  self_approved: boolean;
  opened_at: string | null;
  expires_at: string | null;
  closed_at: string | null;
  closed_by: string | null;
  close_reason: CloseReason | null;
}

export type GrantState = "pending" | "open" | "closed";

export function grantState(g: Pick<GrantRow, "opened_at" | "expires_at" | "closed_at">, now: Date): GrantState {
  if (g.closed_at) return "closed";
  if (!g.opened_at) return "pending";
  return g.expires_at && Date.parse(g.expires_at) > now.getTime() ? "open" : "closed";
}

export interface StaffStore {
  staffByHmac(emailHmac: string): Promise<StaffRow | null>;
  staffById(id: string): Promise<StaffRow | null>;
  listStaff(): Promise<StaffRow[]>;
  /** Новый сотрудник или та же почта ещё раз — роль и active обновляются. */
  upsertStaff(row: { email_hmac: string; email_enc: string; role: StaffRole; by: string; at: string }): Promise<StaffRow>;
  setStaff(id: string, patch: { role?: StaffRole; active?: boolean; by: string; at: string }): Promise<boolean>;
  activeSuperadmins(): Promise<number>;

  insertGrant(row: Pick<GrantRow, "family_id" | "requested_by" | "reason_code" | "ticket" | "requested_at" | "not_before">): Promise<GrantRow>;
  grantById(id: string): Promise<GrantRow | null>;
  /** Последние запросы (новые сверху). */
  listGrants(limit: number): Promise<GrantRow[]>;
  /** Открыть: только если ещё не открыт и не закрыт (гонка двух подтверждений — побеждает первое). */
  openGrant(id: string, o: { approvedBy: string; selfApproved: boolean; at: string; expiresAt: string }): Promise<boolean>;
  /** Закрыть: только если ещё не закрыт. */
  closeGrant(id: string, o: { by: string | null; at: string; reason: CloseReason }): Promise<boolean>;
  /** Семьи, открытые этому сотруднику сейчас (opened, не закрыт, срок не вышел). */
  openFamiliesFor(staffId: string, now: string): Promise<string[]>;
  /** Открытые гранты, у которых вышел срок, но строки закрытия ещё нет. */
  expiredUnclosed(now: string, limit: number): Promise<GrantRow[]>;
}

/** Что выбрано в суперадминке (провайдер оплаты, драйвер почты) и регион по умолчанию по стране — данные, не секреты. */
export interface PlatformStore {
  getSetting(key: string): Promise<string | null>;
  setSetting(key: string, value: string, at: string): Promise<void>;
  /** Ф3: записать, только если значение с момента чтения не поменяли (from — прочитанное; null — строки не было). false — поменяли. */
  swapSetting(key: string, from: string | null, to: string, at: string): Promise<boolean>;
  setRegionDefault(country: string, regionId: string, at: string): Promise<void>;
}

/** Кто этот сотрудник для lib/authz в разделе «staff» (админка). center в админку не входит — только в кабинет центра. */
export function staffActor(row: Pick<StaffRow, "id" | "role" | "active">, grants: readonly string[]): Actor | null {
  if (!row.active) return null;
  switch (row.role) {
    case "superadmin":
      return { kind: "superadmin", staffId: row.id, via: "staff", grants: grants.map((g) => g.toLowerCase()) };
    case "support":
      return { kind: "operator", staffId: row.id, via: "staff" };
    case "lab":
      return { kind: "lab", staffId: row.id, via: "staff" };
    case "center":
      return null;
  }
}

/** Кто этот сотрудник в кабинете центра: только роль center (администратор АКНЦ). */
export function staffCenterActor(row: Pick<StaffRow, "role" | "active">): Actor | null {
  return row.active && row.role === "center" ? { kind: "center", orgId: CENTER_ORG, role: "org_admin", via: "staff" } : null;
}
