// Приглашение команды для финала (решение Данила 01.12): `/start?invite=<секрет>` — форма v2 (блоки культуры и языков)
// показывается и в проде, а созданной семье в `families.labs` сразу пишутся флаги v2 (`TEAM_INVITE_LABS`).
//
// Секрет — env `TEAM_INVITE_SECRET` (Vercel Production и Preview), сверяется только на сервере. В браузер секрет не
// уходит: страница /start кладёт в форму «билет» — HMAC от секрета и времени выдачи; POST /api/families проверяет билет
// тем же секретом. Неверный или пустой invite (или секрет не задан) — обычная форма, без ошибки.
// Чистые функции (секрет и время — аргументами): их зовут страница, ручка и тесты.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { FlagName } from "./registry";

/** Флаги v2, которые получает семья, созданная по приглашению команды. Неизвестное имя — ошибка типов. */
export const TEAM_INVITE_LABS = [
  "culture_packs",
  "lang_kk",
  "spoken_kk",
  "spoken_mixed",
  "storyteller_gender",
  "family_tree",
  "family_review",
  "interview_ux",
  "book_assembler",
  "little_story",
  "tales_v2",
  "lang_change",
  "followup_addition",
  "question_voice",
  "consent_v2",
  "judge_pairwise",
  "gap_questions",
  "family_recipe",
] as const satisfies readonly FlagName[];

/** Флаги, которые приглашение команды включает на /start независимо от окружения (подмножество `TEAM_INVITE_LABS`). Чат 2C-1: культурные пакеты, пол и согласие галочкой — всегда, флагов нет. */
export type InviteFormFlag = Extract<(typeof TEAM_INVITE_LABS)[number], "lang_kk" | "spoken_kk" | "lang_change">;

/** Билет живёт сутки: форму открыли по ссылке и заполнили в тот же день. */
export const INVITE_TICKET_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_INVITE = 200;

function sameBytes(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

const sha = (s: string) => createHash("sha256").update(s).digest();

/** `?invite=` совпадает с секретом? Пустой секрет или пустое / слишком длинное значение — нет. */
export function isTeamInvite(invite: string | null | undefined, secret: string | null | undefined): boolean {
  const given = invite?.trim();
  const want = secret?.trim();
  if (!given || !want || given.length > MAX_INVITE) return false;
  return sameBytes(sha(given), sha(want));
}

const sign = (secret: string, issuedAt: number) => createHmac("sha256", secret.trim()).update(`team-invite:v1:${issuedAt}`).digest("base64url");

/** Билет для формы: `<время выдачи>.<подпись>`. Секрет в нём не восстановить. */
export function inviteTicket(secret: string, now = Date.now()): string {
  return `${now}.${sign(secret, now)}`;
}

/** Билет из формы выдан этим секретом и не старше суток? */
export function isInviteTicket(ticket: string | null | undefined, secret: string | null | undefined, now = Date.now()): boolean {
  if (!ticket || !secret?.trim() || ticket.length > 120) return false;
  const m = /^(\d{10,16})\.([A-Za-z0-9_-]{20,})$/.exec(ticket.trim());
  if (!m) return false;
  const issuedAt = Number(m[1]);
  if (!Number.isSafeInteger(issuedAt) || issuedAt > now + 60_000 || now - issuedAt > INVITE_TICKET_TTL_MS) return false;
  return sameBytes(Buffer.from(m[2]!), Buffer.from(sign(secret, issuedAt)));
}

/** labs новой семьи: по приглашению — флаги v2 (по алфавиту, как `cleanLabs`), иначе — пусто (колонку не пишем). */
export function inviteLabs(invited: boolean): string[] {
  return invited ? [...TEAM_INVITE_LABS].sort() : [];
}
