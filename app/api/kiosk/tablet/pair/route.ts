import { z } from "zod";
import { checkPinLimit, clearPinFails, clientIp, recordPinFail } from "@/app/admin/ai/_lib/attempts";
import { cleanTabletCode, codeKey, tabletCodeHmac } from "@/lib/centers/kiosk/codes";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { centersOn } from "@/lib/centers/on";
import { setTabletCookie } from "@/lib/centers/session";
import { orgTitle } from "@/lib/centers/title";
import { tabletStore } from "@/lib/db/centers/kiosk";
import { hashToken, newToken } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/tokens";
import { endKioskSession } from "../../_lib/session";
import { kioskError, ok, readJson } from "../../_lib/http";

export const dynamic = "force-dynamic";

const Body = z.object({ code: z.string().max(40) });
const pause = () => new Promise((r) => setTimeout(r, 700));

// POST /api/kiosk/tablet/pair — { code } из кабинета центра → планшет закреплён за центром (docs/v3/CENTERS.md §12.3 «Подключить»).
// Ручка открытая: планшет ещё ничей. Код одноразовый и живёт 10 минут, 5 неверных с одного адреса — пауза. Секрет планшета — только в
// cookie, в базе его хэш. Ответ: { center } — чей теперь планшет.
export async function POST(req: Request) {
  try {
    const store = centersOn() ? tabletStore() : null;
    const [key, pepper] = [codeKey(), tokenConfig().pepper];
    if (!store || !key || !pepper) return ok({ error: "off", message: "Такой страницы нет." }, 404);
    if ((await kioskNow()).kind === "tablet") return ok({ error: "already", message: "Планшет уже подключён." }, 409);

    const ip = clientIp(req.headers);
    const limit = await checkPinLimit("tablet", ip);
    if (!limit.allowed) return ok({ error: "paused", message: "Слишком много попыток. Подождите 10 минут." }, 429);
    const code = cleanTabletCode(Body.parse((await readJson(req)) ?? {}).code);
    const secret = newToken();
    const hit = code ? await store.pair(tabletCodeHmac(key, code), hashToken(secret, pepper), new Date()) : null;
    if (!hit) {
      await pause();
      const after = await recordPinFail("tablet", ip);
      return ok({ error: after.allowed ? "wrong" : "paused", left: after.left, message: "Код не подошёл." }, after.allowed ? 401 : 429);
    }
    await clearPinFails("tablet", ip);
    await endKioskSession(); // общий PIN на этом планшете больше не нужен
    await setTabletCookie(secret);
    return ok({ center: (await orgTitle(hit.orgId)).name });
  } catch (e) {
    return kioskError(e);
  }
}
