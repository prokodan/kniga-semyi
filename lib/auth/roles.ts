// S1б (ADR 0003 §2, AUTH.md §7, решения Данила Р7–Р8): роли в семье и привязка владельца — чистые функции под тесты.
//
// Ссылка семьи с токеном остаётся гостевым входом с правами редактора (Р7): запись, правки, оплата — да; настройки,
// удаление, экспорт, смена владельца — нет. Опасные действия — только аккаунт-владелец и код не старше 10 минут.

// S1в: таблица прав теперь одна — lib/authz (can.ts, docs/AUTHZ.md). Здесь — прежние имена S1б для lib/auth и экранов.
import { DANGEROUS as AUTHZ_DANGEROUS, familyVerdict, type FamilyAccess } from "@/lib/authz/can";
import type { FamilyRole as AuthzFamilyRole, Verdict as AuthzVerdict } from "@/lib/authz/types";

export type FamilyRole = AuthzFamilyRole;
export { FAMILY_ROLES } from "@/lib/authz/types";

/** Кто пришёл к семье: по ссылке с токеном или аккаунтом с ролью. fresh — последний код не старше 10 минут. */
export type FamilyActor = FamilyAccess;

export type Need = "read" | "record" | "edit" | "pay" | "settings" | "manage_members" | "transfer_owner" | "export" | "delete";

/** Опасные действия (Р6): нужен аккаунт-владелец и свежий код. */
export const DANGEROUS: ReadonlySet<Need> = new Set<Need>(
  (["manage_members", "transfer_owner", "export", "delete"] as const).filter((n) => AUTHZ_DANGEROUS.has(n)),
);

/** ok — можно; need_owner — нужен вход владельца; need_reauth — владелец, но нужен код ещё раз; forbidden — роли не хватает. */
export type Verdict = Exclude<AuthzVerdict, "need_grant" | "org_not_active">;

/** Права в семье — делегат lib/authz (familyVerdict): одна таблица правды. */
export function can(actor: FamilyActor, need: Need): Verdict {
  return familyVerdict(actor, need) as Verdict;
}

// ── привязка владельца (Р8): почта плательщика → почта из контакта → первый вошедший ──

/** Сколько дней после привязки ссылка показывает «У книги появился владелец… Это не вы?». */
export const OWNER_NOTICE_DAYS = 14;
/** Сколько дней почта из families.contact держит право стать владельцем первой (AUTH.md §6). */
export const CONTACT_RESERVE_DAYS = 30;
/**
 * С какого дня считаем 30 дней для книг, созданных раньше: день включения accounts_v1 семьям. Обновить в PR
 * «включить accounts_v1» на дату выкатки (до этого — дата этого чата).
 */
export const CLAIM_RULES_SINCE = "2026-12-10T00:00:00Z";

export interface ClaimInput {
  /** Кто хочет стать владельцем (HMAC его почты) и его аккаунт. */
  emailHmac: string;
  accountId: string;
  /** Текущий владелец книги, если есть. */
  ownerAccountId: string | null;
  /** HMAC почты плательщика (S1а: orders; до него — нет). */
  payerHmac: string | null;
  /** HMAC почты из families.contact, если там почта. */
  contactHmac: string | null;
  familyCreatedAt: number;
  now: number;
}

export type ClaimVerdict =
  | { ok: true; already: boolean }
  | { ok: false; reason: "has_owner" | "reserved_payer" | "reserved_contact" };

export function claimDecision(i: ClaimInput): ClaimVerdict {
  if (i.ownerAccountId) return i.ownerAccountId === i.accountId ? { ok: true, already: true } : { ok: false, reason: "has_owner" };
  if (i.payerHmac) return i.payerHmac === i.emailHmac ? { ok: true, already: false } : { ok: false, reason: "reserved_payer" };
  if (i.contactHmac && i.contactHmac !== i.emailHmac) {
    const from = Math.max(i.familyCreatedAt, Date.parse(CLAIM_RULES_SINCE));
    if (i.now < from + CONTACT_RESERVE_DAYS * 24 * 3600_000) return { ok: false, reason: "reserved_contact" };
  }
  return { ok: true, already: false };
}

/** Показывать ли «У книги появился владелец» посетителю по ссылке. */
export function ownerNoticeVisible(ownerClaimedAt: number | null, now: number): boolean {
  return ownerClaimedAt !== null && now - ownerClaimedAt < OWNER_NOTICE_DAYS * 24 * 3600_000;
}

/** Т10 (решение Данила 11.12): кем можно пригласить по почте — соавтор или читатель (владельцем — только привязка книги). */
export type InviteRole = Extract<FamilyRole, "editor" | "viewer">;
export const INVITE_ROLES: readonly InviteRole[] = ["editor", "viewer"];

export function isInviteRole(v: unknown): v is InviteRole {
  return typeof v === "string" && (INVITE_ROLES as readonly string[]).includes(v);
}

/** Т9 (решение Данила 11.12): editor в интерфейсе — «соавтор»; ссылка семьи — «рассказчик» (NARRATOR_LABEL). */
export const ROLE_LABEL: Record<FamilyRole, string> = { owner: "владелец", editor: "соавтор", viewer: "читатель" };
export const NARRATOR_LABEL = "рассказчик";
