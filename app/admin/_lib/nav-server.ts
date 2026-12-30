import "server-only";
// 3А: какие разделы показать этому сотруднику — права (lib/authz) и флаги. Логика видимости прежняя (Ф2, А5-1): инструменты команды на проде
// скрыты, пока не включены ADMIN_LAB=on или вход сотрудников (staff_v1).
import { allowed } from "@/lib/authz/server";
import { centersOn } from "@/lib/centers/on";
import { communityOn } from "@/lib/community/server";
import { getVercelEnv } from "@/lib/env";
import { flag } from "@/lib/flags";
import { rodBuilt } from "@/lib/rod/shown";
import { printPartnersOn } from "@/lib/print/on";
import { supportEmailOn } from "@/lib/staff/email-change-server";
import { staffOn } from "@/lib/staff/server";
import { isAdmin, isAdminConfigured } from "../ai/_lib/session";
import { adminNav, labOnSite, labVisible, type NavRights, type NavSection } from "./nav";

export async function navRights(): Promise<NavRights> {
  const staff = staffOn();
  const canLab = await allowed("staff", { action: "lab" });
  const printing = printPartnersOn();
  const [manage, people, access, platform, print, printPartners, printMoney] = await Promise.all([
    allowed("staff", { action: "service_manage" }),
    staff && allowed("staff", { action: "staff_manage" }),
    staff && allowed("staff", { action: "open_grant" }),
    staff && allowed("staff", { action: "platform_manage" }),
    printing && allowed("staff", { action: "print_orders" }),
    printing && allowed("staff", { action: "print_partners" }),
    printing && allowed("staff", { action: "print_money" }),
  ]);
  const lab = !flag("accounts_v1") ? canLab : staff ? labVisible(canLab, process.env.ADMIN_LAB) : labOnSite(getVercelEnv(), process.env.ADMIN_LAB) && canLab;
  return {
    manage,
    lab,
    ai: canLab,
    staff: people,
    access,
    platform,
    centers: centersOn(),
    rod: rodBuilt(),
    messages: communityOn(),
    review: flag("review_v2"),
    quality: flag("quality_loop"),
    emailChange: supportEmailOn(),
    print,
    printPartners,
    printMoney,
    tools: getVercelEnv() !== "production",
  };
}

/** Меню для вошедшего; не вошёл — null (страница показывает только вход). */
export async function currentNav(): Promise<NavSection[] | null> {
  if (!isAdminConfigured() || !(await isAdmin())) return null;
  return adminNav(await navRights());
}
