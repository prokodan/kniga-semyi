import "server-only";
// А1е: сессия кабинета центра (роль «центр») — cookie ks_center на CENTER_SESSION_HOURS. Админская cookie (ks_admin) её
// не заменяет: оператор сервиса видит только обезличенное и в кабинет центра входит, как все, по PIN центра.
import { cookies } from "next/headers";
import { CENTER_SESSION_HOURS } from "@/lib/privacy/config";
import { secureCookie } from "@/app/admin/ai/_lib/session";
import { allowed, CENTER_VIEW } from "@/lib/authz/server";
import { CENTER_COOKIE, centerPin, makeCenterToken } from "./pin";

export function isCenterConfigured(): boolean {
  return Boolean(centerPin());
}

/** Вошёл ли сотрудник центра (своя cookie, подпись CENTER_PIN) — через lib/authz (S1в): центр, org_view. */
export async function isCenter(): Promise<boolean> {
  return allowed("center", CENTER_VIEW);
}

export async function startCenterSession(): Promise<void> {
  const pin = centerPin();
  if (!pin) return;
  const jar = await cookies();
  jar.set(CENTER_COOKIE, makeCenterToken(pin), {
    httpOnly: true,
    secure: await secureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: CENTER_SESSION_HOURS * 3600,
  });
}

export async function endCenterSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(CENTER_COOKIE);
}
