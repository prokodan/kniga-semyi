import type { PrintMessage } from "@/lib/print/messages";
import type { PartnerInvite } from "@/lib/print/partner/desk";
import type { PartnerRole } from "@/lib/print/types";
import type { Row } from "../memory";

const iso = (v: string | Date): string => (typeof v === "string" ? v : v.toISOString());

export const asInvite = (r: Omit<Row<"print_invites">, "token_hmac" | "created_by" | "created_at">): PartnerInvite => ({
  id: r.id,
  partnerId: r.partner_id,
  emailHmac: r.email_hmac,
  emailEnc: r.email_enc,
  role: r.role as PartnerRole,
  expiresAt: iso(r.expires_at),
  acceptedAt: r.accepted_at,
  revokedAt: r.revoked_at,
});

export const asMessage = (r: Pick<Row<"print_messages">, "id" | "side" | "body" | "created_at">): PrintMessage => ({
  id: r.id,
  side: r.side === "us" ? "us" : "partner",
  text: r.body,
  at: r.created_at,
});

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
