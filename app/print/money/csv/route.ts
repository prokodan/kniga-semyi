import { say } from "@/components/print-settle/words";
import { requirePartner } from "@/lib/authz/server";
import { getT } from "@/lib/i18n/server";
import { printSettle } from "@/lib/print/settle";
import { csvRefusal, csvResponse } from "@/lib/print/settle/csv";
import { partnerRows } from "@/lib/print/settle/show";

export const dynamic = "force-dynamic";

// GET /print/money/csv — П7 (docs/v3/PRINT.md §7): расчёты типографии файлом. Чья типография — из входа, в адресе её не передать. В файле только
// то, что причитается ей: ни цены семьи, ни наших денег в этих данных нет.
export async function GET() {
  try {
    const { partner } = await requirePartner("print_settle");
    const { locale } = await getT();
    const settle = printSettle();
    if (!settle) return new Response(null, { status: 503, headers: { "cache-control": "no-store" } });
    const w = say(locale);
    const [lines, charges, months] = await Promise.all([settle.lines(partner.id), settle.surcharges({ partnerId: partner.id }), settle.months(partner.id)]);
    const rows = partnerRows(lines, charges, months, {
      head: [w("c_month"), w("c_order"), w("c_sent"), w("c_kind"), w("c_copies"), w("c_pages"), w("sum"), w("extra"), w("topay"), w("c_currency"), w("c_why"), w("c_state")],
      kind: (k) => w(`k_${k}`),
      status: (s) => w(s === "paid" ? "c_paid" : s),
    });
    return csvResponse(rows, locale, "print-settlements");
  } catch (e) {
    return csvRefusal(e);
  }
}
