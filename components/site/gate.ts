import "server-only";
// S2е: флаги сайта. landing_v3 — весь новый сайт; accounts_v1 (чат S1б) — показывать ли «Войти».
import { notFound } from "next/navigation";
import { flag } from "@/lib/flags";

export const siteOn = (): boolean => flag("landing_v3");
export const loginOn = (): boolean => flag("accounts_v1");

/** Страницы сайта без флага не существуют: 404, как до этого чата. */
export function requireSite(): void {
  if (!siteOn()) notFound();
}
