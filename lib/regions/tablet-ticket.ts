// #1819: планшет центра и адрес другого региона. Секрет планшета лежит в cookie своего хоста и на другой не попадёт, поэтому прежний адрес
// отправляет планшет на новый с билетом: какой планшет и каким был хэш его секрета, на две минуты, с подписью общим секретом регионов
// (REGIONS_SECRET). Новый секрет выводится из того же, поэтому повтор билета (страница открылась дважды) даёт тот же планшет, а не ошибку.
// Чистый модуль: без окружения и server-only.
import { createHmac, timingSafeEqual } from "node:crypto";

export const TABLET_TICKET_TTL_MS = 2 * 60_000;
export interface TabletTicket {
  tabletId: string;
  /** Хэш прежнего секрета: он же в строке планшета, которая приехала с центром */
  hash: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const HEX64 = /^[0-9a-f]{64}$/;
const SHAPE = /^([A-Za-z0-9_-]{20,300})\.([0-9a-f]{64})$/;
const mac = (secret: string, purpose: string, body: string): Buffer => createHmac("sha256", secret).update(`${purpose}\n${body}`).digest();

export function sealTabletTicket(secret: string, t: TabletTicket, now: number): string {
  const body = Buffer.from(JSON.stringify([t.tabletId, t.hash, now + TABLET_TICKET_TTL_MS])).toString("base64url");
  return `${body}.${mac(secret, "tablet1", body).toString("hex")}`;
}

export function openTabletTicket(secret: string, raw: string | null | undefined, now: number): TabletTicket | null {
  const m = SHAPE.exec(raw ?? "");
  if (!m || !timingSafeEqual(mac(secret, "tablet1", m[1]!), Buffer.from(m[2]!, "hex"))) return null;
  try {
    const [tabletId, hash, exp] = JSON.parse(Buffer.from(m[1]!, "base64url").toString("utf8")) as unknown[];
    if (typeof tabletId !== "string" || !UUID_RE.test(tabletId) || typeof hash !== "string" || !HEX64.test(hash)) return null;
    if (typeof exp !== "number" || exp <= now || exp > now + TABLET_TICKET_TTL_MS) return null;
    return { tabletId, hash };
  } catch {
    return null;
  }
}

/** Секрет планшета на новом хосте. */
export const tabletSecret = (secret: string, t: TabletTicket): string => mac(secret, "tablet-secret1", `${t.tabletId}\n${t.hash}`).toString("hex");
