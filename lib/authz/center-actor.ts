import "server-only";
// Ц2 (docs/v3/CENTERS.md §5.1, флаг centers_v1): кто пришёл в кабинет центра и к планшету. Зовёт только server.ts → actorFor и только с
// включённым флагом: без него таблицы org_* не читаются, вход — по CENTER_PIN и KIOSK_PIN, как раньше.
//
// Каждая строка читается на каждом запросе, прав в памяти нет: сняли сотрудника, отключили планшет, выключили общий PIN — следующий запрос
// уже без доступа. Сбой чтения — «никто не вошёл», а не вчерашние права.
import { CENTER_COOKIE, centerPin } from "@/app/api/center/_lib/pin";
import { KIOSK_COOKIE, KIOSK_VOLUNTEER_COOKIE } from "@/app/api/kiosk/_lib/pin";
import { authEnv } from "@/lib/auth/config";
import { currentAccount } from "@/lib/auth/server";
import { akncMoved } from "@/lib/centers/old-cabinet";
import { ORG_COOKIE, SUPPORT_COOKIE, TABLET_COOKIE } from "@/lib/centers/cookies";
import { AKNC } from "@/lib/centers/ids";
import { centerForMe, centerOpen } from "@/lib/centers/shown";
import { readSupportPass } from "@/lib/centers/support-token";
import { centerStore } from "@/lib/db/centers";
import { deskStore } from "@/lib/db/centers/desk";
import { hashToken } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/tokens";
import { env } from "@/lib/env";
import { centerActorFrom, kioskActorFrom, memberCenterActor, supportActor, tabletActor } from "./actor";
import type { Actor } from "./types";

type Jar = { get(name: string): { value: string } | undefined };

async function closedOnError<T>(what: string, read: () => Promise<T | null>): Promise<T | null> {
  try {
    return await read();
  } catch (e) {
    console.error(`[authz] ${what}:`, e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return null;
  }
}

/** Ключ подписи админского режима; вход по почте не настроен — режима нет. */
export function supportKey(): string | null {
  const a = authEnv();
  return a.ok ? a.keys.pepper : null;
}

/**
 * Действует ли общий PIN: он бывает только у АКНЦ и только пока команда его не выключила. Хранилища центров нет (supabase-js без
 * DATABASE_URL) — выключить его было негде, PIN работает, как до Ц1. Ф3: АКНЦ ещё не переведён на новый кабинет — PIN действует, как с
 * выключенным флагом, что бы ни стояло в строке центра.
 */
export async function pinLoginOpen(): Promise<boolean> {
  const open = await closedOnError("общий PIN", async () => {
    if (!(await akncMoved())) return true;
    const store = centerStore();
    const org = store && (await store.org(AKNC));
    return store ? org?.pin_login === true && org.status !== "closed" : true; // #1819: закрыт или переехал в другой регион — PIN здесь не действует
  });
  return open === true;
}

/** Центры, где вошедший человек — сотрудник сейчас. Ф3: только те, что ему показаны (закрытый показ). */
export async function myCenters() {
  const s = await currentAccount();
  const list = s
    ? await closedOnError("центры сотрудника", async () => {
        const mine = (await deskStore()?.centersOf(s.accountId)) ?? [];
        const shown = await Promise.all(mine.map((m) => centerForMe(m.org.id)));
        return mine.filter((_, i) => shown[i]);
      })
    : null;
  return { session: s, list: list ?? [] };
}

/**
 * Кабинет: админский режим → центр, выбранный из своих (ks_org) → общий PIN АКНЦ, если выбран АКНЦ → первый свой центр → общий PIN.
 * Чужой центр в ks_org просто не находится среди своих.
 */
export async function centerRealmActor(jar: Jar, staff: () => Promise<Actor | null>): Promise<Actor | null> {
  const pass = readSupportPass(supportKey(), jar.get(SUPPORT_COOKIE)?.value);
  const support = pass && (await closedOnError("админский режим", () => centerOpen(pass.orgId))) ? supportActor(pass, await staff()) : null;
  if (support) return support;

  const { session, list } = await myCenters();
  const chosen = jar.get(ORG_COOKIE)?.value;
  const picked = list.find((m) => m.org.id === chosen);
  const pin = centerActorFrom({ centerPin: centerPin(), session: jar.get(CENTER_COOKIE)?.value });
  if (!picked && pin && (chosen === AKNC || !list.length) && (await pinLoginOpen())) return pin;
  const mine = picked ?? list[0];
  return mine && session ? memberCenterActor(mine, session) : null;
}

/** Планшет: своя cookie, если его центр работает (Ф3: закрытый показ) → общий PIN киоска, пока он действует. */
export async function kioskRealmActor(jar: Jar): Promise<Actor | null> {
  const secret = jar.get(TABLET_COOKIE)?.value;
  const pepper = tokenConfig().pepper;
  if (secret && pepper) {
    const found = await closedOnError("планшет", async () => (await deskStore()?.tabletByHash(hashToken(secret, pepper))) ?? null);
    const tablet = found && (await closedOnError("центр планшета", () => centerOpen(found.org.id))) ? tabletActor(found) : null;
    if (tablet) return tablet;
  }
  const pin = kioskActorFrom({ kioskPin: env.kioskPin(), session: jar.get(KIOSK_COOKIE)?.value, volunteerId: jar.get(KIOSK_VOLUNTEER_COOKIE)?.value });
  return pin && (await pinLoginOpen()) ? pin : null;
}
