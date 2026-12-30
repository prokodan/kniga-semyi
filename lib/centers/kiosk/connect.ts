import "server-only";
// Ц4 + Ф3 (docs/v3/CENTERS.md §12.3 «Подключить», §20): кому открыт экран «Введите код из кабинета» и чей это код. Планшет ещё ничей и в
// аккаунт на нём не входят, поэтому при закрытом показе пропуск — сам код работающего центра (/kiosk/connect?c=…): кабинет даёт адрес сразу
// с кодом. Код неверный или его центр не показан — ответ тот же, что с выключенным флагом. Подбор — под общим лимитом «tablet».
import { checkPinLimit, recordPinFail } from "@/app/admin/ai/_lib/attempts";
import { tabletStore } from "@/lib/db/centers/kiosk";
import { centersOn } from "../on";
import { centerOpen, centersForMe } from "../shown";
import { cleanTabletCode, codeKey, tabletCodeHmac } from "./codes";
import { kioskByCenters } from "./tablet";

/** Экран подключения без кода в адресе: центры открыты всем или этому человеку, либо киоск здесь уже новый. */
export const connectShown = async (): Promise<boolean> => centersOn() && ((await centersForMe()) || (await kioskByCenters()));

/** Код подходит и его центр работает. Неверный засчитывается в лимит с этого адреса. */
export async function checkTabletCode(raw: string, ip: string): Promise<{ r: "ok"; hmac: string } | { r: "wrong" | "paused"; left: number }> {
  const store = centersOn() ? tabletStore() : null;
  const key = codeKey();
  if (!store || !key) return { r: "wrong", left: 0 };
  const limit = await checkPinLimit("tablet", ip);
  if (!limit.allowed) return { r: "paused", left: 0 };
  const code = cleanTabletCode(raw);
  const hmac = code && tabletCodeHmac(key, code);
  const orgId = hmac ? await store.codeCenter(hmac, new Date()) : null;
  if (hmac && orgId && (await centerOpen(orgId))) return { r: "ok", hmac };
  const after = await recordPinFail("tablet", ip);
  return { r: after.allowed ? "wrong" : "paused", left: after.left };
}
