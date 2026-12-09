// А1е: «Показать данные семьи» — короткий грант на одну семью в подписанной cookie админки (ks_reveal). Без next/* и базы:
// подпись, проверка, добавление. Подпись = HMAC-SHA256(ключ = ADMIN_PIN, "reveal|<familyId>|<срок>") — смена ADMIN_PIN
// закрывает все гранты; подделать или продлить грант без ключа нельзя. Запись в access_log и тревога — в ./flow.ts.
import { createHmac, timingSafeEqual } from "node:crypto";
import { REVEAL_MAX_FAMILIES, REVEAL_MINUTES } from "./config";

export const REVEAL_COOKIE = "ks_reveal";

export type RevealGrant = { familyId: string; exp: number };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isFamilyId(v: unknown): v is string {
  return typeof v === "string" && UUID_RE.test(v);
}

function sign(key: string, g: RevealGrant): string {
  return createHmac("sha256", key).update(`reveal|${g.familyId.toLowerCase()}|${g.exp}`).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Действующие гранты из cookie: подпись верна, срок не вышел. Остальное молча отбрасываем. */
export function readGrants(key: string | undefined, raw: string | undefined, now: Date = new Date()): RevealGrant[] {
  if (!key || !raw) return [];
  const out: RevealGrant[] = [];
  for (const part of raw.split("~").slice(0, REVEAL_MAX_FAMILIES * 2)) {
    const [familyId, expRaw, sig] = part.split(".");
    const exp = Number(expRaw);
    if (!isFamilyId(familyId) || !Number.isFinite(exp) || !sig || exp <= now.getTime()) continue;
    const g = { familyId: familyId.toLowerCase(), exp };
    if (safeEqual(sig, sign(key, g)) && !out.some((x) => x.familyId === g.familyId)) out.push(g);
  }
  return out;
}

/** Множество раскрытых сейчас семей. */
export function revealedSet(key: string | undefined, raw: string | undefined, now: Date = new Date()): Set<string> {
  return new Set(readGrants(key, raw, now).map((g) => g.familyId));
}

/** Новое значение cookie: грант семье на REVEAL_MINUTES (повтор продлевает), не больше REVEAL_MAX_FAMILIES семей. */
export function addGrant(key: string, raw: string | undefined, familyId: string, now: Date = new Date()): { value: string; grant: RevealGrant } {
  if (!isFamilyId(familyId)) throw new Error("bad family id");
  const grant = { familyId: familyId.toLowerCase(), exp: now.getTime() + REVEAL_MINUTES * 60_000 };
  const kept = readGrants(key, raw, now).filter((g) => g.familyId !== grant.familyId);
  const list = [grant, ...kept].slice(0, REVEAL_MAX_FAMILIES);
  return { value: list.map((g) => `${g.familyId}.${g.exp}.${sign(key, g)}`).join("~"), grant };
}

/** Срок cookie — по самому позднему гранту (секунды для maxAge). */
export function cookieMaxAge(value: string, key: string, now: Date = new Date()): number {
  const last = Math.max(0, ...readGrants(key, value, now).map((g) => g.exp));
  return Math.max(1, Math.ceil((last - now.getTime()) / 1000));
}
