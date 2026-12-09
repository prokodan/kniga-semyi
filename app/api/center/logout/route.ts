import { ok } from "../_lib/http";
import { endCenterSession } from "../_lib/session";

export const dynamic = "force-dynamic";

// POST /api/center/logout — выход из кабинета центра (А1е: только cookie центра; вход в /admin не трогаем — он свой).
export async function POST() {
  await endCenterSession();
  return ok({ ok: true });
}
