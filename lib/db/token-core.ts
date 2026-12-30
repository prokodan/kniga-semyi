// А1б (ADR 0002 §6): ссылка семьи хранится в базе только хэшем. Чистые функции без базы и без server-only — их же
// зовут скрипт переноса (scripts/family-tokens.ts) и kick-stuck: одна формула на сайт, скрипты и тесты.
//
//   token_hash = HMAC-SHA256(TOKEN_PEPPER, токен) → 64 hex. Токен — 32 случайных байта (64 hex), медленный хэш не нужен;
//   «перец» (секрет вне базы) нужен, чтобы копия базы без Vercel Env не давала подобрать даже короткие старые токены.
//
// Виды ссылок (kind) — по фактическим маршрутам: у семьи ОДИН токен на все её адреса (/f, /record, /book, /checkout,
// /extras, /consent, /chapter?token=, /api/books/…/pdf?token=) — это kind «family». Киоск и кабинет центра показывают
// ссылку семьи киоска повторно (QR на экране сессии, ссылки архива) — kind «kiosk»: её токен выводится из id строки
// family_tokens и перца (derivedLinkToken), поэтому показать её снова можно, не храня открытый текст.
// Т9 (#1081, флаг accounts_v1): личная ссылка участника с аккаунтом — kind «member» (family_tokens.account_id): кабинет
// открывает книгу по ней, права — роль участника (family_members), а не ссылки семьи; убрали участника — строка отозвана.
// Токен выводится из id строки (memberLinkToken), как у киоска.
// Служебные вызовы (kick, repair-chapters) идут не с токеном семьи, а с systemToken: HMAC(CRON_SECRET, id семьи) —
// в базе его нет, проверяется пересчётом (lib/db/tokens.ts → familyMatchesToken).
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const TOKEN_KINDS = ["family", "kiosk", "member"] as const;
export type TokenKind = (typeof TOKEN_KINDS)[number];

/** Минимальная длина TOKEN_PEPPER. Короче — считаем, что перца нет (старый режим), /api/health скажет почему. */
export const PEPPER_MIN_LENGTH = 32;

export const HASH_RE = /^[0-9a-f]{64}$/;

/** Перец из строки окружения: пусто или короче PEPPER_MIN_LENGTH — null. */
export function parsePepper(raw: string | undefined | null): string | null {
  const v = raw?.trim();
  return v && v.length >= PEPPER_MIN_LENGTH ? v : null;
}

/** Состояние перца для /api/health: без значения. */
export function pepperState(raw: string | undefined | null): "set" | "missing" | "too_short" {
  const v = raw?.trim();
  if (!v) return "missing";
  return v.length >= PEPPER_MIN_LENGTH ? "set" : "too_short";
}

export function hashToken(token: string, pepper: string): string {
  return createHmac("sha256", pepper).update(token, "utf8").digest("hex");
}

/** Новый токен семьи: 32 случайных байта, 64 hex (как прежний default в миграции). */
export function newToken(): string {
  return randomBytes(32).toString("hex");
}

/** Токен ссылки киоска / центра: выводится из id строки family_tokens — показать снова можно, хранить не нужно. */
export function derivedLinkToken(pepper: string, rowId: string): string {
  return createHmac("sha256", pepper).update(`kiosk-link:${rowId}`, "utf8").digest("hex");
}

/**
 * #2076: ссылка новой книги, у которой есть ключ повтора (uuid из браузера, один на заполнение формы): тот же ключ — та же ссылка, поэтому
 * повтор «Создать книгу» отдаёт её снова, хотя в базе только хэш. Без перца (старый режим) — только из ключа: он случайный, 122 бита.
 */
export function startLinkToken(pepper: string | null, key: string): string {
  return createHmac("sha256", pepper ?? "").update(`family-start-link:${key}`, "utf8").digest("hex");
}

/** Т9: личная ссылка участника — выводится из id строки family_tokens вида member (показать снова можно, хранить не нужно). */
export function memberLinkToken(pepper: string, rowId: string): string {
  return createHmac("sha256", pepper).update(`member-link:${rowId}`, "utf8").digest("hex");
}

/** Ц1 (docs/v3/CENTERS.md §2): ссылки центров. В базе — только hashToken(токен), сама ссылка выводится из id строки и показывается снова. */
export const CENTER_LINKS = ["center-take", "center-gift", "center-community", "center-invite"] as const;
export type CenterLinkKind = (typeof CENTER_LINKS)[number];

export function centerLinkToken(pepper: string, kind: CenterLinkKind, rowId: string): string {
  return createHmac("sha256", pepper).update(`${kind}:${rowId}`, "utf8").digest("hex");
}

/** Служебный токен для вызовов сервера к /api/stories/:id/process (kick, repair-chapters). В базе не хранится. */
export function systemToken(cronSecret: string, familyId: string): string {
  return createHmac("sha256", cronSecret).update(`system:${familyId.toLowerCase()}`, "utf8").digest("hex");
}

/**
 * Отпечаток перца (8 hex): /api/health отдаёт его, скрипт переноса сверяет со своим до записи хэшей и до обнуления —
 * иначе хэши, посчитанные другим перцем, после обнуления закрыли бы все ссылки. По отпечатку перец не восстановить.
 */
export function pepperFingerprint(pepper: string): string {
  return createHmac("sha256", pepper).update("kniga-semyi:token-pepper:v1", "utf8").digest("hex").slice(0, 8);
}

/** Сравнение строк за постоянное время (разная длина — false). */
export function sameSecret(a: string, b: string): boolean {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Х3 (#1532): токены ссылок родных выводятся из id строки и перца — одна формула на сайт и переезд региона (индексу
 * регионов при переезде нужен HMAC этих токенов, а открытого текста в базе нет).
 *   «Задайте вопрос» (kin_links): kin-link:<id в нижнем регистре>; «Расскажите о…» (voice_links): voice-link:<id>.
 */
export function kinLinkTokenOf(rowId: string, pepper: string): string {
  return createHmac("sha256", pepper).update(`kin-link:${rowId.toLowerCase()}`, "utf8").digest("hex");
}

export function voiceLinkTokenOf(rowId: string, pepper: string): string {
  return createHmac("sha256", pepper).update(`voice-link:${rowId}`, "utf8").digest("hex");
}

/** Р5а (ROD.md §8.1): ссылка-приглашение в Род (rod_invites) — rod-invite:<id>. Семью и книгу такой токен не открывает. */
export function rodInviteTokenOf(rowId: string, pepper: string): string {
  return createHmac("sha256", pepper).update(`rod-invite:${rowId.toLowerCase()}`, "utf8").digest("hex");
}
