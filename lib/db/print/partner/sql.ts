import "server-only";
// П2 (docs/v3/PRINT.md §5): кабинет типографии на Kysely. Люди и приглашения меняются под замком строки партнёра: двое не снимут друг друга
// одновременно. Переписку и журнал база разрешает только пополнять.
import type { AccessWhat, DeskActor, NewPartnerInvite, PrintDesk } from "@/lib/print/partner/desk";
import { MAX_PRINT_INVITES } from "@/lib/print/partner/desk";
import type { PartnerRole } from "@/lib/print/types";
import { withTx, type DbOrTx, type Tx } from "../../sql/core";
import { asPartner } from "../people/row";
import { asInvite, asMessage, UUID } from "./row";

const INVITE = ["id", "partner_id", "email_hmac", "email_enc", "role", "expires_at", "accepted_at", "revoked_at"] as const;

const live = (db: DbOrTx, partnerId: string) =>
  db
    .selectFrom("print_invites")
    .where("partner_id", "=", partnerId)
    .where("accepted_at", "is", null)
    .where("revoked_at", "is", null)
    .where("expires_at", ">", new Date().toISOString());

const note = (tx: Tx, partnerId: string, by: DeskActor, action: string, ref: string) =>
  tx.insertInto("print_log").values({ partner_id: partnerId, side: by.side, actor: by.id, action, ref }).execute();

export class SqlPrintDesk implements PrintDesk {
  readonly kind = "sql" as const;
  constructor(private readonly db: DbOrTx) {}

  async people(partnerId: string) {
    if (!UUID.test(partnerId)) return [];
    const rows = await this.db
      .selectFrom("print_members")
      .select(["account_id", "role", "created_at"])
      .where("partner_id", "=", partnerId)
      .where("removed_at", "is", null)
      .orderBy("created_at")
      .orderBy("account_id")
      .execute();
    return rows.map((r) => ({ accountId: r.account_id, role: r.role as PartnerRole, createdAt: r.created_at }));
  }

  private change(partnerId: string, accountId: string, next: PartnerRole | null, by: DeskActor) {
    if (!UUID.test(partnerId) || !UUID.test(accountId)) return Promise.resolve("not_found" as const);
    return withTx(this.db, async (tx) => {
      await lock(tx, partnerId);
      const all = await tx.selectFrom("print_members").select(["account_id", "role"]).where("partner_id", "=", partnerId).where("removed_at", "is", null).execute();
      const row = all.find((m) => m.account_id === accountId);
      if (!row) return "not_found" as const;
      if (row.role === "manager" && next !== "manager" && all.filter((m) => m.role === "manager").length < 2) return "last_manager" as const;
      if (row.role === next) return "ok" as const;
      await tx
        .updateTable("print_members")
        .set(next ? { role: next } : { removed_at: new Date().toISOString() })
        .where("partner_id", "=", partnerId)
        .where("account_id", "=", accountId)
        .execute();
      await note(tx, partnerId, by, next ? "member_role" : "member_removed", accountId);
      return "ok" as const;
    });
  }
  setRole(partnerId: string, accountId: string, role: PartnerRole, by: DeskActor) {
    return this.change(partnerId, accountId, role, by);
  }
  remove(partnerId: string, accountId: string, by: DeskActor) {
    return this.change(partnerId, accountId, null, by);
  }

  async invites(partnerId: string) {
    if (!UUID.test(partnerId)) return [];
    return (await live(this.db, partnerId).select(INVITE).orderBy("created_at", "desc").orderBy("id").execute()).map(asInvite);
  }

  async addInvite(partnerId: string, i: NewPartnerInvite, by: DeskActor) {
    if (!UUID.test(partnerId)) return false;
    return withTx(this.db, async (tx) => {
      const partner = await lock(tx, partnerId);
      if (!partner || partner.status === "closed") return false;
      const now = await live(tx, partnerId).select(["id", "email_hmac"]).execute();
      const old = now.filter((r) => r.email_hmac === i.emailHmac).map((r) => r.id);
      if (now.length - old.length >= MAX_PRINT_INVITES) return false;
      if (old.length) await tx.updateTable("print_invites").set({ revoked_at: new Date().toISOString() }).where("id", "in", old).execute();
      await tx
        .insertInto("print_invites")
        .values({ id: i.id, partner_id: partnerId, email_hmac: i.emailHmac, email_enc: i.emailEnc, role: i.role, token_hmac: i.tokenHmac, expires_at: i.expiresAt, created_by: by.id })
        .execute();
      await note(tx, partnerId, by, "member_invited", i.id);
      return true;
    });
  }

  async revokeInvite(partnerId: string, id: string, by: DeskActor) {
    if (!UUID.test(partnerId) || !UUID.test(id)) return false;
    return withTx(this.db, async (tx) => {
      const row = await tx
        .updateTable("print_invites")
        .set({ revoked_at: new Date().toISOString() })
        .where("partner_id", "=", partnerId)
        .where("id", "=", id)
        .where("accepted_at", "is", null)
        .where("revoked_at", "is", null)
        .returning("id")
        .executeTakeFirst();
      if (row) await note(tx, partnerId, by, "invite_revoked", id);
      return Boolean(row);
    });
  }

  async inviteByHash(tokenHmac: string) {
    const row = await this.db.selectFrom("print_invites").select(INVITE).where("token_hmac", "=", tokenHmac).executeTakeFirst();
    if (!row) return null;
    const p = await this.db.selectFrom("print_partners").selectAll().where("id", "=", row.partner_id).executeTakeFirstOrThrow();
    return { invite: asInvite(row), partner: asPartner(p) };
  }

  async acceptInvite(partnerId: string, id: string, accountId: string) {
    if (!UUID.test(partnerId) || !UUID.test(id) || !UUID.test(accountId)) return "gone" as const;
    return withTx(this.db, async (tx) => {
      const partner = await lock(tx, partnerId);
      if (!partner || partner.status === "closed") return "gone" as const;
      const now = new Date().toISOString();
      const row = await tx
        .updateTable("print_invites")
        .set({ accepted_at: now })
        .where("partner_id", "=", partnerId)
        .where("id", "=", id)
        .where("accepted_at", "is", null)
        .where("revoked_at", "is", null)
        .where("expires_at", ">", now)
        .returning(["role", "created_by"])
        .executeTakeFirst();
      if (!row) return "gone" as const;
      const was = await tx.selectFrom("print_members").select(["role", "removed_at"]).where("partner_id", "=", partnerId).where("account_id", "=", accountId).executeTakeFirst();
      // действующего руководителя приглашение «сотрудник» не понижает: последний остался бы без прав
      const role = was && !was.removed_at && was.role === "manager" ? "manager" : row.role;
      await tx
        .insertInto("print_members")
        .values({ partner_id: partnerId, account_id: accountId, role, added_by: row.created_by, created_at: now })
        .onConflict((oc) => oc.columns(["partner_id", "account_id"]).doUpdateSet({ role, removed_at: null }))
        .execute();
      await note(tx, partnerId, { side: "partner", id: accountId }, "member_joined", id);
      return "ok" as const;
    });
  }

  async messages(orderId: string, partnerId: string) {
    if (!UUID.test(orderId) || !UUID.test(partnerId)) return [];
    // порядок — по времени; на одинаковое время — по id, чтобы список не прыгал
    const rows = await this.db
      .selectFrom("print_messages")
      .innerJoin("print_orders", "print_orders.id", "print_messages.print_order_id")
      .select(["print_messages.id", "print_messages.side", "print_messages.body", "print_messages.created_at"])
      .where("print_messages.print_order_id", "=", orderId)
      .where("print_messages.partner_id", "=", partnerId)
      .whereRef("print_orders.partner_id", "=", "print_messages.partner_id")
      .orderBy("print_messages.created_at")
      .orderBy("print_messages.id")
      .execute();
    return rows.map(asMessage);
  }

  async addMessage(m: { id: string; orderId: string; partnerId: string; side: "us" | "partner"; author: string | null; text: string }) {
    if (!UUID.test(m.orderId) || !UUID.test(m.partnerId) || !UUID.test(m.id)) return false;
    return withTx(this.db, async (tx) => {
      if (!(await holds(tx, m.orderId, m.partnerId))) return false;
      await tx
        .insertInto("print_messages")
        .values({ id: m.id, print_order_id: m.orderId, partner_id: m.partnerId, side: m.side, actor: m.author, body: m.text })
        .onConflict((oc) => oc.column("id").doNothing())
        .execute();
      return true;
    });
  }

  async logAccess(a: { orderId: string; partnerId: string; actor: string; what: AccessWhat }) {
    if (!UUID.test(a.orderId) || !UUID.test(a.partnerId)) return false;
    return withTx(this.db, async (tx) => {
      if (!(await holds(tx, a.orderId, a.partnerId))) return false;
      await tx.insertInto("print_access").values({ print_order_id: a.orderId, partner_id: a.partnerId, side: "partner", actor: a.actor, what: a.what }).execute();
      return true;
    });
  }
}

const lock = (tx: Tx, partnerId: string) => tx.selectFrom("print_partners").select(["id", "status"]).where("id", "=", partnerId).forNoKeyUpdate().executeTakeFirst();

/** Заказ у этого партнёра — и останется у него, пока пишем строку: передать его в эту секунду другому не дадим. */
const holds = async (tx: Tx, orderId: string, partnerId: string) =>
  Boolean(await tx.selectFrom("print_orders").select("id").where("id", "=", orderId).where("partner_id", "=", partnerId).forShare().executeTakeFirst());
