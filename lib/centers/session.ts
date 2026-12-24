import "server-only";
// Ц2 (docs/v3/CENTERS.md §5.1, §6): запись cookie кабинета и планшета. Читает их lib/authz/center-actor.ts, имена — ./cookies.ts.
import { cookies } from "next/headers";
import { secureCookie } from "@/app/admin/ai/_lib/session";
import { ORG_COOKIE, SUPPORT_COOKIE, TABLET_COOKIE } from "./cookies";
import { isOrgId } from "./ids";
import { CENTER } from "./settings";

const YEAR_S = 365 * 24 * 3600;
const opts = async (maxAge: number) => ({ httpOnly: true, secure: await secureCookie(), sameSite: "lax" as const, path: "/", maxAge });

export async function chooseCenter(orgId: string): Promise<void> {
  if (!isOrgId(orgId)) return;
  (await cookies()).set(ORG_COOKIE, orgId, await opts(YEAR_S));
}

export async function forgetCenter(): Promise<void> {
  (await cookies()).delete(ORG_COOKIE);
}

/** Ц4: планшет подключён — cookie на год; отключают его строкой в базе, а не сроком cookie. */
export async function setTabletCookie(secret: string): Promise<void> {
  (await cookies()).set(TABLET_COOKIE, secret, await opts(YEAR_S));
}

export async function dropTabletCookie(): Promise<void> {
  (await cookies()).delete(TABLET_COOKIE);
}

export async function setSupportCookie(pass: string): Promise<void> {
  (await cookies()).set(SUPPORT_COOKIE, pass, await opts(CENTER.supportMs / 1000));
}

export async function dropSupportCookie(): Promise<void> {
  (await cookies()).delete(SUPPORT_COOKIE);
}
