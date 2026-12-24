import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { requireTabletStore } from "@/lib/db/centers/kiosk";
import { kioskError, KioskAuthError, ok, requireKioskApi } from "../_lib/http";

export const dynamic = "force-dynamic";

// GET /api/kiosk/tablet — «планшет на связи» (раз в минуту, components/kiosk/KioskPulse.tsx). 401 — планшет отключён: экран уходит на
// вход. Ответ: { day } — открыт ли день. После 03:00 отметку не пишем: забытый на ночь экран не должен держать день открытым.
export async function GET() {
  try {
    const orgId = await requireKioskApi("kiosk_show");
    const k = await kioskNow();
    if (k.kind !== "tablet") throw new KioskAuthError("Планшет отключён от центра");
    if (!k.overdue) await requireTabletStore().touch(orgId, k.tabletId, new Date());
    return ok({ day: k.day !== null });
  } catch (e) {
    return kioskError(e);
  }
}
