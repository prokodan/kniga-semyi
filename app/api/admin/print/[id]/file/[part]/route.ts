// П3 (docs/v3/PRINT.md §5, §8): файл заказа для команды — когда печатаем сами или разбираем жалобу. Право — print_partners (суперадмин). Сначала
// строка в print_access, потом файл: не записалось — не отдаём. Файл собирает и расшифровывает П5 (printFiles().open).
import { authzStatus, AuthzError, requirePrintStaff } from "@/lib/authz/server";
import { printAdmin } from "@/lib/db/print/admin";
import { printOrders } from "@/lib/db/print/orders";
import { printFiles, type PrintFilePart } from "@/lib/print/file";
import { isPartnerId } from "@/lib/print/partners";

export const dynamic = "force-dynamic";

const no = (status: number, text = "") => new Response(text, { status, headers: { "cache-control": "private, no-store", "content-type": "text/plain; charset=utf-8" } });

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; part: string }> }): Promise<Response> {
  try {
    const staff = await requirePrintStaff("print_partners");
    const { id, part } = await params;
    if (!isPartnerId(id) || (part !== "block" && part !== "cover")) return no(404);
    const files = printFiles();
    const store = printAdmin();
    const order = await printOrders()?.get(id);
    if (!files || !store || !order?.file_id) return no(404, "Файла для печати ещё нет.");
    await store.logAccess({ orderId: id, actor: staff.staffId, what: part satisfies PrintFilePart });
    const got = await files.open(order.file_id, part);
    if (!got) return no(404, "Файл не нашёлся: его могли удалить вместе с книгой.");
    return new Response(new Blob([got.body as BlobPart], { type: "application/pdf" }), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="print-${order.number}-${part}.pdf"`,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (e) {
    if (e instanceof AuthzError) return no(e.verdict === "off" ? 404 : authzStatus(e));
    console.error("[print-admin] файл заказа:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return no(500, "Файл сейчас не открыть. Попробуйте ещё раз.");
  }
}
