import "server-only";
// Ц2: люди, приглашения, планшет и журнал центра в памяти процесса — запуск без базы и тесты. Контракт — ./types.ts, двойник — ./sql.ts.
// Центры и журнал — те же, что у MemoryCenterStore.
import { AKNC } from "@/lib/centers/ids";
import type { MemberRole, OrgMemberRow, OrgTabletRow } from "@/lib/types";
import type { MemoryCenterStore } from "../memory";
import type { CenterActor } from "../types";
import type { DeskStore, MemberCenter, NewInvite, OrgCounts, OrgInviteRow, OrgListRow, TabletSession } from "./types";

const at = () => new Date().toISOString();

export class MemoryDeskStore implements DeskStore {
  memberRows: OrgMemberRow[] = [];
  inviteRows: (OrgInviteRow & { token_hmac: string })[] = [];
  tablets: (OrgTabletRow & { token_hash: string })[] = [];
  days = new Map<string, NonNullable<TabletSession["day"]>>();

  constructor(private center: Pick<MemoryCenterStore, "orgs" | "events" | "rows" | "elders" | "handovers">) {}

  private live(orgId: string) {
    return this.memberRows.filter((m) => m.org_id === orgId && !m.removed_at);
  }

  private write(orgId: string, actor: CenterActor, action: string, ref: string | null) {
    this.center.events.push({ orgId, actorKind: actor.kind, actorRef: actor.ref ?? null, action, ref, at: at() });
  }

  async members(orgId: string) {
    return structuredClone(this.memberRows.filter((m) => m.org_id === orgId));
  }

  private change(orgId: string, accountId: string, actor: CenterActor, next: MemberRole | null) {
    const row = this.live(orgId).find((m) => m.account_id === accountId);
    if (!row) return "not_found" as const;
    if (row.role === "manager" && next !== "manager" && this.live(orgId).filter((m) => m.role === "manager").length < 2) return "last_manager" as const;
    if (row.role === next) return "ok" as const;
    Object.assign(row, next ? { role: next } : { removed_at: at() });
    this.write(orgId, actor, next ? "member_role" : "member_removed", `member:${accountId}`);
    return "ok" as const;
  }

  async setRole(orgId: string, accountId: string, role: MemberRole, actor: CenterActor) {
    return this.change(orgId, accountId, actor, role);
  }

  async removeMember(orgId: string, accountId: string, actor: CenterActor) {
    return this.change(orgId, accountId, actor, null);
  }

  private open(orgId: string) {
    return this.inviteRows.filter((i) => i.org_id === orgId && !i.accepted_at && !i.revoked_at && i.expires_at > at());
  }

  async invites(orgId: string) {
    return this.open(orgId)
      .map(({ token_hmac: _, ...i }) => ({ ...i }))
      .reverse();
  }

  async addInvite(orgId: string, i: NewInvite, max: number) {
    if (!this.center.orgs.has(orgId) || this.open(orgId).length >= max) return false;
    this.inviteRows.push({
      id: i.id,
      org_id: orgId,
      email_hmac: i.emailHmac,
      email_enc: i.emailEnc,
      role: i.role,
      token_hmac: i.tokenHmac,
      expires_at: i.expiresAt,
      accepted_at: null,
      revoked_at: null,
      created_by: i.createdBy,
      created_at: at(),
    });
    this.write(orgId, i.actor, "member_invited", `invite:${i.id}`);
    return true;
  }

  async revokeInvite(orgId: string, id: string, actor: CenterActor) {
    const row = this.inviteRows.find((i) => i.org_id === orgId && i.id === id && !i.accepted_at && !i.revoked_at);
    if (!row) return false;
    row.revoked_at = at();
    this.write(orgId, actor, "invite_revoked", `invite:${id}`);
    return true;
  }

  async acceptInvite(orgId: string, id: string, accountId: string) {
    const inv = this.open(orgId).find((i) => i.id === id);
    if (!inv) return "gone" as const;
    inv.accepted_at = at();
    const was = this.memberRows.find((m) => m.org_id === orgId && m.account_id === accountId);
    const role = was && !was.removed_at && was.role === "manager" ? "manager" : inv.role;
    if (was) Object.assign(was, { role, removed_at: null });
    else this.memberRows.push({ org_id: orgId, account_id: accountId, role, title: null, added_by: inv.created_by, created_at: at(), removed_at: null });
    this.write(orgId, { kind: role, ref: accountId }, "member_joined", `member:${accountId}`);
    return "ok" as const;
  }

  async counts(orgId: string): Promise<OrgCounts> {
    const live = this.live(orgId);
    const managers = live.filter((m) => m.role === "manager").length;
    return { managers, staff: live.length - managers, tablets: this.tablets.filter((t) => t.org_id === orgId && !t.revoked_at).length };
  }

  /** Баланса в памяти нет: его хранилище приносит Ц7 — вместе с этим числом. */
  async home(orgId: string, today: string) {
    const handed = [...this.center.rows.values()].filter((r) => r.org_id === orgId && r.custody === "family").length;
    const eldersToday = [...this.center.elders.values()].filter((e) => e.org_id === orgId && e.status === "waiting" && e.visit_on === today).length;
    const confirm = [...this.center.handovers.values()].filter((h) => h.org_id === orgId && h.status === "waiting").length;
    return { handed, confirm, eldersToday, balance: null };
  }

  async setPinLogin(orgId: string, on: boolean, actor: CenterActor) {
    const org = this.center.orgs.get(orgId);
    if (orgId !== AKNC || !org) return "not_found" as const;
    if (org.pin_login === on) return "ok" as const;
    const c = await this.counts(orgId);
    if (!on && (c.managers < 1 || c.tablets < 1)) return "not_ready" as const;
    org.pin_login = on;
    this.write(orgId, actor, on ? "pin_on" : "pin_off", null);
    return "ok" as const;
  }

  async log(orgId: string, actor: CenterActor, action: string, ref: string | null = null) {
    this.write(orgId, actor, action, ref);
  }

  async events(orgId: string, o: { limit: number; before?: number | null }) {
    return this.center.events
      .map((e, i) => ({ ...e, id: i + 1 }))
      .filter((e) => e.orgId === orgId && (!o.before || e.id < o.before))
      .reverse()
      .slice(0, o.limit);
  }

  async centersOf(accountId: string): Promise<MemberCenter[]> {
    return this.memberRows.flatMap((m) => {
      const org = m.account_id === accountId && !m.removed_at ? this.center.orgs.get(m.org_id) : undefined;
      return org ? [{ org: structuredClone(org), role: m.role, title: m.title }] : [];
    });
  }

  async tabletByHash(tokenHash: string): Promise<TabletSession | null> {
    const hit = this.tablets.find((t) => t.token_hash === tokenHash);
    const org = hit && this.center.orgs.get(hit.org_id);
    if (!hit || !org) return null;
    const { token_hash: _, ...tablet } = hit;
    return structuredClone({ tablet, org, day: (tablet.day_id && this.days.get(tablet.day_id)) || null });
  }

  async inviteByHash(tokenHash: string) {
    const hit = this.inviteRows.find((i) => i.token_hmac === tokenHash);
    const org = hit && this.center.orgs.get(hit.org_id);
    if (!hit || !org) return null;
    const { token_hmac: _, ...row } = hit;
    return structuredClone({ ...row, org });
  }

  async allOrgs(): Promise<OrgListRow[]> {
    return Promise.all([...this.center.orgs.values()].map(async (o) => ({ ...structuredClone(o), counts: await this.counts(o.id) })));
  }
}
