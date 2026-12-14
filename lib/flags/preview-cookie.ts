// Д6c: подписанная cookie предпросмотра флагов — чистые функции без next/* (под тесты).
// Значение: `v1.<base64url(JSON)>.<HMAC-SHA256>`; в JSON — список флагов, id сотрудника, срок. Подпись — на ключе,
// выведенном из существующего серверного секрета (отдельная метка, чтобы подпись не подошла нигде больше).
import { createHmac, timingSafeEqual } from "node:crypto";
import { PREVIEW_FLAGS } from "./core";
import type { FlagName } from "./registry";

export const PREVIEW_COOKIE = "ks_preview";
export const PREVIEW_DAYS = 7;
const TTL_MS = PREVIEW_DAYS * 24 * 60 * 60 * 1000;

export interface Preview {
  flags: FlagName[];
  staffId: string;
  expires: number;
}

/**
 * Секрет подписи: AUTH_PEPPER (вход по коду), иначе service-ключ базы. ADMIN_PIN не берём: он короткий, по одной cookie
 * его можно подобрать. Нет ни одного — предпросмотр выключен.
 */
export function previewSecret(src: Record<string, string | undefined> = process.env): string | null {
  return src.AUTH_PEPPER?.trim() || src.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
}

function sign(secret: string, body: string): Buffer {
  const key = createHmac("sha256", secret).update("preview-flags:v1").digest();
  return createHmac("sha256", key).update(body).digest();
}

export function signPreview(secret: string, staffId: string, now: Date = new Date()): string {
  const payload = { f: PREVIEW_FLAGS, s: staffId, e: now.getTime() + TTL_MS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `v1.${body}.${sign(secret, body).toString("base64url")}`;
}

/** Действующий предпросмотр или null: нет секрета / cookie, подпись не та, срок вышел, разрешённых флагов нет. */
export function readPreview(secret: string | null, value: string | undefined, now: Date = new Date()): Preview | null {
  if (!secret || !value) return null;
  const [version, body, sig, extra] = value.split(".");
  if (version !== "v1" || !body || !sig || extra !== undefined) return null;
  const want = sign(secret, body);
  const got = Buffer.from(sig, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { f?: unknown; s?: unknown; e?: unknown };
    if (typeof p.s !== "string" || !p.s || typeof p.e !== "number" || !Array.isArray(p.f)) return null;
    if (p.e <= now.getTime() || p.e > now.getTime() + TTL_MS) return null;
    const flags = PREVIEW_FLAGS.filter((n) => (p.f as unknown[]).includes(n));
    return flags.length ? { flags, staffId: p.s, expires: p.e } : null;
  } catch {
    return null;
  }
}
