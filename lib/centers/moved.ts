import "server-only";
// #1819 (docs/v3/CENTERS.md §3.9): центр переехал в другой регион, а люди и планшеты пришли на прежний адрес. Здесь — куда их отправить.
//   • центр уже там   — тот же путь на хосте его региона; планшету — ещё и билет (lib/regions/tablet-ticket.ts);
//   • центр ещё едет  — экран «Книга переезжает», он сам вернётся по этому же адресу.
// Права это не даёт: новый хост проверяет вход заново. Флаг regions_v1 выключен — null, всё как раньше.
import { cookies } from "next/headers";
import { currentAccount } from "@/lib/auth/server";
import { regionsRouting } from "@/lib/db";
import { awayByHash, awayCenter, awayOfMember, type AwayCenter, type AwayDoor } from "@/lib/db/centers/away";
import { parseRegionsSecret } from "@/lib/db/region-index";
import { hashToken } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/tokens";
import * as hosting from "@/lib/hosting";
import { regionRedirectUrl } from "@/lib/regions/hosts";
import { hosts } from "@/lib/regions/redirect";
import { sealTabletTicket } from "@/lib/regions/tablet-ticket";
import { TABLET_COOKIE } from "./cookies";
import { centersOn } from "./on";

/** Сбой чтения — обычный ответ страницы, а не ошибка: переезд — редкость, а страницы открывают все. */
const quiet = <T>(p: Promise<T | null>): Promise<T | null> =>
  p.catch((e: unknown) => (console.warn(`[centers] переезд центра: ${e instanceof Error ? e.name : "ошибка"}`), null));

const urlFor = (c: AwayCenter | null, path: string): string | null =>
  c && (c.region === hosting.dataRegion() ? `/moving#${path}` : regionRedirectUrl({ region: c.region, current: hosting.dataRegion(), hosts: hosts(), path }));

/** Уезжает ли центр отсюда или уже уехал: тогда здесь он не работает (письма, задания, входы). Спрашивает lib/centers/shown.ts. */
export async function centerAway(orgId: string): Promise<boolean> {
  return regionsRouting() && (await awayCenter(orgId)) !== null;
}

/** Ссылка центра (подарок, община, «забрать книгу», приглашение) — адрес, где она работает, или null. */
export async function movedLinkUrl(door: Exclude<AwayDoor, "org_tablets">, token: string, path: string): Promise<string | null> {
  const pepper = tokenConfig().pepper;
  if (!regionsRouting() || !centersOn() || !pepper || !token) return null;
  return urlFor(await quiet(awayByHash(door, hashToken(token, pepper))), path);
}

/** Сотрудник открыл кабинет, а его центр уехал. */
export async function movedCabinetUrl(): Promise<string | null> {
  if (!regionsRouting() || !centersOn()) return null;
  const me = await currentAccount();
  return me && urlFor(await quiet(awayOfMember(me.accountId)), "/center");
}

/** Планшет уехавшего центра — адрес с билетом. Секрета регионов нет — null: планшет подключат кодом из кабинета. */
export async function movedTabletUrl(now = Date.now()): Promise<string | null> {
  const pepper = tokenConfig().pepper;
  const secret = (await cookies()).get(TABLET_COOKIE)?.value;
  if (!regionsRouting() || !centersOn() || !pepper || !secret) return null;
  const hash = hashToken(secret, pepper);
  const t = await quiet(awayByHash("org_tablets", hash));
  if (!t || t.region === hosting.dataRegion()) return urlFor(t, "/kiosk");
  const sign = parseRegionsSecret(process.env.REGIONS_SECRET);
  return sign && urlFor(t, `/kiosk/moved?t=${sealTabletTicket(sign, { tabletId: t.id, hash }, now)}`);
}
