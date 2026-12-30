import type { PartnerSeat, PrintPeopleStore } from "@/lib/print/partners";
import type { PartnerRole } from "@/lib/print/types";
import type { PrintMemory } from "../memory";
import { asPartner, closedLast } from "./row";

export class MemoryPrintPeople implements PrintPeopleStore {
  readonly kind = "memory" as const;
  constructor(private readonly m: PrintMemory) {}

  async partner(id: string) {
    const p = this.m.print_partners.find((x) => x.id === id);
    return p ? asPartner(p) : null;
  }

  async seatsOf(accountId: string): Promise<PartnerSeat[]> {
    return this.m.print_members
      .filter((x) => x.account_id === accountId && x.removed_at === null)
      .sort((a, b) => (a.created_at < b.created_at ? -1 : 1))
      .flatMap((x) => {
        const p = this.m.print_partners.find((y) => y.id === x.partner_id);
        return p ? [{ partner: asPartner(p), role: x.role as PartnerRole }] : [];
      })
      .sort(closedLast);
  }
}
