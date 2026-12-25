// #1819: планшет приехал со своим центром с адреса другого региона. В адресе — билет на две минуты с подписью регионов
// (lib/regions/tablet-ticket.ts): какой это планшет. Здесь у него новый секрет и cookie этого хоста, код из кабинета вводить не нужно.
// Билет не подошёл, планшет отключён, центр не открыт — обычный главный экран киоска: там «Подключить планшет».
import { NextResponse } from "next/server";
import { centersOn } from "@/lib/centers/on";
import { setTabletCookie } from "@/lib/centers/session";
import { centerOpen } from "@/lib/centers/shown";
import { regionsRouting } from "@/lib/db";
import { adoptTablet } from "@/lib/db/centers/away";
import { parseRegionsSecret } from "@/lib/db/region-index";
import { hashToken } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/tokens";
import { openTabletTicket, tabletSecret } from "@/lib/regions/tablet-ticket";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const home = new NextResponse(null, { status: 303, headers: { location: "/kiosk", "cache-control": "no-store", "referrer-policy": "no-referrer" } });
  const [sign, pepper] = [parseRegionsSecret(process.env.REGIONS_SECRET), tokenConfig().pepper];
  if (!regionsRouting() || !centersOn() || !sign || !pepper) return home;
  const t = openTabletTicket(sign, new URL(req.url).searchParams.get("t"), Date.now());
  if (!t) return home;
  const secret = tabletSecret(sign, t);
  const now = await adoptTablet(t.tabletId, t.hash, hashToken(secret, pepper));
  if (now && (await centerOpen(now.orgId))) await setTabletCookie(secret);
  return home;
}
