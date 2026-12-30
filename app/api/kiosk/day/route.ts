import { z } from "zod";
import { requireTablet } from "@/lib/authz/server";
import { requestOrigin } from "@/lib/auth/server";
import { eventActor } from "@/lib/centers/events";
import { codeKey, isVolunteerCode, volunteerCodeHmac } from "@/lib/centers/kiosk/codes";
import { warnBadCodes } from "@/lib/centers/kiosk/bad-codes";
import { nextDayEnd } from "@/lib/centers/kiosk/day";
import { CENTER } from "@/lib/centers/settings";
import { requireTabletStore } from "@/lib/db/centers/kiosk";
import { kioskError, KioskAuthError, ok, readJson } from "../_lib/http";

export const dynamic = "force-dynamic";

const Body = z.object({ code: z.string().max(20) });
const GONE = "Планшет отключён от центра";

// POST /api/kiosk/day — { code } волонтёра: открывает день на этом планшете и возвращает его к записи из «Показа» и «Чтения».
// Счёт ошибок — на строке планшета: 5 подряд — пауза 15 минут, перезапуск браузера её не снимает. Ответ об ошибке одинаковый для чужого,
// старого и придуманного кода.
export async function POST(req: Request) {
  try {
    const { actor, org } = await requireTablet("kiosk_show");
    const key = codeKey();
    if (actor.via !== "tablet" || !actor.tabletId || !key) throw new KioskAuthError(GONE);
    const { code } = Body.parse((await readJson(req)) ?? {});
    const digits = code.replace(/\s/g, "");
    if (!isVolunteerCode(digits)) return ok({ error: "bad_request", message: "Введите 4 цифры." }, 400);
    const now = new Date();
    const r = await requireTabletStore().openDay(org.id, actor.tabletId, volunteerCodeHmac(key, org.id, digits), {
      now,
      closesAt: nextDayEnd(now, org.tz).toISOString(),
      badCodes: CENTER.badCodes,
      pauseMs: CENTER.badCodesPauseMs,
    });
    if (r.r === "ok") return ok({ volunteer: r.volunteerName });
    if (r.r === "gone") throw new KioskAuthError(GONE);
    if (r.r === "paused" && r.fresh) await warnBadCodes(org, now, requestOrigin(req.headers) ?? "");
    if (r.r === "paused") return ok({ error: "paused", minutes: Math.max(1, Math.ceil((Date.parse(r.until) - now.getTime()) / 60_000)), message: "Слишком много ошибок. Подождите." }, 429);
    return ok({ error: "wrong", left: r.left, message: "Код не подошёл." }, 422);
  } catch (e) {
    return kioskError(e);
  }
}

// DELETE /api/kiosk/day — «Завершить день». Планшет остаётся подключённым, в следующий раз спросит код.
export async function DELETE() {
  try {
    const { actor, org } = await requireTablet("kiosk_show");
    if (actor.via !== "tablet" || !actor.tabletId) throw new KioskAuthError(GONE);
    await requireTabletStore().closeDay(org.id, actor.tabletId, "volunteer", eventActor(actor));
    return ok({ ok: true });
  } catch (e) {
    return kioskError(e);
  }
}
