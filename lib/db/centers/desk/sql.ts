import "server-only";
// Ц2: люди, приглашения, планшет и журнал центра на Kysely. Контракт — ./types.ts, двойник в памяти — ./memory.ts.
import { AKNC, isOrgId } from "@/lib/centers/ids";
import type { MemberRole, OrgMemberRow, OrgRow, OrgTabletRow } from "@/lib/types";
import { withTx, type DbOrTx } from "../../sql/core";
import { ORG_COLS, writeEvent } from "../sql";
import type { CenterActor } from "../types";
import type { DeskHome, DeskStore, MemberCenter, NewInvite, OrgCounts, OrgEventRow, OrgInviteRow, OrgListRow, TabletSession } from "./types";

const INVITE_COLS = ["id", "org_id", "email_hmac", "email_enc", "role", "expires_at", "accepted_at", "revoked_at", "created_by", "created_at"] as const;
const MEMBER_COLS = ["org_id", "account_id", "role", "title", "added_by", "created_at", "removed_at"] as const;
const TABLET_COLS = ["id", "org_id", "name", "mode", "day_id", "family_id", "bad_codes", "paused_until", "paired_by", "paired_at", "last_seen_at", "revoked_at"] as const;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export class SqlDeskStore implements DeskStore {
  constructor(private db: DbOrTx) {}

  async members(orgId: string) {
    if (!isOrgId(orgId)) return [];
    const rows = await this.db.selectFrom("org_members").select(MEMBER_COLS).where("org_id", "=", orgId).orderBy("created_at").orderBy("account_id").execute();
    return rows as unknown as OrgMemberRow[];
  }

  /** Правка сотрудника под замком центра: двое не снимут друг друга одновременно. */
  private async change(orgId: string, accountId: string, actor: CenterActor, next: MemberRole | null) {
    if (!isOrgId(orgId) || !UUID.test(accountId)) return "not_found" as const;
    return withTx(this.db, async (tx) => {
      await tx.selectFrom("orgs").select("id").where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
      const live = await tx.selectFrom("org_members").select(["account_id", "role"]).where("org_id", "=", orgId).where("removed_at", "is", null).execute();
      const row = live.find((m) => m.account_id === accountId);
      if (!row) return "not_found" as const;
      if (row.role === "manager" && next !== "manager" && live.filter((m) => m.role === "manager").length < 2) return "last_manager" as const;
      if (row.role === next) return "ok" as const;
      await tx
        .updateTable("org_members")
        .set(next ? { role: next } : { removed_at: new Date().toISOString() })
        .where("org_id", "=", orgId)
        .where("account_id", "=", accountId)
        .execute();
      await writeEvent(tx, orgId, actor, next ? "member_role" : "member_removed", `member:${accountId}`);
      return "ok" as const;
    });
  }

  setRole(orgId: string, accountId: string, role: MemberRole, actor: CenterActor) {
    return this.change(orgId, accountId, actor, role);
  }

  removeMember(orgId: string, accountId: string, actor: CenterActor) {
    return this.change(orgId, accountId, actor, null);
  }

  async invites(orgId: string) {
    if (!isOrgId(orgId)) return [];
    const rows = await openInvites(this.db, orgId).select(INVITE_COLS).orderBy("created_at", "desc").execute();
    return rows as unknown as OrgInviteRow[];
  }

  async addInvite(orgId: string, i: NewInvite, max: number) {
    if (!isOrgId(orgId)) return false;
    return withTx(this.db, async (tx) => {
      const org = await tx.selectFrom("orgs").select("id").where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
      const { n } = await openInvites(tx, orgId).select((eb) => eb.fn.countAll<string>().as("n")).executeTakeFirstOrThrow();
      if (!org || Number(n) >= max) return false;
      await tx
        .insertInto("org_invites")
        .values({ id: i.id, org_id: orgId, email_hmac: i.emailHmac, email_enc: i.emailEnc, role: i.role, token_hmac: i.tokenHmac, expires_at: i.expiresAt, created_by: i.createdBy })
        .execute();
      await writeEvent(tx, orgId, i.actor, "member_invited", `invite:${i.id}`);
      return true;
    });
  }

  async revokeInvite(orgId: string, id: string, actor: CenterActor) {
    if (!isOrgId(orgId) || !UUID.test(id)) return false;
    return withTx(this.db, async (tx) => {
      const row = await tx
        .updateTable("org_invites")
        .set({ revoked_at: new Date().toISOString() })
        .where("org_id", "=", orgId)
        .where("id", "=", id)
        .where("accepted_at", "is", null)
        .where("revoked_at", "is", null)
        .returning("id")
        .executeTakeFirst();
      if (row) await writeEvent(tx, orgId, actor, "invite_revoked", `invite:${id}`);
      return Boolean(row);
    });
  }

  async acceptInvite(orgId: string, id: string, accountId: string) {
    if (!isOrgId(orgId) || !UUID.test(id)) return "gone" as const;
    return withTx(this.db, async (tx) => {
      await tx.selectFrom("orgs").select("id").where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
      const now = new Date().toISOString();
      const row = await tx
        .updateTable("org_invites")
        .set({ accepted_at: now })
        .where("org_id", "=", orgId)
        .where("id", "=", id)
        .where("accepted_at", "is", null)
        .where("revoked_at", "is", null)
        .where("expires_at", ">", now)
        .returning(["role", "created_by"])
        .executeTakeFirst();
      if (!row) return "gone" as const;
      const was = await tx.selectFrom("org_members").select(["role", "removed_at"]).where("org_id", "=", orgId).where("account_id", "=", accountId).executeTakeFirst();
      // действующего руководителя приглашение «сотрудник» не понижает: последний руководитель иначе остался бы без прав
      const role = was && !was.removed_at && was.role === "manager" ? "manager" : row.role;
      await tx
        .insertInto("org_members")
        .values({ org_id: orgId, account_id: accountId, role, added_by: row.created_by, created_at: now })
        .onConflict((oc) => oc.columns(["org_id", "account_id"]).doUpdateSet({ role, removed_at: null }))
        .execute();
      await writeEvent(tx, orgId, { kind: role === "manager" ? "manager" : "staff", ref: accountId }, "member_joined", `member:${accountId}`);
      return "ok" as const;
    });
  }

  async counts(orgId: string) {
    if (!isOrgId(orgId)) return { managers: 0, staff: 0, tablets: 0 };
    return (await countsOf(this.db, [orgId])).get(orgId)!;
  }

  async home(orgId: string, today: string): Promise<DeskHome> {
    if (!isOrgId(orgId)) return { handed: 0, confirm: 0, eldersToday: 0, balance: null };
    const n = async (q: { executeTakeFirstOrThrow(): Promise<{ n: string }> }) => Number((await q.executeTakeFirstOrThrow()).n);
    const [handed, confirm, eldersToday, balance] = await Promise.all([
      n(this.db.selectFrom("org_books").select((eb) => eb.fn.countAll<string>().as("n")).where("org_id", "=", orgId).where("custody", "=", "family")),
      n(this.db.selectFrom("org_handovers").select((eb) => eb.fn.countAll<string>().as("n")).where("org_id", "=", orgId).where("status", "=", "waiting")),
      n(this.db.selectFrom("org_elders").select((eb) => eb.fn.countAll<string>().as("n")).where("org_id", "=", orgId).where("status", "=", "waiting").where("visit_on", "=", today)),
      this.db.selectFrom("org_balance").select("available").where("org_id", "=", orgId).where("unit", "=", "book").executeTakeFirst(),
    ]);
    return { handed, confirm, eldersToday, balance: balance?.available ?? null };
  }

  async setPinLogin(orgId: string, on: boolean, actor: CenterActor) {
    if (orgId !== AKNC) return "not_found" as const; // общий PIN — только у АКНЦ
    return withTx(this.db, async (tx) => {
      const org = await tx.selectFrom("orgs").select(["id", "pin_login"]).where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
      if (!org) return "not_found" as const;
      if (org.pin_login === on) return "ok" as const;
      const c = (await countsOf(tx, [orgId])).get(orgId)!;
      if (!on && (c.managers < 1 || c.tablets < 1)) return "not_ready" as const;
      await tx.updateTable("orgs").set({ pin_login: on }).where("id", "=", orgId).execute();
      await writeEvent(tx, orgId, actor, on ? "pin_on" : "pin_off", null);
      return "ok" as const;
    });
  }

  async log(orgId: string, actor: CenterActor, action: string, ref: string | null = null) {
    await writeEvent(this.db, orgId, actor, action, ref);
  }

  async events(orgId: string, o: { limit: number; before?: number | null }) {
    if (!isOrgId(orgId)) return [];
    let q = this.db.selectFrom("org_events").select(["id", "org_id", "actor_kind", "actor_ref", "action", "ref", "at"]).where("org_id", "=", orgId);
    if (o.before) q = q.where("id", "<", o.before);
    const rows = await q.orderBy("id", "desc").limit(o.limit).execute();
    return rows.map((r): OrgEventRow => ({ id: Number(r.id), orgId: r.org_id, actorKind: r.actor_kind as OrgEventRow["actorKind"], actorRef: r.actor_ref, action: r.action, ref: r.ref, at: r.at }));
  }

  async centersOf(accountId: string): Promise<MemberCenter[]> {
    if (!UUID.test(accountId)) return [];
    const rows = await this.db
      .selectFrom("org_members")
      .innerJoin("orgs", "orgs.id", "org_members.org_id")
      .select(ORG_COLS.map((c) => `orgs.${c}` as const))
      .select(["org_members.role as m_role", "org_members.title as m_title"])
      .where("org_members.account_id", "=", accountId)
      .where("org_members.removed_at", "is", null)
      .orderBy("org_members.created_at")
      .orderBy("orgs.id")
      .execute();
    return rows.map(({ m_role, m_title, ...org }) => ({ org: org as unknown as OrgRow, role: m_role as MemberRole, title: m_title }));
  }

  async tabletByHash(tokenHash: string): Promise<TabletSession | null> {
    const t = await this.db.selectFrom("org_tablets").select(TABLET_COLS).where("token_hash", "=", tokenHash).executeTakeFirst();
    if (!t) return null;
    const [org, day] = await Promise.all([
      this.db.selectFrom("orgs").select(ORG_COLS).where("id", "=", t.org_id).executeTakeFirstOrThrow(),
      t.day_id
        ? this.db
            .selectFrom("org_days")
            .leftJoin("kiosk_volunteers", "kiosk_volunteers.id", "org_days.volunteer_id")
            .select(["org_days.id", "org_days.volunteer_id", "org_days.closes_at", "org_days.closed_at", "kiosk_volunteers.id as v_id", "kiosk_volunteers.org_id as v_org", "kiosk_volunteers.active as v_active"])
            .where("org_days.id", "=", t.day_id)
            .where("org_days.tablet_id", "=", t.id)
            .where("org_days.org_id", "=", t.org_id)
            .executeTakeFirst()
        : undefined,
    ]);
    return {
      tablet: t as unknown as OrgTabletRow,
      org: org as unknown as OrgRow,
      day: day
        ? { id: day.id, volunteerId: day.volunteer_id, closesAt: day.closes_at, closedAt: day.closed_at, volunteer: day.v_id ? { orgId: day.v_org ?? AKNC, active: day.v_active === true } : null }
        : null,
    };
  }

  async inviteByHash(tokenHash: string) {
    const row = await this.db.selectFrom("org_invites").select(INVITE_COLS).where("token_hmac", "=", tokenHash).executeTakeFirst();
    if (!row) return null;
    const org = await this.db.selectFrom("orgs").select(ORG_COLS).where("id", "=", row.org_id).executeTakeFirstOrThrow();
    return { ...(row as unknown as OrgInviteRow), org: org as unknown as OrgRow };
  }

  async allOrgs(): Promise<OrgListRow[]> {
    const orgs = (await this.db.selectFrom("orgs").select(ORG_COLS).orderBy("created_at").orderBy("id").execute()) as unknown as OrgRow[];
    const counts = await countsOf(this.db, orgs.map((o) => o.id));
    return orgs.map((o) => ({ ...o, counts: counts.get(o.id)! }));
  }
}

const openInvites = (db: DbOrTx, orgId: string) =>
  db.selectFrom("org_invites").where("org_id", "=", orgId).where("accepted_at", "is", null).where("revoked_at", "is", null).where("expires_at", ">", new Date().toISOString());

async function countsOf(db: DbOrTx, orgIds: readonly string[]): Promise<Map<string, OrgCounts>> {
  const out = new Map(orgIds.map((id) => [id, { managers: 0, staff: 0, tablets: 0 }]));
  if (!orgIds.length) return out;
  const [members, tablets] = await Promise.all([
    db.selectFrom("org_members").select(["org_id", "role", (eb) => eb.fn.countAll<string>().as("n")]).where("org_id", "in", [...orgIds]).where("removed_at", "is", null).groupBy(["org_id", "role"]).execute(),
    db.selectFrom("org_tablets").select(["org_id", (eb) => eb.fn.countAll<string>().as("n")]).where("org_id", "in", [...orgIds]).where("revoked_at", "is", null).groupBy("org_id").execute(),
  ]);
  for (const m of members) out.get(m.org_id)![m.role === "manager" ? "managers" : "staff"] = Number(m.n);
  for (const t of tablets) out.get(t.org_id)!.tablets = Number(t.n);
  return out;
}
