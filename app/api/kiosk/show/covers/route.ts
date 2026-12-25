import { pickCovers } from "../../_lib/show2-core";
import { loadShow2 } from "../../_lib/show2";
import { kioskError, ok, requireKioskApi } from "../../_lib/http";

export const dynamic = "force-dynamic";

// GET /api/kiosk/show/covers — обложки для заставки (#1840, org_brand.idle = covers): те же книги, что в «Показе», — разрешённые на общий экран.
// Текстов глав в ответе нет. Живы ли согласия, заставка спрашивает у /api/kiosk/show/alive, как открытый показ.
export async function GET() {
  try {
    const res = ok({ books: pickCovers(await loadShow2(await requireKioskApi("kiosk_show"))) });
    res.headers.set("cache-control", "no-store");
    return res;
  } catch (e) {
    return kioskError(e);
  }
}
