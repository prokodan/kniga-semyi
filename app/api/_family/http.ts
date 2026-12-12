// Общие куски API-ручек семьи (I1): токен из ссылки, разбор тела, ошибки → HTTP.
import { z } from "zod";
import { AccessError, type FamilyView } from "@/lib/db/access";
import type { FamilyAction } from "@/lib/authz";
import { AuthzError, authzStatus, requireFamilyActor } from "@/lib/authz/server";
import { jsonResponse } from "@/lib/http/json";
import { FamilyMovingError } from "@/lib/regions/move/lock";
import { reportServerError } from "@/lib/observability/server";

const STATUS: Record<AccessError["code"], number> = {
  bad_request: 400,
  forbidden: 403,
  not_found: 404,
  consent_required: 409,
};

export function ok(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const data: unknown = await req.json();
    return data && typeof data === "object" ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Токен семьи: заголовок x-family-token или поле token в теле. */
export function familyToken(req: Request, body: { token?: unknown } | null): string | undefined {
  const header = req.headers.get("x-family-token");
  if (header) return header;
  return typeof body?.token === "string" ? body.token : undefined;
}

/**
 * Семья по токену ссылки и право на действие — обёртка над lib/authz (S1в). Нет / неверная ссылка — AccessError("forbidden")
 * с прежними текстами; ссылка = права редактора (Р7), поэтому read / record / edit / pay проходят как раньше.
 * Опасные действия (удаление, экспорт, смена владельца, перевыпуск ссылки) — не сюда, а requireFamilyDanger (lib/authz/server).
 */
export async function requireFamily(token: string | undefined, action: FamilyAction = "read"): Promise<FamilyView> {
  return (await requireFamilyActor(token, action)).view;
}

export function errorResponse(e: unknown) {
  if (e instanceof FamilyMovingError) return ok({ error: "moving", message: e.message }, 423); // А6-1: книга переезжает
  if (e instanceof AccessError) return ok({ error: e.code, message: e.message }, STATUS[e.code]);
  if (e instanceof AuthzError) return ok({ error: e.verdict, message: e.message }, authzStatus(e));
  if (e instanceof z.ZodError) return ok({ error: "bad_request", message: "Проверьте, пожалуйста, поля формы", issues: e.issues }, 400);
  console.error("[family]", e instanceof Error ? e.message : e);
  reportServerError(e, "family");
  return ok({ error: "internal", message: "Что-то пошло не так. Попробуйте ещё раз через минуту." }, 500);
}
