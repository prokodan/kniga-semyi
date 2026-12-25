// #1848: ссылка общины и адрес другого региона. Секрет ссылки лежит в cookie своего хоста, поэтому на хост другого региона едет не он, а
// билет: вид ссылки, центр и срок, подписанные общим секретом регионов (REGIONS_SECRET). Открыть по билету саму ссылку нельзя, скидка та же,
// что у общей ссылки, срок — как у cookie. Подарка в билетах нет: он списывает книгу центра и начинается только в его регионе (§3.8).
// Чистый модуль: без окружения и server-only.
import { createHmac, timingSafeEqual } from "node:crypto";

export const LINK_TICKET_PARAM = "lt";
export const LINK_TICKET_TTL_MS = 2 * 3600_000;

/** Что нужно другому региону: id строки ссылки, код центра и его название для подписи «скидка от …». */
export interface LinkTicket {
  linkId: string;
  orgId: string;
  orgName: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ORG_RE = /^[a-z][a-z0-9_]{1,29}$/;
const SHAPE = /^([A-Za-z0-9_-]{20,900})\.([0-9a-f]{64})$/;

/** «link1» — своё назначение секрета: подписи индекса и запросов между регионами сюда не подходят. */
const mac = (secret: string, body: string): Buffer => createHmac("sha256", secret).update(`link1\n${body}`).digest();

export function sealLinkTicket(secret: string, t: LinkTicket, now: number): string {
  const body = Buffer.from(JSON.stringify([t.linkId, t.orgId, [...t.orgName].slice(0, 120).join(""), now + LINK_TICKET_TTL_MS])).toString("base64url");
  return `${body}.${mac(secret, body).toString("hex")}`;
}

/** Чужая подпись, мусор, срок вышел — null: страница скажет «ссылка не работает», как для любой другой причины. */
export function openLinkTicket(secret: string, raw: string | null | undefined, now: number): LinkTicket | null {
  const m = SHAPE.exec(raw ?? "");
  if (!m || !timingSafeEqual(mac(secret, m[1]!), Buffer.from(m[2]!, "hex"))) return null;
  try {
    const [linkId, orgId, orgName, exp] = JSON.parse(Buffer.from(m[1]!, "base64url").toString("utf8")) as unknown[];
    if (typeof linkId !== "string" || !UUID_RE.test(linkId) || typeof orgId !== "string" || !ORG_RE.test(orgId)) return null;
    if (typeof orgName !== "string" || typeof exp !== "number" || exp <= now || exp > now + LINK_TICKET_TTL_MS) return null;
    return { linkId, orgId, orgName };
  } catch {
    return null;
  }
}
