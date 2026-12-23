import "server-only";
// Кабинет АКНЦ (I9): проверка роли «центр», загрузка сводки для страниц и ручек, ошибки → HTTP.
// А1е (09.12): вход — свой CENTER_PIN и своя cookie ks_center (./session.ts). Раньше кабинет входил по ADMIN_PIN и
// получал cookie админки — сотрудник центра видел всю админку. Теперь роли разведены: cookie центра не открывает /admin,
// cookie админки не открывает кабинет центра.
import { redirect } from "next/navigation";
import { z } from "zod";
import { reportServerError } from "@/lib/observability/server";
import { kioskDayStart } from "@/app/api/kiosk/_lib/pin";
import { CENTER_ORG, type OrgAction } from "@/lib/authz";
import { allowed } from "@/lib/authz/server";
import { ok } from "../../_family/http";
import { CenterError, getCenterSource } from "./source";
import { isCenter, isCenterConfigured } from "./session";
import { applyFilter, buildCounters, buildFamilies, buildVolunteers, type CenterFilter } from "./stats";

export { ok, readJson } from "../../_family/http";
export { isCenter as isCenterAdmin, isCenterConfigured };

export class CenterAuthError extends Error {}

/** S1в: права кабинета — lib/authz (центр: org_view, org_archive, org_manage). */
const centerCan = (action: OrgAction) => allowed("center", { action, org: CENTER_ORG });

/** Для страниц кабинета: центр кабинета; без входа (или без права) — на экран PIN. Ц1: вход по общему PIN — это АКНЦ. */
export async function requireCenter(action: OrgAction = "org_view"): Promise<string> {
  if (!(await centerCan(action))) redirect("/center");
  return CENTER_ORG;
}

/** Для ручек кабинета: ответ — центр кабинета. */
export async function requireCenterApi(action: OrgAction = "org_view"): Promise<string> {
  if (!(await centerCan(action))) throw new CenterAuthError("Нужно войти по PIN центра на /center");
  return CENTER_ORG;
}

export function centerError(e: unknown) {
  if (e instanceof CenterAuthError) return ok({ error: "forbidden", message: e.message }, 401);
  if (e instanceof CenterError) return ok({ error: e.code, message: e.message }, e.code === "not_found" ? 404 : 400);
  if (e instanceof z.ZodError) return ok({ error: "bad_request", message: "Проверьте, пожалуйста, поля", issues: e.issues }, 400);
  console.error("[center]", e instanceof Error ? e.message : e);
  reportServerError(e, "center");
  return ok({ error: "internal", message: "Не удалось прочитать данные. Попробуйте ещё раз." }, 500);
}

/** Вся сводка кабинета центра orgId: «сегодня» — с полуночи по Алматы. */
export async function loadCenter(orgId: string, filter: CenterFilter = {}, now: Date = new Date()) {
  const source = getCenterSource();
  const rows = applyFilter(orgId, await source.rows(orgId), filter);
  const since = kioskDayStart(now);
  return {
    source: source.kind,
    now: now.toISOString(),
    counters: buildCounters(rows, since),
    families: buildFamilies(rows),
    volunteers: buildVolunteers(rows, since),
  };
}

export type CenterData = Awaited<ReturnType<typeof loadCenter>>;
