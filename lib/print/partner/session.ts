import "server-only";
import { cookies } from "next/headers";
import { secureCookie } from "@/app/admin/ai/_lib/session";
import { PARTNER_COOKIE } from "../cookies";
import { isPartnerId } from "../partners";

/** Запомнить, какая типография открыта, — на год. Чужой id ничего не откроет: вход берёт только из своих. */
export async function choosePartner(partnerId: string): Promise<void> {
  if (!isPartnerId(partnerId)) return;
  (await cookies()).set(PARTNER_COOKIE, partnerId, { httpOnly: true, secure: await secureCookie(), sameSite: "lax", path: "/", maxAge: 365 * 24 * 3600 });
}
