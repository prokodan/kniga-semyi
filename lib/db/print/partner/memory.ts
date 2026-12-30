import type { AccessWhat, DeskActor, NewPartnerInvite, PrintDesk } from "@/lib/print/partner/desk";
import { MAX_PRINT_INVITES } from "@/lib/print/partner/desk";
import type { PartnerRole } from "@/lib/print/types";
import type { PrintMemory } from "../memory";
import { asPartner } from "../people/row";
import { asInvite, asMessage } from "./row";

/** Двойник sql.ts: правила те же — их держит общий контракт partner.test.ts. */
export class MemoryPrintDesk implements PrintDesk {
  readonly kind = "memory" as const;
  constructor(private readonly m: PrintMemory) {}

  private live = (partnerId: string) => this.m.print_members.filter((x) => x.partner_id === partnerId && x.removed_at === null);
  private open = (partnerId: string) => this.m.print_invites.filter((x) => x.partner_id === partnerId && !x.accepted_at && !x.revoked_at && Date.parse(x.expires_at) > Date.now());
  private works = (partnerId: string) => this.m.print_partners.some((p) => p.id === partnerId && p.status !== "closed");
  private holds = (orderId: string, partnerId: string) => this.m.print_orders.some((o) => o.id === orderId && o.partner_id === partnerId);
  private note(partnerId: string, by: DeskActor, action: string, ref: string) {
    this.m.print_log.push({ id: this.m.seq(), partner_id: partnerId, side: by.side, actor: by.id, action, ref, at: new Date().toISOString() });
  }

  async people(partnerId: string) {
    return this.live(partnerId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.account_id.localeCompare(b.account_id))
      .map((r) => ({ accountId: r.account_id, role: r.role as PartnerRole, createdAt: r.created_at }));
  }

  private change(partnerId: string, accountId: string, next: PartnerRole | null, by: DeskActor) {
    const all = this.live(partnerId);
    const row = all.find((x) => x.account_id === accountId);
    if (!row) return "not_found" as const;
    if (row.role === "manager" && next !== "manager" && all.filter((x) => x.role === "manager").length < 2) return "last_manager" as const;
    if (row.role === next) return "ok" as const;
    if (next) row.role = next;
    else row.removed_at = new Date().toISOString();
    this.note(partnerId, by, next ? "member_role" : "member_removed", accountId);
    return "ok" as const;
  }
  async setRole(partnerId: string, accountId: string, role: PartnerRole, by: DeskActor) {
    return this.change(partnerId, accountId, role, by);
  }
  async remove(partnerId: string, accountId: string, by: DeskActor) {
    return this.change(partnerId, accountId, null, by);
  }

  async invites(partnerId: string) {
    return this.open(partnerId).reverse().map(asInvite);
  }

  async addInvite(partnerId: string, i: NewPartnerInvite, by: DeskActor) {
    if (!this.works(partnerId)) return false;
    const now = this.open(partnerId);
    const old = now.filter((r) => r.email_hmac === i.emailHmac);
    if (now.length - old.length >= MAX_PRINT_INVITES) return false;
    const at = new Date().toISOString();
    for (const r of old) r.revoked_at = at;
    this.m.print_invites.push({ id: i.id, partner_id: partnerId, email_hmac: i.emailHmac, email_enc: i.emailEnc, role: i.role, token_hmac: i.tokenHmac, expires_at: i.expiresAt, accepted_at: null, revoked_at: null, created_by: by.id, created_at: at });
    this.note(partnerId, by, "member_invited", i.id);
    return true;
  }

  async revokeInvite(partnerId: string, id: string, by: DeskActor) {
    const row = this.m.print_invites.find((x) => x.partner_id === partnerId && x.id === id && !x.accepted_at && !x.revoked_at);
    if (!row) return false;
    row.revoked_at = new Date().toISOString();
    this.note(partnerId, by, "invite_revoked", id);
    return true;
  }

  async inviteByHash(tokenHmac: string) {
    const row = this.m.print_invites.find((x) => x.token_hmac === tokenHmac);
    const p = row && this.m.print_partners.find((x) => x.id === row.partner_id);
    return row && p ? { invite: asInvite(row), partner: asPartner(p) } : null;
  }

  async acceptInvite(partnerId: string, id: string, accountId: string) {
    const row = this.open(partnerId).find((x) => x.id === id);
    if (!row || !this.works(partnerId)) return "gone" as const;
    const at = new Date().toISOString();
    row.accepted_at = at;
    const was = this.m.print_members.find((x) => x.partner_id === partnerId && x.account_id === accountId);
    if (was) {
      if (was.removed_at || was.role !== "manager") was.role = row.role;
      was.removed_at = null;
    } else this.m.print_members.push({ partner_id: partnerId, account_id: accountId, role: row.role, added_by: row.created_by, created_at: at, removed_at: null });
    this.note(partnerId, { side: "partner", id: accountId }, "member_joined", id);
    return "ok" as const;
  }

  async messages(orderId: string, partnerId: string) {
    if (!this.holds(orderId, partnerId)) return [];
    return this.m.print_messages.filter((x) => x.print_order_id === orderId && x.partner_id === partnerId).map(asMessage);
  }

  async addMessage(m: { id: string; orderId: string; partnerId: string; side: "us" | "partner"; author: string | null; text: string }) {
    if (!this.holds(m.orderId, m.partnerId)) return false;
    if (!this.m.print_messages.some((x) => x.id === m.id))
      this.m.print_messages.push({ id: m.id, print_order_id: m.orderId, partner_id: m.partnerId, side: m.side, actor: m.author, body: m.text, created_at: new Date().toISOString() });
    return true;
  }

  async logAccess(a: { orderId: string; partnerId: string; actor: string; what: AccessWhat }) {
    if (!this.holds(a.orderId, a.partnerId)) return false;
    this.m.print_access.push({ id: this.m.seq(), print_order_id: a.orderId, partner_id: a.partnerId, side: "partner", actor: a.actor, what: a.what, at: new Date().toISOString() });
    return true;
  }
}
