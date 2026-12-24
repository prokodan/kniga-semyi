import { ok } from "../_lib/http";
import { centersOn } from "@/lib/centers/on";
import { dropSupportCookie, forgetCenter } from "@/lib/centers/session";
import { endCenterSession } from "../_lib/session";

export const dynamic = "force-dynamic";

// POST /api/center/logout — выход из кабинета центра (А1е: только cookie центра; вход в /admin не трогаем — он свой).
export async function POST() {
  await endCenterSession();
  if (centersOn()) {
    // Ц2: вход по почте остаётся (это аккаунт человека, выйти из него — в меню аккаунта), кабинет закрываем
    await forgetCenter();
    await dropSupportCookie();
  }
  return ok({ ok: true });
}
