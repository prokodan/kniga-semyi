import "server-only";
// А1е: сессия кабинета центра (роль «центр») — cookie ks_center на CENTER_SESSION_HOURS. Админская cookie (ks_admin) её
// не заменяет: оператор сервиса видит только обезличенное и в кабинет центра входит, как все, по PIN центра.
import { cookies } from "next/headers";
import { CENTER_SESSION_HOURS } from "@/lib/privacy/config";
import { secureCookie } from "@/app/admin/ai/_lib/session";
import { legacyOrg } from "@/lib/authz/server";
import { AKNC } from "@/lib/centers/ids";
import { centersOn } from "@/lib/centers/on";
import { chooseCenter } from "@/lib/centers/session";
import { CENTER_COOKIE, centerPin, makeCenterToken } from "./pin";

export function isCenterConfigured(): boolean {
  return Boolean(centerPin());
}

/** Вошёл ли кто-то в кабинет — через lib/authz (S1в): org_view. Ц2: с centers_v1 — сотрудник, админский режим или общий PIN АКНЦ. */
export async function isCenter(): Promise<boolean> {
  return "orgId" in (await legacyOrg("center", "org_view"));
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
  if (centersOn()) await chooseCenter(AKNC); // Ц2: у кого есть свои центры — открыть тот, куда вошли сейчас
}

export async function endCenterSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(CENTER_COOKIE);
}
