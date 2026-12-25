import "server-only";
// Ц2 (docs/v3/CENTERS.md §6): сотрудники и приглашения. Права проверяет вызывающий (requireOrg("org_people")), здесь — правила:
// одна почта — одно живое приглашение; письмо не ушло — приглашения нет; ссылка — ключ на почту: без входа под ней не принимается.
// В базе — только хэш ссылки, сама ссылка живёт в письме.
import { randomUUID } from "node:crypto";
import type { AuthService } from "@/lib/auth/service";
import { hashToken, centerLinkToken } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/token-service";
import type { CenterActor } from "@/lib/db/centers";
import { deskStore, type DeskStore, type OrgInviteRow } from "@/lib/db/centers/desk";
import type { MemberRole, OrgRow } from "@/lib/types";
import { getMailer } from "@/lib/mail";
import { centerMailUrl, sendCenterMail } from "@/lib/mail/centers/send";
import { CENTER } from "./settings";
import { centerOpen } from "./shown";

/** Живых приглашений разом: больше — кто-то ошибся или рассылает. */
export const MAX_INVITES = 20;

export type InviteResult = { ok: true; shown?: string } | { ok: false; error: "email" | "already" | "many" | "mail" | "err" };

export interface InviteInput {
  org: Pick<OrgRow, "id" | "name">;
  email: string;
  role: MemberRole;
  /** Кто пригласил: аккаунт руководителя; null — команда */
  by: string | null;
  actor: CenterActor;
  origin: string;
  lang: string;
}

type Mail = typeof sendCenterMail;

export async function inviteMember(d: { service: AuthService; store: DeskStore; mail?: Mail }, i: InviteInput): Promise<InviteResult> {
  const pepper = tokenConfig().pepper;
  if (!pepper) return { ok: false, error: "err" };
  const enc = d.service.staffEmail(i.email);
  if (!enc) return { ok: false, error: "email" };
  const members = (await d.store.members(i.org.id)).filter((m) => !m.removed_at);
  const hmacs = await Promise.all(members.map((m) => d.service.emailHmacOf(m.account_id)));
  if (hmacs.includes(enc.emailHmac)) return { ok: false, error: "already" };
  // прежнее приглашение на ту же почту гасим: рабочая ссылка у человека одна — из последнего письма
  for (const old of await d.store.invites(i.org.id)) if (old.email_hmac === enc.emailHmac) await d.store.revokeInvite(i.org.id, old.id, i.actor);
  const id = randomUUID();
  const token = centerLinkToken(pepper, "center-invite", id);
  const added = await d.store.addInvite(
    i.org.id,
    { id, ...enc, role: i.role, tokenHmac: hashToken(token, pepper), expiresAt: new Date(Date.now() + CENTER.inviteMs).toISOString(), createdBy: i.by, actor: i.actor },
    MAX_INVITES,
  );
  if (!added) return { ok: false, error: "many" };
  try {
    const vars = { days: String(Math.round(CENTER.inviteMs / 86_400_000)) };
    const sent = await (d.mail ?? sendCenterMail)(
      i.email.trim(),
      { kind: "member_invite", center: i.org.name, url: centerMailUrl(`/center/join/${token}`, i.origin), vars },
      i.lang,
    );
    return { ok: true, shown: sent.shown };
  } catch {
    // ссылку никто не получил — приглашения быть не должно
    await d.store.revokeInvite(i.org.id, id, i.actor);
    return { ok: false, error: "mail" };
  }
}

/** Приглашение по ссылке. Чужая, принятая, отозванная, просроченная, центр закрыт — одно и то же «нет». */
export async function openInvite(token: string): Promise<(OrgInviteRow & { org: OrgRow }) | null> {
  const store = deskStore();
  const pepper = tokenConfig().pepper;
  if (!store || !pepper || !/^[0-9a-f]{64}$/.test(token)) return null;
  const row = await store.inviteByHash(hashToken(token, pepper));
  if (!row || row.accepted_at || row.revoked_at || Date.parse(row.expires_at) <= Date.now()) return null;
  if (row.org.status === "closed" || row.org.status === "declined") return null;
  return (await centerOpen(row.org.id)) ? row : null; // Ф3 (§20): центр не показан — ссылки как будто нет
}

export type JoinResult = "ok" | "gone" | "other";

/** Тестовый сайт (почта не уходит, коды — на экране): ссылки живых приглашений, чтобы их можно было открыть. В Production всегда пусто. */
export function devInviteLinks(rows: readonly { id: string }[]): Map<string, string> {
  const pepper = tokenConfig().pepper;
  if (!pepper || getMailer().mode !== "dev") return new Map();
  return new Map(rows.map((r) => [r.id, `/center/join/${centerLinkToken(pepper, "center-invite", r.id)}`]));
}

/** Принять приглашение: только аккаунтом той почты, на которую оно ушло. */
export async function joinCenter(token: string, me: { accountId: string; service: Pick<AuthService, "emailHmacOf"> }): Promise<{ r: JoinResult; orgId?: string }> {
  const invite = await openInvite(token);
  if (!invite) return { r: "gone" };
  if ((await me.service.emailHmacOf(me.accountId)) !== invite.email_hmac) return { r: "other" };
  return { r: await deskStore()!.acceptInvite(invite.org_id, invite.id, me.accountId), orgId: invite.org_id };
}
