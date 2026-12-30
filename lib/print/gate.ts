import "server-only";
// П0 (docs/v3/PRINT.md §5): вход на страницы печати. Каждая страница app/print/** начинается с partnerPage(право), app/admin/print/** — с
// printStaffPage(право). Флаг выключен или роли не хватает — такой страницы нет (404); не вошли — вход.
import { notFound, redirect } from "next/navigation";
import { AuthzError, printVisit, requirePrintStaff, type PartnerEntry, type PrintStaffAction } from "@/lib/authz/server";
import type { Actor, PartnerAction } from "@/lib/authz/types";

export interface PartnerPageEntry extends PartnerEntry {
  /** false — перед действием этого раздела нужен новый код с почты */
  fresh: boolean;
}

export async function partnerPage(action: PartnerAction): Promise<PartnerPageEntry> {
  const { entry, verdict } = await printVisit(action);
  if (entry && (verdict === "ok" || verdict === "need_reauth")) return { ...entry, fresh: verdict === "ok" };
  if (verdict === "no_actor") redirect("/print");
  notFound();
}

/** Страница команды. Смотреть цены можно и без свежего кода (print_money), менять — print_prices в самой ручке. */
export async function printStaffPage(action: Exclude<PrintStaffAction, "print_prices">): Promise<Extract<Actor, { staffId: string }>> {
  try {
    return await requirePrintStaff(action);
  } catch (e) {
    if (e instanceof AuthzError && e.verdict === "no_actor") redirect("/admin");
    if (e instanceof AuthzError) notFound();
    throw e;
  }
}
