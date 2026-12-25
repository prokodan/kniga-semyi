import type { PrintOffer } from "@/lib/centers/invoices";
import type { T } from "@/lib/i18n/translate";
import { formatKzt } from "@/lib/payments/plans";

/** #1905: кто и сколько платит за печать этой книги. left — печатных на балансе; offer — доплата, если их нет. */
export function paysText(t: T, i: { free: boolean; left: number; offer: PrintOffer | null }): string {
  if (i.free) return t("cd.p.free");
  if (i.left > 0) return t("cd.p.pays");
  return i.offer?.kind === "add" ? t("cd.p.pays.add", { add: formatKzt(i.offer.add.addKzt) }) : t("cd.p.pays.any");
}
