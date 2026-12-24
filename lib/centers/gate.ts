import "server-only";
// Ц2 (docs/v3/CENTERS.md §5.5, §18): вход на страницу кабинета. Каждая страница app/center/** начинается с centerPage(право):
//   флаг выключен или роли не хватает — такой страницы нет (404); не вошли, центр сейчас не работает — /center: там вход и объяснение.
// Опасные права (org_people, org_erase, org_leave) просят свежий код. СМОТРЕТЬ раздел можно и без него (fresh = false → страница показывает
// форму кода), а действие — нет: его проверяет requireOrg в самой ручке.
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { OrgAction } from "@/lib/authz/types";
import { orgVisit, type OrgEntry } from "@/lib/authz/server";

export interface CenterEntry extends OrgEntry {
  /** false — перед действием этого раздела нужен новый код с почты */
  fresh: boolean;
}

export async function centerPage(action: OrgAction): Promise<CenterEntry> {
  const { entry, verdict } = await orgVisit("center", action);
  if (entry && (verdict === "ok" || verdict === "need_reauth")) return { ...entry, fresh: verdict === "ok" };
  if (verdict === "no_actor" || verdict === "org_not_active") redirect("/center");
  notFound();
}

/** Кто в кабинете — для каркаса и меню; один раз на запрос. null — не вошли или флаг выключен. */
export const cabinetEntry = cache(async (): Promise<OrgEntry | null> => (await orgVisit("center", "org_view")).entry);
