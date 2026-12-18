// В2b (#1485, флаг book_editions): общее ручек «Голосов семьи» — флаг, ответы ошибок сервиса голосов на языке интерфейса.
import "server-only";
import { AccessError, type FamilyView } from "@/lib/db/access";
import { apiT } from "@/app/api/_lib/t";
import { VoicesError, voicesOn } from "@/lib/voices/server";
import { errorResponse, ok } from "../../_family/http";

/** Голоса выключены семье (флаг book_editions) — 404, как будто ручки нет. */
export async function voicesGate(family: FamilyView["family"]): Promise<void> {
  if (!(await voicesOn(family))) throw new AccessError("not_found", (await apiT())("fv.err.off"));
}

const STATUS: Record<VoicesError["code"], number> = { off: 404, limit: 409, bad_audio: 400, not_found: 404, unavailable: 503 };

/** Ошибка ручки голосов: VoicesError — свой код и тёплый текст; остальное — как у ручек семьи. */
export async function voicesError(e: unknown) {
  if (e instanceof VoicesError) return ok({ error: e.code, message: (await apiT())(`fv.err.${e.code}`) }, STATUS[e.code]);
  return errorResponse(e);
}
