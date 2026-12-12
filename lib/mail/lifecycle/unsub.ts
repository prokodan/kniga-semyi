// S4 (#1167): подписанная ссылка «Отписаться от напоминаний» — одно касание из письма, без входа. Чистый модуль (без окружения).
// Токен = id аккаунта + HMAC-SHA256 с перцем входа (AUTH_PEPPER), отдельный домен подписи: токен подходит только к отписке и
// только к этому аккаунту. Адреса в ссылке нет, срока нет (письмо могут открыть и через месяц), подделать без перца нельзя.
import { createHmac, timingSafeEqual } from "node:crypto";

const LABEL = "mail-unsub:v1:";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const sign = (pepper: string, accountId: string): string => createHmac("sha256", pepper).update(`${LABEL}${accountId}`).digest("base64url").slice(0, 32);

export function unsubToken(pepper: string, accountId: string): string {
  return `${accountId}.${sign(pepper, accountId)}`;
}

/** id аккаунта из токена; null — токен испорчен, чужой или подделан. */
export function verifyUnsubToken(pepper: string, token: string | null | undefined): string | null {
  if (typeof token !== "string" || token.length > 80) return null;
  const dot = token.indexOf(".");
  if (dot !== 36) return null;
  const id = token.slice(0, dot);
  if (!UUID.test(id)) return null;
  const given = Buffer.from(token.slice(dot + 1));
  const want = Buffer.from(sign(pepper, id));
  return given.length === want.length && timingSafeEqual(given, want) ? id : null;
}
