import { z } from "zod";
import { clearPinFails, clientIp } from "@/app/admin/ai/_lib/attempts";
import { codeKey } from "@/lib/centers/kiosk/codes";
import { checkTabletCode, connectShown } from "@/lib/centers/kiosk/connect";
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
// cookie, в базе его хэш. Ответ: { center } — чей теперь планшет. Ф3 (закрытый показ, §20): кому экран подключения не открыт, на неверный код
// отвечаем, как с выключенным флагом; код непоказанного центра не подходит никому.
export async function POST(req: Request) {
  try {
    const store = centersOn() ? tabletStore() : null;
    const [key, pepper] = [codeKey(), tokenConfig().pepper];
    const off = () => ok({ error: "off", message: "Такой страницы нет." }, 404);
    if (!store || !key || !pepper) return off();
    if ((await kioskNow()).kind === "tablet") return ok({ error: "already", message: "Планшет уже подключён." }, 409);

    const ip = clientIp(req.headers);
    const code = await checkTabletCode(Body.parse((await readJson(req)) ?? {}).code, ip);
    const secret = newToken();
    const hit = code.r === "ok" ? await store.pair(code.hmac, hashToken(secret, pepper), new Date()) : null;
    if (!hit) {
      await pause();
      if (!(await connectShown())) return off();
      if (code.r === "paused") return ok({ error: "paused", left: 0, message: "Слишком много попыток. Подождите 10 минут." }, 429);
      return ok({ error: "wrong", left: code.r === "wrong" ? code.left : undefined, message: "Код не подошёл." }, 401);
    }
    await clearPinFails("tablet", ip);
    await endKioskSession(); // общий PIN на этом планшете больше не нужен
    await setTabletCookie(secret);
    return ok({ center: (await orgTitle(hit.orgId)).name });
  } catch (e) {
    return kioskError(e);
  }
}
