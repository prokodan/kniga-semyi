import type { PartnerSeat, PrintPeopleStore } from "@/lib/print/partners";
import type { PartnerRole } from "@/lib/print/types";
import type { DbOrTx } from "../../sql/core";
import { asPartner, closedLast } from "./row";

export class SqlPrintPeople implements PrintPeopleStore {
  readonly kind = "sql" as const;
  constructor(private readonly db: DbOrTx) {}

  async partner(id: string) {
    const p = await this.db.selectFrom("print_partners").selectAll().where("id", "=", id).executeTakeFirst();
    return p ? asPartner(p) : null;
  }

  async seatsOf(accountId: string): Promise<PartnerSeat[]> {
    const rows = await this.db
      .selectFrom("print_members")
      .innerJoin("print_partners", "print_partners.id", "print_members.partner_id")
      .selectAll("print_partners")
      .select("print_members.role as seat_role")
      .where("print_members.account_id", "=", accountId)
      .where("print_members.removed_at", "is", null)
      .orderBy("print_members.created_at")
      .execute();
    return rows.map((r) => ({ partner: asPartner(r), role: r.seat_role as PartnerRole })).sort(closedLast);
  }
}
