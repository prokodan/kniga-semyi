import "server-only";
// А1е: сессия кабинета центра (роль «центр») — cookie ks_center на CENTER_SESSION_HOURS. Админская cookie (ks_admin) её
// не заменяет: оператор сервиса видит только обезличенное и в кабинет центра входит, как все, по PIN центра.
import { cookies } from "next/headers";
import { CENTER_SESSION_HOURS } from "@/lib/privacy/config";
import { secureCookie } from "@/app/admin/ai/_lib/session";
import { CENTER_COOKIE, centerPin, makeCenterToken, verifyCenterToken } from "./pin";

export function isCenterConfigured(): boolean {
  return Boolean(centerPin());
}

/** Вошёл ли сотрудник центра (своя cookie, подпись CENTER_PIN). */
export async function isCenter(): Promise<boolean> {
  const jar = await cookies();
  return verifyCenterToken(centerPin(), jar.get(CENTER_COOKIE)?.value);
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
