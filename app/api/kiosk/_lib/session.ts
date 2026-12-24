import "server-only";
// Сессия планшета киоска: cookie по PIN до конца дня + текущий волонтёр.
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";
import type { OrgAction } from "@/lib/authz";
import { legacyOrg } from "@/lib/authz/server";
import { kioskNow, lockedToShow } from "@/lib/centers/kiosk/tablet";
import { centersOn } from "@/lib/centers/on";
import { KIOSK_COOKIE, KIOSK_VOLUNTEER_COOKIE, kioskDayEnd, kioskShowEnd, makeKioskShowToken, makeKioskToken } from "./pin";

export function isKioskConfigured(): boolean {
  return Boolean(env.kioskPin());
}

/**
 * Пускают ли планшет к action — и куда его отправить, если нет. Права решает lib/authz (KIOSK_PIN → волонтёр АКНЦ; Ц2: с centers_v1 — и
 * планшет любого центра). Здесь (Ц4) — то, чего в правах нет:
 *   • 03:00 прошло (РД-13): начатую книгу `book` дописать можно, новую — только по коду;
 *   • общий PIN после «Показа» открывает только «Показ» и «Чтение» (§6);
 *   • to — «введите код» или вход киоска.
 */
export async function kioskEntry(action: OrgAction = "kiosk", book?: string): Promise<{ orgId: string } | { to: "/kiosk" | "/kiosk/code" }> {
  const r = await legacyOrg("kiosk", action);
  if (!centersOn()) return "orgId" in r ? r : { to: "/kiosk" };
  const k = await kioskNow();
  if ("orgId" in r) {
    const late = k.kind === "tablet" && k.overdue && action === "kiosk" && !(book && book === k.bookId);
    return late ? { to: "/kiosk/code" } : r;
  }
  if (k.kind === "pin" && k.showOnly && action === "kiosk_show") return { orgId: k.orgId };
  return { to: lockedToShow(k) ? "/kiosk/code" : "/kiosk" };
}

export async function isKiosk(action: OrgAction = "kiosk"): Promise<boolean> {
  return "orgId" in (await kioskEntry(action));
}

/** Для страниц киоска: центр планшета (общий PIN — АКНЦ); без входа (или без права) — на экран входа киоска, а из «Показа» — к коду. */
export async function requireKiosk(action: OrgAction = "kiosk", book?: string): Promise<string> {
  const r = await kioskEntry(action, book);
  if ("orgId" in r) return r.orgId;
  redirect(r.to);
}

/** Ц4: у планшета центра вместо прежнего архива — «Показ» и «Чтение»: там каждую книгу перепроверяет сервер. Общий PIN — архив как был. */
export async function tabletTo(to: "/kiosk/show" | "/kiosk/read"): Promise<void> {
  if (centersOn() && (await kioskNow()).kind === "tablet") redirect(to);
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

/** Ц4 (§6): «Показ» или «Чтение» по общему PIN — cookie сменяется на «только показ», к записи возвращает PIN. */
export async function startKioskShow(): Promise<void> {
  const pin = env.kioskPin();
  if (!pin) return;
  (await cookies()).set(KIOSK_COOKIE, makeKioskShowToken(pin), { ...(await cookieOpts()), expires: kioskShowEnd() });
}

export async function endKioskSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(KIOSK_COOKIE);
  jar.delete(KIOSK_VOLUNTEER_COOKIE);
}

/** Кто записывает: на планшете центра — кто ввёл код, при общем PIN — кого выбрали из списка. */
export async function currentVolunteerId(): Promise<string | null> {
  const k = centersOn() ? await kioskNow() : null;
  if (k?.kind === "tablet") return k.day?.volunteerId ?? null;
  const jar = await cookies();
  return jar.get(KIOSK_VOLUNTEER_COOKIE)?.value ?? null;
}

export async function setCurrentVolunteer(id: string): Promise<void> {
  const jar = await cookies();
  jar.set(KIOSK_VOLUNTEER_COOKIE, id, await cookieOpts());
}
