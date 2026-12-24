import { AuthzError, requireOrg } from "@/lib/authz/server";
import { csvFile, csvSep, loadReport, reportRows } from "@/lib/centers/stats";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

const no = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });

// GET /api/center/stats?y=2027 — числа центра файлом CSV (Ц8, флаг centers_v1, docs/v3/CENTERS.md §12.2). Центр берётся из входа, а не из
// адреса. В файле те же числа, что на странице, и название центра.
export async function GET(req: Request) {
  try {
    const { org } = await requireOrg("org_stats");
    const { t, locale } = await getT();
    const report = await loadReport(org, new URL(req.url).searchParams.get("y"));
    return new Response(csvFile(reportRows(report, org.name, t, locale), csvSep(locale)), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="memoroots-${report.year}.csv"`,
        "cache-control": "no-store",
        "x-robots-tag": "noindex",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (e) {
    if (e instanceof AuthzError) return no(e.verdict === "off" ? 404 : e.verdict === "no_actor" ? 401 : 403);
    console.error("[centers] статистика, файл:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return no(500);
  }
}
