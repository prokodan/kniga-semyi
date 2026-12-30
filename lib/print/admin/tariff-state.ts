import "server-only";
// П3 (#2163): состояние тарифов для экранов — что действует и чья очередь отвечать. Сами версии и правила — у П1 (printTariffs).
import { printTariffs, type TariffVersion } from "../price/settings";
import type { PrintKind } from "../types";
import type { TariffState } from "./missing";
import type { PartnerCard } from "./store";

export interface TariffRow extends TariffState {
  country: string;
  kind: PrintKind;
  live: TariffVersion | null;
  open: TariffVersion | null;
}

/** null — порта ещё нет. По строке на каждую страну и вид каждого партнёра. */
export async function tariffStates(cards: readonly PartnerCard[]): Promise<TariffRow[] | null> {
  const port = printTariffs();
  if (!port) return null;
  return Promise.all(
    cards.flatMap((c) =>
      c.countries.map(async ({ country, kind }): Promise<TariffRow> => {
        const partnerId = c.partner.id;
        const [live, history] = await Promise.all([port.live({ partnerId, country, kind }), port.history(partnerId, { country, kind })]);
        const open = history.find((t) => t.status === "proposed") ?? null;
        return { partnerId, country, kind, live, open, waiting: open?.proposedBy ?? null };
      }),
    ),
  );
}
