// П0 (docs/v3/PRINT.md §5): подпись cookie «Открыть кабинет партнёра». Чистые функции без next/* — как lib/centers/support-token.ts.
//   ks_print_view = base64url({партнёр, сотрудник, срок}) . HMAC-SHA256(AUTH_PEPPER, "print-view|<тело>")
// Cookie говорит только «сотрудник X смотрит кабинет партнёра Y до такого-то времени»; право print_partners lib/authz проверяет заново.
import { createHmac, timingSafeEqual } from "node:crypto";
import { isPartnerId } from "./partners";

export interface PrintViewPass {
  partnerId: string;
  staffId: string;
  exp: number;
}

export const PRINT_VIEW_MS = 3_600_000;

const sign = (key: string, body: string) => createHmac("sha256", key).update(`print-view|${body}`).digest("base64url");

export function makePrintViewPass(key: string, partnerId: string, staffId: string, now: Date = new Date()): string {
  const body = Buffer.from(JSON.stringify([partnerId, staffId, now.getTime() + PRINT_VIEW_MS])).toString("base64url");
  return `${body}.${sign(key, body)}`;
}

export function readPrintViewPass(key: string | null | undefined, raw: string | null | undefined, now: Date = new Date()): PrintViewPass | null {
  if (!key || !raw) return null;
  const [body, sig, extra] = raw.split(".");
  if (!body || !sig || extra !== undefined) return null;
  const want = Buffer.from(sign(key, body));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const [partnerId, staffId, exp] = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as unknown[];
    if (!isPartnerId(partnerId) || typeof staffId !== "string" || !staffId || typeof exp !== "number" || exp <= now.getTime()) return null;
    return { partnerId, staffId, exp };
  } catch {
    return null;
  }
}
