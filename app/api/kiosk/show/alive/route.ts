import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { requireTabletStore } from "@/lib/db/centers/kiosk";
import { startKioskShow } from "../../_lib/session";
import { loadShowIds } from "../../_lib/show2";
import { kioskError, ok, requireKioskApi } from "../../_lib/http";

export const dynamic = "force-dynamic";

// GET /api/kiosk/show/alive — какие книги сейчас можно показывать залу (docs/v3/CENTERS.md §4.4). Открытый экран спрашивает раз в 20 секунд и
// перед каждой книгой: согласие отозвано или книга ушла из центра — её нет в ответе, и экран её закрывает. Только id, без имён.
export async function GET() {
  try {
    const orgId = await requireKioskApi("kiosk_show");
    const [ids, k] = await Promise.all([loadShowIds(orgId), kioskNow()]);
    if (k.kind === "tablet") await requireTabletStore().touch(orgId, k.tabletId, new Date());
    if (k.kind === "pin" && k.showOnly) await startKioskShow(); // экран оставили на ночь — не прерываем
    const res = ok({ ids });
    res.headers.set("cache-control", "no-store");
    return res;
  } catch (e) {
    return kioskError(e);
  }
}
