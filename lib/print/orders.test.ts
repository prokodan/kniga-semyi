// П0 (docs/v3/PRINT.md §5): сторож — партнёру не уходят наши деньги, семья, заказ оплаты и центр. Новое поле в PartnerOrder меняет этот список.
import { describe, expect, it } from "vitest";
import { deliveryOpen, fileOpen, forPartner, type PrintOrderRow } from "./orders";

const SECRET = "СЕКРЕТ";
const row = {
  id: "11111111-1111-4111-8111-111111111111", number: 7, source: "center", order_id: SECRET, org_print_id: SECRET, family_id: SECRET, org_ref: SECRET, demo: false,
  country: "KZ", zone: "main", kind: "standard", copies: 2, file_id: SECRET, pages: 120, pages_bw: 110, pages_color: 2, pages_photo: 8,
  partner_id: SECRET, tariff_id: SECRET, partner_sum: 26_400, partner_currency: "KZT", lead_days: 7, status: "accepted", rev: 3, reprints: 0,
  over_package: true, tracking: null, carrier: null, due_at: null, created_at: "", assigned_at: null, accepted_at: null, printing_at: null,
  ready_at: null, sent_at: null, delivered_at: null, changed_at: "",
} satisfies PrintOrderRow;

describe("что видит партнёр", () => {
  it("ровно эти поля и ни одного нашего", () => {
    const v = forPartner(row);
    expect(Object.keys(v).sort()).toEqual(
      ["id", "number", "country", "zone", "kind", "copies", "pages", "pagesBw", "pagesColor", "pagesPhoto", "sum", "currency", "leadDays", "status", "rev", "reprints", "hasFile", "tracking", "carrier", "dueAt", "assignedAt", "acceptedAt", "printingAt", "readyAt", "sentAt", "deliveredAt"].sort(),
    );
    expect(JSON.stringify(v)).not.toContain(SECRET);
    expect(JSON.stringify(v)).not.toMatch(/profit|price|cost|over/i);
  });

  it("файл — после «Принят» и 14 дней после доставки; адрес — с «Готов»", () => {
    const now = new Date("2027-02-20T00:00:00Z");
    const f = (status: PrintOrderRow["status"], delivered_at: string | null = null) => fileOpen({ status, delivered_at }, now, 14);
    expect([f("paid"), f("new"), f("declined"), f("cancelled")]).toEqual([false, false, false, false]);
    expect([f("accepted"), f("printing"), f("sent"), f("defect")]).toEqual([true, true, true, true]);
    expect(f("delivered", "2027-02-10T00:00:00Z")).toBe(true);
    expect(f("delivered", "2027-02-01T00:00:00Z")).toBe(false);
    expect((["new", "accepted", "printing", "ready", "sent", "delivered"] as const).map(deliveryOpen)).toEqual([false, false, false, true, true, false]);
  });
});
