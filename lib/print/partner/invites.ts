import "server-only";
// Приглашения в кабинет типографии (docs/v3/PRINT.md §5). Владелец — П2. П3 зовёт printInvites().invite() с карточки партнёра, когда заводит
// первого руководителя; кабинет — inviteToPartner(). Одна почта — одно живое приглашение; письмо не ушло — приглашения нет; ссылка — ключ на
// почту: без входа под ней не принимается. В базе только хэш ссылки, сама ссылка живёт в письме.
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { authService, requestOrigin } from "@/lib/auth/server";
import type { AuthService } from "@/lib/auth/service";
import { printDesk } from "@/lib/db/print/partner";
import { printPeople } from "@/lib/db/print/people";
import { hashToken, HASH_RE } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/token-service";
import { getT } from "@/lib/i18n/server";
import { getMailer } from "@/lib/mail";
import { centerMailUrl, sendCenterMail } from "@/lib/mail/centers/send";
import type { PrintPartner } from "../partners";
import type { PartnerRole } from "../types";
import { INVITE_DAYS, type DeskActor, type PartnerInvite, type PrintDesk } from "./desk";

export interface PrintInvites {
  /** Письмо со ссылкой на 7 дней; повтор на ту же почту отзывает прежнюю. В ответе и логах почты нет. */
  invite(o: { partnerId: string; email: string; role: PartnerRole; by: string }): Promise<{ ok: true } | { ok: false; code: "bad_email" | "already" | "mail_off" }>;
}

/** Ссылка выводится из id строки: показать её снова на тестовом сайте можно, хранить не нужно. */
export const inviteToken = (pepper: string, id: string): string => hashToken(`print-invite:${id}`, pepper);

export interface InviteDeps {
  service: Pick<AuthService, "staffEmail" | "emailHmacOf">;
  desk: PrintDesk;
  mail?: typeof sendCenterMail;
}
export interface InviteInput {
  partner: Pick<PrintPartner, "id" | "name" | "status">;
  email: string;
  role: PartnerRole;
  by: DeskActor;
  origin: string;
  lang: string;
}
export type InviteResult = { ok: true } | { ok: false; code: "bad_email" | "already" | "many" | "mail_off" };

export async function inviteToPartner(d: InviteDeps, i: InviteInput): Promise<InviteResult> {
  const pepper = tokenConfig().pepper;
  if (!pepper || i.partner.status === "closed") return { ok: false, code: "mail_off" };
  const enc = d.service.staffEmail(i.email);
  if (!enc) return { ok: false, code: "bad_email" };
  const people = await d.desk.people(i.partner.id);
  const mails = await Promise.all(people.map((p) => d.service.emailHmacOf(p.accountId)));
  if (mails.includes(enc.emailHmac)) return { ok: false, code: "already" };
  const id = randomUUID();
  const token = inviteToken(pepper, id);
  const row = { id, ...enc, role: i.role, tokenHmac: hashToken(token, pepper), expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000).toISOString() };
  if (!(await d.desk.addInvite(i.partner.id, row, i.by))) return { ok: false, code: "many" };
  try {
    const letter = { kind: "print_invite", center: i.partner.name, url: centerMailUrl(`/print/join/${token}`, i.origin), vars: { days: String(INVITE_DAYS) } } as const;
    await (d.mail ?? sendCenterMail)(i.email.trim(), letter, i.lang);
    return { ok: true };
  } catch (e) {
    console.error("[print] письмо с приглашением:", e instanceof Error ? e.name : "ошибка");
    await d.desk.revokeInvite(i.partner.id, id, i.by); // ссылку никто не получил — приглашения быть не должно
    return { ok: false, code: "mail_off" };
  }
}

/** Порт для админки (П3): by — id сотрудника команды. */
export function printInvites(): PrintInvites | null {
  const desk = printDesk();
  const auth = authService();
  if (!desk || !auth.ok) return null;
  return {
    async invite({ partnerId, email, role, by }) {
      const partner = await printPeople()?.partner(partnerId);
      if (!partner) return { ok: false, code: "mail_off" };
      const [origin, { locale }] = [requestOrigin(await headers()) ?? "", await getT()];
      const r = await inviteToPartner({ service: auth.service, desk }, { partner, email, role, by: { side: "us", id: by.slice(0, 80) }, origin, lang: locale });
      return r.ok ? r : { ok: false, code: r.code === "many" ? "mail_off" : r.code };
    },
  };
}

/** Приглашение по ссылке. Чужая, принятая, отозванная, просроченная ссылка и закрытый партнёр — одно и то же «нет». */
export async function openInvite(token: string, desk: PrintDesk | null = printDesk()): Promise<{ invite: PartnerInvite; partner: PrintPartner } | null> {
  const pepper = tokenConfig().pepper;
  if (!desk || !pepper || !HASH_RE.test(token)) return null;
  const found = await desk.inviteByHash(hashToken(token, pepper));
  if (!found || found.partner.status === "closed") return null;
  const { acceptedAt, revokedAt, expiresAt } = found.invite;
  return acceptedAt || revokedAt || Date.parse(expiresAt) <= Date.now() ? null : found;
}

/** Принять: только аккаунтом той почты, на которую ушло письмо. */
export async function joinPartner(token: string, me: { accountId: string; service: Pick<AuthService, "emailHmacOf"> }, desk: PrintDesk | null = printDesk()): Promise<{ r: "ok" | "gone" | "other"; partnerId?: string }> {
  const found = await openInvite(token, desk);
  if (!found || !desk) return { r: "gone" };
  if ((await me.service.emailHmacOf(me.accountId)) !== found.invite.emailHmac) return { r: "other" };
  return { r: await desk.acceptInvite(found.partner.id, found.invite.id, me.accountId), partnerId: found.partner.id };
}

/** Тестовый сайт (почта не уходит, коды — на экране): ссылки живых приглашений. В Production всегда пусто. */
export function devInviteLinks(rows: readonly { id: string }[]): Map<string, string> {
  const pepper = tokenConfig().pepper;
  if (!pepper || getMailer().mode !== "dev") return new Map();
  return new Map(rows.map((r) => [r.id, `/print/join/${inviteToken(pepper, r.id)}`]));
}
