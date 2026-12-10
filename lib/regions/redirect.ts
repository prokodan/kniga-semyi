import "server-only";
// А2г-2 (#981, ADR 0001 §3.2): глобальный хост по ссылке семьи или по входу — перенаправление на хост региона данных
// (REGION_HOSTS), если регион не регион этой выкладки (DATA_REGION, по умолчанию eu). Тело запроса с ПД не проксируется:
// страница отвечает 307 до чтения данных семьи, вход — адресом страницы входа региона (почту человек вводит там заново).
// Флаг regions_v1 выключен, REGION_HOSTS не задан, семьи / аккаунта нет в индексе — null: всё как раньше.
import { redirect } from "next/navigation";
import { regionForLogin, regionForToken } from "@/lib/db/region-index";
import * as hosting from "@/lib/hosting";
import { parseRegionHosts, regionRedirectUrl } from "./hosts";

const hosts = () => parseRegionHosts(process.env.REGION_HOSTS);

/** Адрес на хосте региона семьи этой ссылки или null. */
export async function familyRegionUrl(token: string | null | undefined, path: string): Promise<string | null> {
  if (!token || hosts().size === 0) return null;
  return regionRedirectUrl({ region: await regionForToken(token), current: hosting.dataRegion(), hosts: hosts(), path });
}

/** Страница по ссылке семьи: семья в другом регионе с хостом — 307 туда (redirect() бросает, дальше страница не идёт). */
export async function toFamilyRegion(token: string | null | undefined, path: string): Promise<void> {
  const url = await familyRegionUrl(token, path);
  if (url) redirect(url);
}

/** Вход по почте: аккаунт в другом регионе с хостом — адрес страницы входа там (почта в адрес не попадает). */
export async function loginRegionUrl(email: string | null | undefined, path = "/login"): Promise<string | null> {
  if (!email || hosts().size === 0) return null;
  return regionRedirectUrl({ region: await regionForLogin(email), current: hosting.dataRegion(), hosts: hosts(), path });
}
