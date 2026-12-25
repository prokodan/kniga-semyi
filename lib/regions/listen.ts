import "server-only";
// #1716: QR «послушать» напечатан в книгах, а в ссылке — только рассказ (или глава), без семьи. Пока старая копия цела, семью
// находим по ней; после уничтожения (family_moves.destroyed) здесь не осталось ни строки, и регион книги узнать неоткуда.
// Тогда подписанная ссылка идёт по хостам регионов по очереди; r=<где уже искали> не даёт ходить по кругу. Свои сайты при этом
// друг другу запросов не шлют, а номера рассказов уехавшей книги здесь не храним.
// Подпись ставим заново: прежние QR подписаны ключом базы Supabase (lib/book/qr.ts), которого в kz1 нет.
import { regionsRouting } from "@/lib/db";
import { globalOrigin, regionForFamily } from "@/lib/db/region-index";
import * as hosting from "@/lib/hosting";
import { regionRedirectUrl, type RegionHosts } from "./hosts";
import { hosts } from "./redirect";
import { DEFAULT_DATA_REGION, isRegionId } from "./registry";

export const LISTEN_TRIED_PARAM = "r";

/** Хосты для QR: REGION_HOSTS, а для eu на сайте региона — ещё и GLOBAL_ORIGIN (книга вернулась из Казахстана). */
function listenHosts(own: string): RegionHosts {
  const out = new Map(hosts());
  const home = own === DEFAULT_DATA_REGION ? null : globalOrigin();
  if (home && !out.has(DEFAULT_DATA_REGION)) out.set(DEFAULT_DATA_REGION, home);
  return out;
}

/**
 * Куда увести страницу /listen или null — отвечаем здесь.
 * familyId — семья известна (в адресе или по найденному рассказу): только в её регион. familyId: null — рассказа здесь нет:
 * следующий хост, где ещё не искали. Звать только после проверки подписи; path — с подписью, без r.
 */
export async function listenRegionUrl(i: { path: string; familyId: string | null; tried?: string | string[] | null }): Promise<string | null> {
  if (!regionsRouting()) return null;
  const own = hosting.dataRegion();
  const all = listenHosts(own);
  if (all.size === 0) return null;
  const seen = new Set([own, ...String(i.tried ?? "").split(",").filter(isRegionId)]);
  const next = i.familyId ? await regionForFamily(i.familyId) : ([...all.keys()].find((id) => !seen.has(id)) ?? null);
  if (!next || seen.has(next)) return null;
  const path = `${i.path}${i.path.includes("?") ? "&" : "?"}${LISTEN_TRIED_PARAM}=${[...seen].join(",")}`;
  return regionRedirectUrl({ region: next, current: own, hosts: all, path });
}
