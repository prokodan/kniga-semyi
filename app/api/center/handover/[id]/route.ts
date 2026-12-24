import { requestOrigin } from "@/lib/auth/server";
import { authzStatus, AuthzError, requireOrg } from "@/lib/authz/server";
import { cardPdf } from "@/lib/centers/card-pdf";
import { isLive, takePath } from "@/lib/centers/handover";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { siteUrl } from "@/lib/hosting";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const no = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });

// GET /api/center/handover/<книга> — карточка A6 с кодом живой передачи (docs/v3/CENTERS.md §7.1). Файл не хранится: собирается заново, код
// тот же. Чужая книга, отозванная и просроченная передача, чужой центр — 404.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const e = await requireOrg("org_books");
    const { id } = await params;
    if (!UUID.test(id)) return no(404);
    const view = await requireHandoverStore().latest(e.org.id, id);
    const path = view && view.row.kind === "card" && view.row.status === "open" && isLive(view.row) ? takePath(view.row.id) : null;
    if (!view || !path) return no(404);
    const { t, locale } = await getT();
    const pdf = await cardPdf({
      names: view.books.map((b) => b.name),
      center: view.org.name,
      url: `${requestOrigin(req.headers) ?? siteUrl() ?? ""}${path}`,
      until: new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: e.org.tz }).format(new Date(view.row.expires_at)),
      locale,
      t,
    });
    return new Response(new Uint8Array(pdf), {
      headers: { "content-type": "application/pdf", "content-disposition": 'inline; filename="memoroots-card.pdf"', "cache-control": "no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex" },
    });
  } catch (e) {
    if (e instanceof AuthzError) return no(authzStatus(e));
    console.error("[centers] карточка передачи:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return no(500);
  }
}
