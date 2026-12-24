import { AuthzError, requireOrg } from "@/lib/authz/server";
import { renderInvoice } from "@/lib/centers/invoice-pdf";
import { requireMoneyStore, UUID } from "@/lib/db/centers/money";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const no = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });

// GET /api/center/invoices/<id>/pdf — счёт центра в PDF (Ц7, флаг centers_v1, docs/v3/CENTERS.md §8.3). Только руководителю этого центра:
// чужой счёт — 404, как несуществующий.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { org } = await requireOrg("org_money");
    const { id } = await params;
    const inv = UUID.test(id) ? await requireMoneyStore().invoice(org.id, id) : null;
    if (!inv) return no(404);
    const pdf = await renderInvoice(inv, org, (await getT()).locale);
    return new Response(new Uint8Array(pdf), {
      headers: { "content-type": "application/pdf", "content-disposition": `inline; filename="invoice-${inv.number}.pdf"`, "cache-control": "no-store", "x-robots-tag": "noindex" },
    });
  } catch (e) {
    if (e instanceof AuthzError) return no(e.verdict === "off" ? 404 : e.verdict === "no_actor" ? 401 : 403);
    console.error("[centers] счёт PDF:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return no(500);
  }
}
