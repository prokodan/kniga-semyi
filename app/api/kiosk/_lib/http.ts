import "server-only";
// Общие куски ручек киоска: проверка входа по PIN, ошибки → HTTP.
import { z } from "zod";
import { errorResponse as familyError, ok } from "../../_family/http";
import { CENTER_ORG, type OrgAction } from "@/lib/authz";
import { CenterBookError } from "@/lib/db/centers/types";
import { isKiosk } from "./session";
import { KioskError } from "./store";

export { ok, readJson } from "../../_family/http";

export class KioskAuthError extends Error {}

/** Ручка только для планшета, вошедшего по PIN; ответ — центр планшета (первый аргумент хранилища киоска). */
export async function requireKioskApi(action: OrgAction = "kiosk"): Promise<string> {
  if (!(await isKiosk(action))) throw new KioskAuthError("Нужно войти по PIN волонтёра");
  return CENTER_ORG;
}

export function kioskError(e: unknown) {
  if (e instanceof KioskAuthError) return ok({ error: "forbidden", message: e.message }, 401);
  if (e instanceof KioskError) return ok({ error: e.code, message: e.message }, e.code === "not_found" ? 404 : 400);
  // Ц1 (centers_v1): центр не принимает новые книги или книги на балансе кончились; свои экраны — Ц4 и Ц5
  if (e instanceof CenterBookError) return ok({ error: e.code, message: "Сейчас начать книгу нельзя. Позовите сотрудника центра." }, 409);
  if (e instanceof z.ZodError) return ok({ error: "bad_request", message: "Проверьте, пожалуйста, поля карточки", issues: e.issues }, 400);
  return familyError(e);
}
