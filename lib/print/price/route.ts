// П1 (docs/v3/PRINT.md §7): кому уйдёт заказ страны и вида — первый по приоритету активный партнёр, у которого действует тариф.
import type { PrintKind } from "../types";
import type { TariffVersion } from "./settings";
import type { PriceStore, RoutePartner } from "./store";
import { liveTariff } from "./tariffs";

export interface Route {
  partner: RoutePartner;
  tariff: TariffVersion;
}
/** Почему некому: soon — в страну ещё не печатаем; остальное — партнёр есть, но заказ принять не может. */
export type NoRoute = "soon" | "no_tariff" | "paused";

/** Все, кто может принять заказ, по порядку. */
export async function routes(s: PriceStore, country: string, kind: PrintKind, at: Date): Promise<{ list: Route[]; why: NoRoute }> {
  const partners = await s.partners(country, kind);
  const list: Route[] = [];
  for (const partner of partners.filter((p) => p.status === "active")) {
    const tariff = liveTariff(await s.tariffs(partner.id, { country, kind }), at);
    if (tariff) list.push({ partner, tariff });
  }
  const has = (st: string) => partners.some((p) => p.status === st);
  return { list, why: has("active") ? "no_tariff" : has("paused") ? "paused" : "soon" };
}

export async function findRoute(s: PriceStore, country: string, kind: PrintKind, at: Date): Promise<{ route: Route | null; why: NoRoute }> {
  const { list, why } = await routes(s, country, kind, at);
  return { route: list[0] ?? null, why };
}
