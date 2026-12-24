import "server-only";
// А6-2 (решения Данила 11.12 по #1114 п. 1 и п. 4): запросы между регионами из окружения. Регион с хостом (REGION_HOSTS) —
// подписанный POST на его /api/regions/peer (REGIONS_SECRET); регион без хоста обслуживает эта выкладка своей базой региона —
// тот же ответ читается из неё напрямую. Флаг regions_v1 выключен — ничего (как раньше). Сбой региона — регион пропускается
// (строка в лог без значений): «Мои книги» и цена показываются по тому, что ответило.
import { regionsRouting } from "@/lib/db";
import { parseRegionsSecret } from "@/lib/db/region-index";
import type { KeyState } from "@/lib/db/keys/check";
import { runInRegion } from "@/lib/db/region-scope";
import { sqlFor } from "@/lib/db/sql";
import * as hosting from "@/lib/hosting";
import { PeerClient, peerBooks, type PeerBook } from "./peer";
import { regionHost } from "./redirect";
import { activeRegions } from "./registry";

const g = globalThis as { __peerFetchForTests?: ConstructorParameters<typeof PeerClient>[1] | null };

/** Только тесты: подменить fetch запросов между регионами (null — обычный fetch). */
export function setPeerFetchForTests(f: ConstructorParameters<typeof PeerClient>[1] | null): void {
  g.__peerFetchForTests = f;
}

function client(): PeerClient | null {
  const secret = parseRegionsSecret(process.env.REGIONS_SECRET);
  if (!secret) return null;
  return new PeerClient(secret, g.__peerFetchForTests ?? ((url, init) => fetch(url, init)));
}

const warn = (what: string, region: string, e: unknown) =>
  console.warn(`[regions] ${what} (${region}):`, e instanceof Error ? e.message.slice(0, 80) : "ошибка");

const AAD_RE = /^family-dek:([0-9a-f-]{36}):(\d{1,5})$/;

/** #1127: спросить у региона ключ семьи, запечатанный для этой выкладки. Нет хоста региона или REGIONS_SECRET — null. */
export function askRegionKey(region: string): ((aad: string) => Promise<Uint8Array>) | null {
  const origin = regionHost(region);
  const c = client();
  if (!origin || !c) return null;
  return async (aad) => {
    const m = AAD_RE.exec(aad);
    if (!m) throw new Error("peer: не ключ семьи");
    return c.familyKey(origin, { family: m[1]!, version: Number(m[2]), to: hosting.dataRegion() });
  };
}

/** #1748: спросить у региона, открывается ли там ключ семьи и тот ли он. Нет хоста региона или REGIONS_SECRET — null. */
export function askRegionKeyCheck(region: string): ((familyId: string, version: number, proof: string) => Promise<KeyState>) | null {
  const origin = regionHost(region);
  const c = client();
  return origin && c ? (family, version, proof) => c.familyKeyCheck(origin, { family: family.toLowerCase(), version, proof }) : null;
}

/** Книга другого региона для «Мои книги»: регион и хост (null — регион без хоста, книга открывается здесь). */
export interface RemoteBook extends PeerBook {
  region: string;
  origin: string | null;
}

/**
 * #1114 п. 1: книги аккаунта (HMAC почты) в других активных регионах — для «Мои книги» домашнего региона. Только id,
 * название, статус и роль.
 */
export async function otherRegionBooks(loginHmac: string): Promise<RemoteBook[]> {
  if (!regionsRouting()) return [];
  const own = hosting.dataRegion();
  const c = client();
  const out: RemoteBook[] = [];
  await Promise.all(
    activeRegions()
      .filter((r) => r.id !== own)
      .map(async (r) => {
        const origin = regionHost(r.id);
        try {
          if (origin) {
            if (!c) return;
            for (const b of await c.books(origin, loginHmac)) out.push({ ...b, region: r.id, origin });
            return;
          }
          const db = sqlFor("auth", r.id);
          if (db) for (const b of await peerBooks(db, loginHmac)) out.push({ ...b, region: r.id, origin: null });
        } catch (e) {
          warn("книги другого региона", r.id, e);
        }
      }),
  );
  return out;
}

/**
 * #1114 п. 4: сколько разных книг оплачено в этих семьях региона region (книги плательщика в другом регионе). Хост — подписанный
 * запрос; без хоста — база региона здесь. countLocal считает по базе текущей области запроса. Сбой — 0 (скидки просто нет).
 */
export async function remotePaidBooks(region: string, families: readonly string[], countLocal: (ids: readonly string[]) => Promise<number>): Promise<number> {
  if (!families.length || !regionsRouting()) return 0;
  const origin = regionHost(region);
  try {
    if (origin) {
      const c = client();
      return c ? await c.paidBooks(origin, families) : 0;
    }
    return await runInRegion(region, () => countLocal(families));
  } catch (e) {
    warn("книги плательщика в другом регионе", region, e);
    return 0;
  }
}
