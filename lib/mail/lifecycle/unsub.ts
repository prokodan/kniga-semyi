// S4 (#1167), Т15 (#1179): подписанная ссылка «Отписаться от напоминаний» — одно касание из письма (GET) или одна кнопка почтового
// клиента (POST, RFC 8058), без входа. Чистый модуль (без окружения).
// Токен = id аккаунта + срок + HMAC-SHA256 с перцем входа (AUTH_PEPPER), отдельный домен подписи: токен подходит только к отписке и
// только к этому аккаунту, срок входит в подпись (продлить нельзя). Адреса в ссылке нет, подделать без перца нельзя.
// Срок — UNSUB_TTL_DAYS: письмо могут открыть и через месяц, но не бесконечно; после срока человек отключает напоминания в кабинете.
import { createHmac, timingSafeEqual } from "node:crypto";

const LABEL = "mail-unsub:v2:";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Сколько дней ссылка из письма работает. Напоминания идут не чаще раза в 14 дней и не больше трёх на книгу — 90 дней с запасом. */
export const UNSUB_TTL_DAYS = 90;
const DAY_MS = 86_400_000;

const sign = (pepper: string, accountId: string, exp: string): string =>
  createHmac("sha256", pepper).update(`${LABEL}${accountId}.${exp}`).digest("base64url").slice(0, 32);

/** Токен отписки: «<id аккаунта>.<срок, секунды Unix в base36>.<подпись>». now — только для тестов. */
export function unsubToken(pepper: string, accountId: string, now: Date = new Date(), ttlDays: number = UNSUB_TTL_DAYS): string {
  const exp = Math.floor((now.getTime() + ttlDays * DAY_MS) / 1000).toString(36);
  return `${accountId}.${exp}.${sign(pepper, accountId, exp)}`;
}

export type UnsubCheck = { ok: true; accountId: string } | { ok: false; reason: "bad" | "expired" };

/** Разбор токена: id аккаунта, если подпись верна и срок не вышел; иначе — причина (битый / чужой / подделанный — bad). */
export function checkUnsubToken(pepper: string, token: string | null | undefined, now: Date = new Date()): UnsubCheck {
  const bad = { ok: false, reason: "bad" } as const;
  if (typeof token !== "string" || token.length > 100) return bad;
  const [id, exp, mac, extra] = token.split(".");
  if (extra !== undefined || !id || !exp || !mac || !UUID.test(id) || !/^[0-9a-z]{1,10}$/.test(exp)) return bad;
  const given = Buffer.from(mac);
  const want = Buffer.from(sign(pepper, id, exp));
  if (given.length !== want.length || !timingSafeEqual(given, want)) return bad;
  // подпись верна — срок можно читать; вышел → «устарела», а не «битая» (человеку нужен другой текст)
  return parseInt(exp, 36) * 1000 <= now.getTime() ? { ok: false, reason: "expired" } : { ok: true, accountId: id };
}

/** id аккаунта из токена; null — токен испорчен, чужой, подделан или просрочен. */
export function verifyUnsubToken(pepper: string, token: string | null | undefined, now: Date = new Date()): string | null {
  const r = checkUnsubToken(pepper, token, now);
  return r.ok ? r.accountId : null;
}
