// S1б: шифрование поля аккаунта (почта) — AES-256-GCM, node:crypto, формат ADR 0002 §3:
//   «v1.<версия ключа>.<nonce base64url>.<шифртекст+тег base64url>».
// AAD — назначение поля и email_hmac строки: шифртекст одной строки не подставить в другую.
// Ключ — ACCOUNT_KEY (32 байта: 64 hex или base64). С портом Kms (волна А4) меняется только источник ключа; версия
// ключа в строке позволит ротацию без смены формата. Чистый модуль без окружения — под тесты.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export const KEY_VERSION = 1;

/** Ключ из строки окружения: 64 hex или base64 / base64url ровно на 32 байта. Иначе null. */
export function parseAccountKey(raw: string | undefined | null): Buffer | null {
  const v = raw?.trim();
  if (!v) return null;
  if (/^[0-9a-fA-F]{64}$/.test(v)) return Buffer.from(v, "hex");
  try {
    const b = Buffer.from(v.replace(/-/g, "+").replace(/_/g, "/"), "base64");
    return b.length === 32 ? b : null;
  } catch {
    return null;
  }
}

const b64u = (b: Buffer) => b.toString("base64url");

export function encryptField(key: Buffer, plain: string, aad: string): string {
  const nonce = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, nonce);
  c.setAAD(Buffer.from(aad, "utf8"));
  const body = Buffer.concat([c.update(plain, "utf8"), c.final(), c.getAuthTag()]);
  return `v1.${KEY_VERSION}.${b64u(nonce)}.${b64u(body)}`;
}

/** Расшифровать; чужой ключ, чужая строка (AAD) или порча — null (без исключения и без текста в логах). */
export function decryptField(key: Buffer, enc: string, aad: string): string | null {
  const m = /^v1\.(\d+)\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(enc);
  if (!m) return null;
  try {
    const nonce = Buffer.from(m[2]!, "base64url");
    const body = Buffer.from(m[3]!, "base64url");
    if (nonce.length !== 12 || body.length < 17) return null;
    const d = createDecipheriv("aes-256-gcm", key, nonce);
    d.setAAD(Buffer.from(aad, "utf8"));
    d.setAuthTag(body.subarray(body.length - 16));
    return Buffer.concat([d.update(body.subarray(0, body.length - 16)), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

/** AAD почты аккаунта. */
export const emailAad = (emailHmac: string) => `account-email:${emailHmac}`;

/** А-шапка (#1663): AAD имени аккаунта — шифртекст привязан к своей строке, на чужой аккаунт его не перенести. */
export const nameAad = (accountId: string) => `account-name:${accountId}`;
