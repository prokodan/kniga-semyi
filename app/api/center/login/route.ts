import { z } from "zod";
import { clientIp, tryPin } from "@/app/admin/ai/_lib/attempts";
import { centerError, ok, readJson } from "../_lib/http";
import { centerPin, centerPinMatches } from "../_lib/pin";
import { startCenterSession } from "../_lib/session";

export const dynamic = "force-dynamic";

const Body = z.object({ pin: z.string().max(64) });

// POST /api/center/login — { pin }. А1е: PIN сверяется на сервере с CENTER_PIN (не с ADMIN_PIN); верный → cookie центра
// (ks_center, роль «центр», CENTER_SESSION_HOURS) — в /admin она не пускает. ADMIN_PIN здесь не подходит.
// Неверный — 401 без подсказок, с паузой против перебора; 5 неверных за 10 минут с одного IP → 429 (#56, свой счётчик).
export async function POST(req: Request) {
  try {
    const { pin } = Body.parse((await readJson(req)) ?? {});
    if (!centerPin()) return ok({ error: "disabled", message: "Кабинет выключен: нужно задать CENTER_PIN." }, 503);
    const r = await tryPin("center", pin, clientIp(req.headers), (p) => centerPinMatches(centerPin(), p));
    if (!r.ok) return ok({ error: r.status === 429 ? "too_many" : "forbidden", message: r.message, left: r.left }, r.status);
    await startCenterSession();
    return ok({ ok: true });
  } catch (e) {
    return centerError(e);
  }
}
