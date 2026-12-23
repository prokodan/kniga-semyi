// Ц2 (docs/v3/CENTERS.md §5.7): подпись cookie админского режима. Чистые функции без next/* — под тесты.
//   ks_org_support = base64url({центр, сотрудник, срок}) . HMAC-SHA256(AUTH_PEPPER, "org-support|<тело>")
// Cookie говорит только «сотрудник X открыл кабинет центра Y до такого-то времени». Право (orgs_manage) и личность сотрудника
// lib/authz проверяет заново на каждом запросе: сняли права или вышел — режим закрылся, хотя cookie ещё жива.
import { createHmac, timingSafeEqual } from "node:crypto";
import { isOrgId } from "./ids";
import { CENTER } from "./settings";

export interface SupportPass {
  orgId: string;
  staffId: string;
  exp: number;
}

const sign = (key: string, body: string) => createHmac("sha256", key).update(`org-support|${body}`).digest("base64url");

export function makeSupportPass(key: string, orgId: string, staffId: string, now: Date = new Date()): string {
  const body = Buffer.from(JSON.stringify([orgId, staffId, now.getTime() + CENTER.supportMs])).toString("base64url");
  return `${body}.${sign(key, body)}`;
}

export function readSupportPass(key: string | null | undefined, raw: string | null | undefined, now: Date = new Date()): SupportPass | null {
  if (!key || !raw) return null;
  const [body, sig, extra] = raw.split(".");
  if (!body || !sig || extra !== undefined) return null;
  const want = Buffer.from(sign(key, body));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const [orgId, staffId, exp] = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as unknown[];
    if (!isOrgId(orgId) || typeof staffId !== "string" || !staffId || typeof exp !== "number" || exp <= now.getTime()) return null;
    return { orgId, staffId, exp };
  } catch {
    return null;
  }
}
