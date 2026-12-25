import "server-only";
// Ц4: планшеты, дни и коды волонтёров на Kysely. Контракт — ./types.ts, двойник в памяти — ./memory.ts.
import { expressionBuilder } from "kysely";
import { AKNC, isOrgId } from "@/lib/centers/ids";
import type { DayCloser, TabletMode } from "@/lib/types";
import { withTx, type DbOrTx } from "../../sql/core";
import type { DB } from "../../sql/schema";
import { writeEvent } from "../sql";
import type { CenterActor } from "../types";
import { PAUSE_EVENT, TOUCH_MS, type CodeRules, type CodeTry, type NewTabletCode, type OpenDayRow, type SetCode, type TabletCard, type TabletStore, type VolunteerCard } from "./types";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const eb = expressionBuilder<DB, "kiosk_volunteers">();
/** Волонтёр без центра — АКНЦ (строки до Ц1). */
const ORG_OF = eb.fn.coalesce("org_id", eb.val(AKNC));
const isUnique = (e: unknown) => (e as { code?: string })?.code === "23505";

export class SqlTabletStore implements TabletStore {
  constructor(private db: DbOrTx) {}

  async tablets(orgId: string): Promise<TabletCard[]> {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db
      .selectFrom("org_tablets as t")
      .leftJoin("org_days as d", (j) => j.onRef("d.id", "=", "t.day_id").onRef("d.tablet_id", "=", "t.id").on("d.closed_at", "is", null))
      .leftJoin("kiosk_volunteers as v", "v.id", "d.volunteer_id")
      .select(["t.id", "t.name", "t.mode", "t.paired_at", "t.last_seen_at", "t.revoked_at", "t.paused_until", "d.id as d_id", "d.volunteer_id", "d.opened_at", "d.closes_at", "v.name as v_name"])
      .where("t.org_id", "=", orgId)
      .orderBy("t.paired_at", "desc")
      .orderBy("t.id")
      .execute();
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      mode: r.mode as TabletMode,
      pairedAt: r.paired_at,
      lastSeenAt: r.last_seen_at,
      revokedAt: r.revoked_at,
      pausedUntil: r.paused_until,
      day: r.d_id ? { id: r.d_id, volunteerId: r.volunteer_id, volunteerName: r.v_name, openedAt: r.opened_at!, closesAt: r.closes_at! } : null,
    }));
  }

  async addTabletCode(orgId: string, c: NewTabletCode) {
    if (!isOrgId(orgId)) return false;
    return withTx(this.db, async (tx) => {
      const org = await tx.selectFrom("orgs").select("status").where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
      if (org?.status !== "active") return false;
      const row = await tx
        .insertInto("org_tablet_codes")
        .values({ org_id: orgId, code_hmac: c.codeHmac, name: c.name, created_by: c.createdBy, expires_at: c.expiresAt })
        .returning("id")
        .executeTakeFirstOrThrow();
      await writeEvent(tx, orgId, c.actor, "tablet_code", `code:${row.id}`);
      return true;
    });
  }

  async revokeTablet(orgId: string, tabletId: string, by: string | null, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(tabletId)) return false;
    return withTx(this.db, async (tx) => {
      const now = new Date().toISOString();
      const row = await tx
        .updateTable("org_tablets")
        .set({ revoked_at: now, revoked_by: by, day_id: null, family_id: null })
        .where("org_id", "=", orgId)
        .where("id", "=", tabletId)
        .where("revoked_at", "is", null)
        .returning("id")
        .executeTakeFirst();
      if (!row) return false;
      await tx.updateTable("org_days").set({ closed_at: now, closed_by: "cabinet" }).where("org_id", "=", orgId).where("tablet_id", "=", tabletId).where("closed_at", "is", null).execute();
      await writeEvent(tx, orgId, actor, "tablet_off", `tablet:${tabletId}`);
      return true;
    });
  }

  async openDay(orgId: string, tabletId: string, codeHmac: string, o: CodeRules): Promise<CodeTry> {
    if (!isOrgId(orgId) || !UUID.test(tabletId)) return { r: "gone" };
    const now = o.now.toISOString();
    return withTx(this.db, async (tx): Promise<CodeTry> => {
      const t = await tx
        .selectFrom("org_tablets")
        .select(["id", "bad_codes", "paused_until", "day_id"])
        .where("org_id", "=", orgId)
        .where("id", "=", tabletId)
        .where("revoked_at", "is", null)
        .forUpdate()
        .executeTakeFirst();
      if (!t) return { r: "gone" };
      if (t.paused_until && Date.parse(t.paused_until) > o.now.getTime()) return { r: "paused", until: t.paused_until, fresh: false };
      const set = (v: Record<string, unknown>) => tx.updateTable("org_tablets").set(v).where("id", "=", t.id).execute();
      const v = await tx.selectFrom("kiosk_volunteers").select(["id", "name"]).where(ORG_OF, "=", orgId).where("code_hmac", "=", codeHmac).where("active", "=", true).executeTakeFirst();
      if (!v) {
        const bad = t.bad_codes + 1;
        if (bad < o.badCodes) {
          await set({ bad_codes: bad, paused_until: null });
          return { r: "wrong", left: o.badCodes - bad };
        }
        const until = new Date(o.now.getTime() + o.pauseMs).toISOString();
        await set({ bad_codes: 0, paused_until: until });
        await writeEvent(tx, orgId, { kind: "tablet", ref: tabletId }, PAUSE_EVENT, `tablet:${tabletId}`);
        return { r: "paused", until, fresh: true };
      }
      const open = await tx.selectFrom("org_days").select(["id", "volunteer_id", "closes_at"]).where("org_id", "=", orgId).where("tablet_id", "=", tabletId).where("closed_at", "is", null).executeTakeFirst();
      let dayId = open?.id;
      if (!open || open.volunteer_id !== v.id || Date.parse(open.closes_at) <= o.now.getTime()) {
        if (open) await tx.updateTable("org_days").set({ closed_at: now, closed_by: open.volunteer_id === v.id ? "night" : "switch" }).where("id", "=", open.id).execute();
        const day = await tx.insertInto("org_days").values({ org_id: orgId, tablet_id: tabletId, volunteer_id: v.id, opened_at: now, closes_at: o.closesAt }).returning("id").executeTakeFirstOrThrow();
        dayId = day.id;
        await writeEvent(tx, orgId, { kind: "volunteer", ref: v.id }, "day_opened", `tablet:${tabletId}`);
      }
      // книга прошлого человека вместе с новым кодом не открывается: её снова выберут из списка
      await set({ day_id: dayId, mode: "work", bad_codes: 0, paused_until: null, last_seen_at: now, family_id: null });
      return { r: "ok", dayId: dayId!, volunteerId: v.id, volunteerName: v.name };
    });
  }

  async closeDay(orgId: string, tabletId: string, by: DayCloser, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(tabletId)) return false;
    return withTx(this.db, async (tx) => {
      // замки в одном порядке с openDay: сначала планшет, потом день
      await tx.selectFrom("org_tablets").select("id").where("org_id", "=", orgId).where("id", "=", tabletId).forUpdate().executeTakeFirst();
      const day = await tx
        .updateTable("org_days")
        .set({ closed_at: new Date().toISOString(), closed_by: by })
        .where("org_id", "=", orgId)
        .where("tablet_id", "=", tabletId)
        .where("closed_at", "is", null)
        .returning("id")
        .executeTakeFirst();
      if (!day) return false;
      await tx.updateTable("org_tablets").set({ day_id: null, family_id: null }).where("org_id", "=", orgId).where("id", "=", tabletId).execute();
      await writeEvent(tx, orgId, actor, "day_closed", `tablet:${tabletId}`);
      return true;
    });
  }

  private async setTablet(orgId: string, tabletId: string, set: { mode?: TabletMode; family_id?: string | null }) {
    if (!isOrgId(orgId) || !UUID.test(tabletId)) return false;
    const row = await this.db.updateTable("org_tablets").set(set).where("org_id", "=", orgId).where("id", "=", tabletId).where("revoked_at", "is", null).returning("id").executeTakeFirst();
    return Boolean(row);
  }

  setMode(orgId: string, tabletId: string, mode: Exclude<TabletMode, "work">) {
    return this.setTablet(orgId, tabletId, { mode, family_id: null });
  }

  async setBook(orgId: string, tabletId: string, familyId: string | null) {
    if (familyId !== null && !UUID.test(familyId)) return false;
    return this.setTablet(orgId, tabletId, { family_id: familyId });
  }

  async touch(orgId: string, tabletId: string, now: Date) {
    if (!isOrgId(orgId) || !UUID.test(tabletId)) return;
    await this.db
      .updateTable("org_tablets")
      .set({ last_seen_at: now.toISOString() })
      .where("org_id", "=", orgId)
      .where("id", "=", tabletId)
      .where("revoked_at", "is", null)
      .where((eb) => eb.or([eb("last_seen_at", "is", null), eb("last_seen_at", "<", new Date(now.getTime() - TOUCH_MS).toISOString())]))
      .execute();
  }

  async volunteers(orgId: string): Promise<VolunteerCard[]> {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db.selectFrom("kiosk_volunteers").select(["id", "name", "active", "code_hmac", "code_set_at"]).where(ORG_OF, "=", orgId).orderBy("active", "desc").orderBy("name").orderBy("id").execute();
    return rows.map((r) => ({ id: r.id, name: r.name, active: r.active, codeSetAt: r.code_hmac ? r.code_set_at : null }));
  }

  async addVolunteer(orgId: string, name: string, codeHmac: string, actor: CenterActor) {
    if (!isOrgId(orgId)) throw new Error("нет такого центра");
    return withTx(this.db, async (tx) => {
      const row = await tx.insertInto("kiosk_volunteers").values({ name, org_id: orgId, code_hmac: codeHmac, code_set_at: new Date().toISOString() }).returning("id").executeTakeFirstOrThrow();
      await writeEvent(tx, orgId, actor, "volunteer_added", `volunteer:${row.id}`);
      return { id: row.id };
    }).catch((e: unknown) => {
      if (isUnique(e)) return "taken" as const;
      throw e;
    });
  }

  async setCode(orgId: string, volunteerId: string, codeHmac: string, actor: CenterActor): Promise<SetCode> {
    if (!isOrgId(orgId) || !UUID.test(volunteerId)) return "not_found";
    return withTx(this.db, async (tx) => {
      const row = await tx
        .updateTable("kiosk_volunteers")
        .set({ code_hmac: codeHmac, code_set_at: new Date().toISOString(), active: true })
        .where(ORG_OF, "=", orgId)
        .where("id", "=", volunteerId)
        .returning("id")
        .executeTakeFirst();
      if (!row) return "not_found" as const;
      await writeEvent(tx, orgId, actor, "volunteer_code", `volunteer:${volunteerId}`);
      return "ok" as const;
    }).catch((e: unknown) => {
      if (isUnique(e)) return "taken" as const;
      throw e;
    });
  }

  async switchOff(orgId: string, volunteerId: string, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(volunteerId)) return false;
    return withTx(this.db, async (tx) => {
      // замок планшетов — раньше волонтёра, как в openDay: код в эту секунду либо успел, либо уже не подходит
      const busy = await tx
        .selectFrom("org_tablets")
        .select("id")
        .where("org_id", "=", orgId)
        .where("day_id", "in", tx.selectFrom("org_days").select("id").where("org_id", "=", orgId).where("volunteer_id", "=", volunteerId).where("closed_at", "is", null))
        .forUpdate()
        .execute();
      const row = await tx
        .updateTable("kiosk_volunteers")
        .set({ active: false, code_hmac: null, code_set_at: null })
        .where(ORG_OF, "=", orgId)
        .where("id", "=", volunteerId)
        .where("active", "=", true)
        .returning("id")
        .executeTakeFirst();
      if (!row) return false;
      await tx.updateTable("org_days").set({ closed_at: new Date().toISOString(), closed_by: "cabinet" }).where("org_id", "=", orgId).where("volunteer_id", "=", volunteerId).where("closed_at", "is", null).execute();
      if (busy.length) await tx.updateTable("org_tablets").set({ day_id: null, family_id: null }).where("org_id", "=", orgId).where("id", "in", busy.map((t) => t.id)).execute();
      await writeEvent(tx, orgId, actor, "volunteer_off", `volunteer:${volunteerId}`);
      return true;
    });
  }

  async pausesSince(orgId: string, since: Date) {
    if (!isOrgId(orgId)) return 0;
    const { n } = await this.db
      .selectFrom("org_events")
      .select((eb) => eb.fn.countAll<string>().as("n"))
      .where("org_id", "=", orgId)
      .where("action", "=", PAUSE_EVENT)
      .where("at", ">=", since.toISOString())
      .executeTakeFirstOrThrow();
    return Number(n);
  }

  async codeCenter(codeHmac: string, now: Date) {
    const code = await this.db
      .selectFrom("org_tablet_codes")
      .select("org_id")
      .where("code_hmac", "=", codeHmac)
      .where("used_at", "is", null)
      .where("expires_at", ">", now.toISOString())
      .where("org_id", "in", this.db.selectFrom("orgs").select("id").where("status", "=", "active"))
      .executeTakeFirst();
    return code?.org_id ?? null;
  }

  async pair(codeHmac: string, tokenHash: string, now: Date) {
    return withTx(this.db, async (tx) => {
      const code = await tx
        .updateTable("org_tablet_codes")
        .set({ used_at: now.toISOString() })
        .where("code_hmac", "=", codeHmac)
        .where("used_at", "is", null)
        .where("expires_at", ">", now.toISOString())
        .where("org_id", "in", tx.selectFrom("orgs").select("id").where("status", "=", "active"))
        .returning(["org_id", "name", "created_by"])
        .executeTakeFirst();
      if (!code) return null;
      // work без открытого дня не даёт ничего, кроме главного экрана: запись попросит код
      const t = await tx
        .insertInto("org_tablets")
        .values({ org_id: code.org_id, name: code.name, token_hash: tokenHash, mode: "work", paired_by: code.created_by, paired_at: now.toISOString(), last_seen_at: now.toISOString() })
        .returning("id")
        .executeTakeFirstOrThrow();
      await writeEvent(tx, code.org_id, { kind: "tablet", ref: t.id }, "tablet_on", `tablet:${t.id}`);
      return { orgId: code.org_id, tabletId: t.id };
    });
  }

  async dueDays(now: Date): Promise<OpenDayRow[]> {
    const rows = await this.db
      .selectFrom("org_days as d")
      .innerJoin("org_tablets as t", "t.id", "d.tablet_id")
      .select(["d.id", "d.org_id", "d.tablet_id", "d.closes_at", "t.family_id", "t.last_seen_at"])
      .where("d.closed_at", "is", null)
      .where("d.closes_at", "<=", now.toISOString())
      .orderBy("d.closes_at")
      .limit(500)
      .execute();
    return rows.map((r) => ({ id: r.id, orgId: r.org_id, tabletId: r.tablet_id, closesAt: r.closes_at, familyId: r.family_id, lastSeenAt: r.last_seen_at }));
  }
}
