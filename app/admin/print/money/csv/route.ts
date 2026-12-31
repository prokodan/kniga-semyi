import { requirePrintStaff } from "@/lib/authz/server";
import { printSettle } from "@/lib/print/settle";
import { csvRefusal, csvResponse } from "@/lib/print/settle/csv";
import { moneyRows, payoutRows } from "@/lib/print/settle/show";

export const dynamic = "force-dynamic";

// GET /admin/print/money/csv?what=orders|partners — П7: наши деньги по заказам или месяцы типографий. Только команде с print_money. Имён семей,
// адресов и почты в файле нет: номер заказа и суммы.
export async function GET(req: Request) {
  try {
    await requirePrintStaff("print_money");
    const settle = printSettle();
    if (!settle) return new Response(null, { status: 503, headers: { "cache-control": "no-store" } });
    const names = await settle.names();
    if (new URL(req.url).searchParams.get("what") === "partners") return csvResponse(payoutRows(await settle.months(), names), "ru", "pechat-tipografii");
    return csvResponse(moneyRows(await settle.money(), names), "ru", "pechat-dengi");
  } catch (e) {
    return csvRefusal(e);
  }
}
