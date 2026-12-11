import "server-only";
// А5-2 (флаг staff_v1; #1120): страницы админки, где видны данные открытой семьи, берут приватность отсюда, а не из
// adminPrivacy(): показ страницы при открытом доступе пишет `read` в журнал семьи (по странице, не по запросу). Журнал — до
// показа: не записалось — данные семей на странице скрыты (revealed пуст), страница показывает причину.
import { headers } from "next/headers";
import { appendAccessLog, recentRead } from "@/lib/db/access-log";
import { logPageReads, type ReadPage } from "@/lib/privacy/reads";
import { staffOn } from "@/lib/staff/server";
import { clientIp } from "../ai/_lib/attempts";
import { adminActorId, adminPrivacy, ipHash, type AdminPrivacy } from "./privacy";

export type ReadPrivacy = AdminPrivacy & {
  /** Журнал не записал чтение — данные семей скрыты, на странице нужна пометка. */
  logFailed: boolean;
};

export const LOG_FAILED_NOTE = "Не удалось записать чтение в журнал доступа — данные семей на этой странице скрыты. Обновите страницу через минуту.";

/**
 * adminPrivacy() + запись чтения. only — какие из открытых семей эта страница реально читает (по умолчанию все открытые;
 * «Голос» читает словарь только выбранной семьи). Флаг staff_v1 выключен — как было: «Показать данные семьи» пишет свою
 * строку `reveal` на 15 минут, чтения отдельно не пишутся.
 */
export async function adminPrivacyFor(page: ReadPage, o: { only?: readonly string[] } = {}): Promise<ReadPrivacy> {
  const privacy = await adminPrivacy();
  if (!staffOn() || privacy.revealed.size === 0) return { ...privacy, logFailed: false };
  const only = o.only ? new Set(o.only.map((id) => id.toLowerCase())) : null;
  const ids = [...privacy.revealed].filter((id) => !only || only.has(id));
  if (ids.length === 0) return { ...privacy, logFailed: false };
  const actorId = await adminActorId();
  const r = await logPageReads(
    { append: appendAccessLog, recent: recentRead, actorKind: actorId.startsWith("admin:") ? "operator" : "superadmin", actorId, ipHash: ipHash(clientIp(await headers())) },
    page,
    ids,
  );
  return r.ok ? { ...privacy, logFailed: false } : { revealed: new Set(), salt: privacy.salt, logFailed: true };
}
