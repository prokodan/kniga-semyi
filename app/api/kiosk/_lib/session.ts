import "server-only";
// Сессия планшета киоска: cookie по PIN до конца дня + текущий волонтёр.
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import type { OrgAction } from "@/lib/authz";
import { legacyOrg } from "@/lib/authz/server";
import { KIOSK_COOKIE, KIOSK_VOLUNTEER_COOKIE, kioskDayEnd, makeKioskToken } from "./pin";

export function isKioskConfigured(): boolean {
  return Boolean(env.kioskPin());
}

/** S1в: права планшета — lib/authz (KIOSK_PIN → волонтёр АКНЦ: kiosk, org_archive). Ц2: с centers_v1 — и планшет любого центра. */
export async function isKiosk(action: OrgAction = "kiosk"): Promise<boolean> {
  return "orgId" in (await legacyOrg("kiosk", action));
}

/** Для страниц киоска: центр планшета (общий PIN — АКНЦ); без входа (или без права) — на экран входа киоска. */
export async function requireKiosk(action: OrgAction = "kiosk"): Promise<string> {
  const r = await legacyOrg("kiosk", action);
  if ("orgId" in r) return r.orgId;
  redirect("/kiosk");
}

/** Secure — только для HTTPS (Vercel всегда https). На http://localhost (next start, e2e, телефон по Wi-Fi) Safari
 *  не сохраняет Secure-cookie, и вход по PIN «не держится». */
async function secureCookie(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") return false;
  const h = await headers();
  const proto = (h.get("x-forwarded-proto") ?? "").split(",")[0]!.trim();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  return proto !== "http" && !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
}

const cookieOpts = async () => ({
  httpOnly: true,
  secure: await secureCookie(),
  sameSite: "lax" as const,
  path: "/",
  expires: kioskDayEnd(),
});

export async function startKioskSession(): Promise<void> {
  const pin = env.kioskPin();
  if (!pin) return;
  const jar = await cookies();
  jar.set(KIOSK_COOKIE, makeKioskToken(pin), await cookieOpts());
}

export async function endKioskSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(KIOSK_COOKIE);
  jar.delete(KIOSK_VOLUNTEER_COOKIE);
}

export async function currentVolunteerId(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(KIOSK_VOLUNTEER_COOKIE)?.value ?? null;
}

export async function setCurrentVolunteer(id: string): Promise<void> {
  const jar = await cookies();
  jar.set(KIOSK_VOLUNTEER_COOKIE, id, await cookieOpts());
}
