import "server-only";
// Ц7: журнал и остаток баланса в памяти процесса — двойник sqlLedger (lib/centers/balance.ts). Между проверкой и записью нет await.
import { rearm, type Ledger, type Move } from "@/lib/centers/balance";
import type { OrgBalanceMove, OrgBalanceRow } from "@/lib/types";

export class MemoryLedger implements Ledger {
  rows = new Map<string, OrgBalanceRow>();
  log: OrgBalanceMove[] = [];

  async move(m: Move) {
    if (this.log.some((x) => x.idem === m.idem)) return { repeated: true };
    const key = `${m.orgId}:${m.unit}`;
    const row = this.rows.get(key) ?? { org_id: m.orgId, unit: m.unit, available: 0, held: 0, warned_at: null };
    if (row.available + m.available < 0 || row.held + m.held < 0) return null;
    row.available += m.available;
    row.held += m.held;
    if (rearm(m, row.available)) row.warned_at = null;
    this.rows.set(key, row);
    this.log.push({
      id: this.log.length + 1,
      org_id: m.orgId,
      unit: m.unit,
      kind: m.kind,
      d_available: m.available,
      d_held: m.held,
      after_available: row.available,
      after_held: row.held,
      idem: m.idem,
      org_book_id: m.bookId ?? null,
      link_id: m.linkId ?? null,
      invoice_id: m.invoiceId ?? null,
      actor: m.actor,
      reason: m.reason ?? null,
      at: new Date().toISOString(),
    });
    return { repeated: false };
  }

  async turns(orgId: string, ref: { bookId: string } | { linkId: string }) {
    const mine = this.log.filter((x) => x.org_id === orgId && x.unit === "book" && ("bookId" in ref ? x.org_book_id === ref.bookId : x.link_id === ref.linkId));
    return { holds: mine.filter((x) => x.kind === "hold").length, releases: mine.filter((x) => x.kind === "release").length };
  }
}
