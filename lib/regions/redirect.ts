import "server-only";
// А2г-2 (#981, ADR 0001 §3.2): глобальный хост по ссылке семьи или по входу — перенаправление на хост региона данных
// (REGION_HOSTS), если регион не регион этой выкладки (DATA_REGION, по умолчанию eu). Тело запроса с ПД не проксируется:
// страница отвечает 307 до чтения данных семьи, вход — адресом страницы входа региона (почту человек вводит там заново).
// Флаг regions_v1 выключен, REGION_HOSTS не задан, семьи / аккаунта нет в индексе — null: всё как раньше.
import { permanentRedirect, redirect } from "next/navigation";
import { regionsRouting } from "@/lib/db";
import { newFamilyRegion } from "@/lib/db/access";
import { regionForLogin, regionForToken, regionIndexOn } from "@/lib/db/region-index";
import * as hosting from "@/lib/hosting";
import { regionHostsInfo, regionRedirectUrl, type RegionHosts } from "./hosts";
import { familyMovedToByToken, familyMovingByToken, WRITE_PAGE_RE } from "./move/lock";
import { DEFAULT_DATA_REGION, REGIONS } from "./registry";

/** #1069: REGION_HOSTS, запасной — `<ПРЕФИКС>APP_ORIGIN` региона (предупреждение — в /api/health). */
export const hosts = (): RegionHosts => regionHostsInfo(process.env, REGIONS).hosts;

/** Хост региона (origin) или null: региона нет в REGION_HOSTS / запасном APP_ORIGIN. */
export function regionHost(region: string | null | undefined): string | null {
  return region ? (hosts().get(region) ?? null) : null;
}

/** Адрес на хосте региона семьи этой ссылки или null. */
export async function familyRegionUrl(token: string | null | undefined, path: string): Promise<string | null> {
  if (!token || hosts().size === 0) return null;
  return regionRedirectUrl({ region: await regionForToken(token), current: hosting.dataRegion(), hosts: hosts(), path });
}

/**
 * Страница по ссылке семьи: семья в другом регионе с хостом — 307 туда (redirect() бросает, дальше страница не идёт).
 * А6-1: страница пишет (запись, оплата, допы, согласие), а книга переезжает (запись закрыта) — экран «Книга переезжает»,
 * путь назад — во фрагменте (на сервер не уходит). Флаг regions_v1 выключен — как раньше.
 */
export async function toFamilyRegion(token: string | null | undefined, path: string): Promise<void> {
  const url = await familyRegionUrl(token, path);
  if (url) redirect(url);
  // А6-2 (#1117, ADR 0001 §3.2): старая копия переехавшей семьи (кэш индекса ещё ведёт сюда) — 308 на хост нового региона
  const moved = await movedFamilyUrl(token, path);
  if (moved) permanentRedirect(moved);
  if (token && WRITE_PAGE_RE.test(path) && (await familyMovingByToken(token))) redirect(`/moving#${path}`);
}

/** #1117: семья по ссылке переехала из этого региона в регион с хостом — адрес там; иначе null (страница здесь, только чтение). */
export async function movedFamilyUrl(token: string | null | undefined, path: string): Promise<string | null> {
  if (!token || hosts().size === 0) return null;
  const to = await familyMovedToByToken(token);
  return regionRedirectUrl({ region: to, current: hosting.dataRegion(), hosts: hosts(), path });
}

/** Вход по почте: аккаунт в другом регионе с хостом — адрес страницы входа там (почта в адрес не попадает). */
export async function loginRegionUrl(email: string | null | undefined, path = "/login"): Promise<string | null> {
  if (!email || hosts().size === 0) return null;
  return regionRedirectUrl({ region: await regionForLogin(email), current: hosting.dataRegion(), hosts: hosts(), path });
}

/** #1067: регион аккаунта с этой почтой, если он не регион выкладки и у него есть хост; иначе null (вход — здесь). */
export async function loginRegion(email: string | null | undefined): Promise<{ region: string; origin: string } | null> {
  if (!email || hosts().size === 0) return null;
  const region = await regionForLogin(email);
  if (!region || region === hosting.dataRegion()) return null;
  const origin = regionHost(region);
  return origin ? { region, origin } : null;
}

/**
 * А2з (#1095 п. 5): глобальный хост считает общий лимит IP на код и проверку (поверх лимитов региона): флаг regions_v1,
 * эта выкладка — глобальная часть (eu) и задан хотя бы один хост региона (иначе вход всегда здесь и хватает своих лимитов).
 */
export function globalHostLimitOn(): boolean {
  return regionIndexOn() && hosting.dataRegion() === DEFAULT_DATA_REGION && hosts().size > 0;
}

/** Метка «уже перешли на хост региона» в адресе /start: второй раз не уводим (защита от петли при разных region_defaults). */
export const START_HOP_PARAM = "hop";

/**
 * #1071 (ADR 0001 §3.2, решение Данила 11.12): первый шаг /start — страна рассказчика. Регион новой семьи по region_defaults
 * не регион этой выкладки и у него есть хост — адрес `/start` там (с теми же параметрами + страна), иначе null: форма здесь.
 * Флаг regions_v1 выключен / хостов нет — null (как раньше). search — параметры /start без «?».
 */
export async function startRegionUrl(country: string | null | undefined, search: URLSearchParams): Promise<string | null> {
  if (!country || !regionsRouting() || hosts().size === 0 || search.has(START_HOP_PARAM)) return null;
  const region = await newFamilyRegion(country);
  const q = new URLSearchParams(search);
  q.set("country", country);
  q.set(START_HOP_PARAM, "1");
  return regionRedirectUrl({ region, current: hosting.dataRegion(), hosts: hosts(), path: `/start?${q.toString()}` });
}
