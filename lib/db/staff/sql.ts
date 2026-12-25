// А5-1 (флаг staff_v1): сотрудники, break-glass и выбор провайдеров на Kysely. Новая область без прежнего пути supabase-js —
// сразу prod: true (lib/db/sql/areas.ts: staff). Контракт — StaffStore (lib/staff/types.ts), как у MemoryStaffStore;
// контрактный тест — store.test.ts (PGlite). Ошибки — «<таблица>: <текст>», без почт (их в базе нет — HMAC и шифртекст).
import { sql } from "kysely";
import { json, type DbOrTx } from "@/lib/db/sql/core";
import type { CloseReason, GrantRow, PlatformStore, StaffRole, StaffRow, StaffStore } from "@/lib/staff/types";

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
  }
}

const STAFF_COLS = ["id", "email_hmac", "email_enc", "role", "active", "created_at", "created_by", "updated_at", "updated_by"] as const;
const GRANT_COLS = [
  "id",
  "family_id",
  "requested_by",
  "reason_code",
  "ticket",
  "requested_at",
  "not_before",
  "approved_by",
  "self_approved",
  "opened_at",
  "expires_at",
  "closed_at",
  "closed_by",
  "close_reason",
] as const;

const asStaff = (r: Record<(typeof STAFF_COLS)[number], unknown>) => r as unknown as StaffRow;
const asGrant = (r: Record<(typeof GRANT_COLS)[number], unknown>) => r as unknown as GrantRow;

export class SqlStaffStore implements StaffStore {
  constructor(private db: DbOrTx) {}

  async staffByHmac(emailHmac: string) {
    const r = await tagged("staff", () => this.db.selectFrom("staff").select(STAFF_COLS).where("email_hmac", "=", emailHmac).executeTakeFirst());
    return r ? asStaff(r) : null;
  }
  async staffById(id: string) {
    if (!isUuid(id)) return null;
    const r = await tagged("staff", () => this.db.selectFrom("staff").select(STAFF_COLS).where("id", "=", id).executeTakeFirst());
    return r ? asStaff(r) : null;
  }
  async listStaff() {
    const rows = await tagged("staff", () => this.db.selectFrom("staff").select(STAFF_COLS).orderBy("created_at", "asc").execute());
    return rows.map(asStaff);
  }
  async upsertStaff(r: { email_hmac: string; email_enc: string; role: StaffRole; by: string; at: string }) {
    const row = await tagged("staff", () =>
      this.db
        .insertInto("staff")
        .values({ email_hmac: r.email_hmac, email_enc: r.email_enc, role: r.role, active: true, created_at: r.at, created_by: r.by, updated_at: r.at, updated_by: r.by })
        .onConflict((oc) => oc.column("email_hmac").doUpdateSet({ role: r.role, active: true, email_enc: r.email_enc, updated_at: r.at, updated_by: r.by }))
        .returning(STAFF_COLS)
        .executeTakeFirstOrThrow(),
    );
    return asStaff(row);
  }
  async setStaff(id: string, p: { role?: StaffRole; active?: boolean; by: string; at: string }) {
    if (!isUuid(id)) return false;
    const r = await tagged("staff", () =>
      this.db
        .updateTable("staff")
        .set({ ...(p.role ? { role: p.role } : {}), ...(p.active !== undefined ? { active: p.active } : {}), updated_at: p.at, updated_by: p.by })
        .where("id", "=", id)
        .executeTakeFirst(),
    );
    return Number(r.numUpdatedRows) > 0;
  }
  async activeSuperadmins() {
    const r = await tagged("staff", () =>
      this.db.selectFrom("staff").select((eb) => eb.fn.countAll<number>().as("n")).where("role", "=", "superadmin").where("active", "=", true).executeTakeFirst(),
    );
    return Number(r?.n ?? 0);
  }

  async insertGrant(r: Pick<GrantRow, "family_id" | "requested_by" | "reason_code" | "ticket" | "requested_at" | "not_before">) {
    const row = await tagged("break_glass_grants", () => this.db.insertInto("break_glass_grants").values(r).returning(GRANT_COLS).executeTakeFirstOrThrow());
    return asGrant(row);
  }
  async grantById(id: string) {
    if (!isUuid(id)) return null;
    const r = await tagged("break_glass_grants", () => this.db.selectFrom("break_glass_grants").select(GRANT_COLS).where("id", "=", id).executeTakeFirst());
    return r ? asGrant(r) : null;
  }
  async listGrants(limit: number) {
    const rows = await tagged("break_glass_grants", () =>
      this.db.selectFrom("break_glass_grants").select(GRANT_COLS).orderBy("requested_at", "desc").limit(limit).execute(),
    );
    return rows.map(asGrant);
  }
  async openGrant(id: string, o: { approvedBy: string; selfApproved: boolean; at: string; expiresAt: string }) {
    if (!isUuid(id)) return false;
    const r = await tagged("break_glass_grants", () =>
      this.db
        .updateTable("break_glass_grants")
        .set({ approved_by: o.approvedBy, self_approved: o.selfApproved, opened_at: o.at, expires_at: o.expiresAt })
        .where("id", "=", id)
        .where("opened_at", "is", null)
        .where("closed_at", "is", null)
        .executeTakeFirst(),
    );
    return Number(r.numUpdatedRows) > 0;
  }
  async closeGrant(id: string, o: { by: string | null; at: string; reason: CloseReason }) {
    if (!isUuid(id)) return false;
    const r = await tagged("break_glass_grants", () =>
      this.db
        .updateTable("break_glass_grants")
        .set({ closed_at: o.at, closed_by: o.by, close_reason: o.reason })
        .where("id", "=", id)
        .where("closed_at", "is", null)
        .executeTakeFirst(),
    );
    return Number(r.numUpdatedRows) > 0;
  }
  async openFamiliesFor(staffId: string, now: string) {
    if (!isUuid(staffId)) return [];
    const rows = await tagged("break_glass_grants", () =>
      this.db
        .selectFrom("break_glass_grants")
        .select("family_id")
        .where("requested_by", "=", staffId)
        .where("opened_at", "is not", null)
        .where("closed_at", "is", null)
        .where("expires_at", ">", now)
        .execute(),
    );
    return rows.map((r) => r.family_id);
  }
  async expiredUnclosed(now: string, limit: number) {
    const rows = await tagged("break_glass_grants", () =>
      this.db
        .selectFrom("break_glass_grants")
        .select(GRANT_COLS)
        .where("opened_at", "is not", null)
        .where("closed_at", "is", null)
        .where("expires_at", "<=", now)
        .limit(limit)
        .execute(),
    );
    return rows.map(asGrant);
  }
}

/**
 * А5-1: выбор провайдеров и регион по умолчанию — только данные (что выбрано), не секреты. app_settings (конфиг региона,
 * ключи platform.*) и region_defaults (глобальная часть). Секреты провайдеров — только в окружении.
 */
export class SqlPlatformStore implements PlatformStore {
  constructor(private db: DbOrTx) {}

  async getSetting(key: string): Promise<string | null> {
    const r = await tagged("app_settings", () => this.db.selectFrom("app_settings").select("value").where("key", "=", key).executeTakeFirst());
    const v = r?.value;
    return typeof v === "string" ? v : null;
  }
  async setSetting(key: string, value: string, at: string): Promise<void> {
    await tagged("app_settings", () =>
      this.db
        .insertInto("app_settings")
        .values({ key, value: json(value), updated_at: at })
        .onConflict((oc) => oc.column("key").doUpdateSet({ value: json(value), updated_at: at }))
        .execute(),
    );
  }
  async swapSetting(key: string, from: string | null, to: string, at: string): Promise<boolean> {
    if (from === null) {
      const made = await tagged("app_settings", () =>
        this.db
          .insertInto("app_settings")
          .values({ key, value: json(to), updated_at: at })
          .onConflict((oc) => oc.column("key").doNothing())
          .returning("key")
          .executeTakeFirst(),
      );
      return made !== undefined;
    }
    const r = await tagged("app_settings", () =>
      this.db.updateTable("app_settings").set({ value: json(to), updated_at: at }).where("key", "=", key).where(sql<boolean>`value = ${json(from)}`).executeTakeFirst(),
    );
    return Number(r.numUpdatedRows) > 0;
  }
  async setRegionDefault(country: string, regionId: string, at: string): Promise<void> {
    await tagged("region_defaults", () =>
      this.db
        .insertInto("region_defaults")
        .values({ country, region_id: regionId, updated_at: at })
        .onConflict((oc) => oc.column("country").doUpdateSet({ region_id: regionId, updated_at: at }))
        .execute(),
    );
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(v: string): boolean {
  return UUID_RE.test(v);
}
