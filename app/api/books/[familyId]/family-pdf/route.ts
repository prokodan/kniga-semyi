import { errorResponse, familyToken, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { AccessError } from "@/lib/db/access";
import { currentAccount } from "@/lib/auth/server";
import { BookBusyError } from "@/lib/book/build";
import { requestOrigin } from "@/lib/book/chapter";
import { buildFamilyPdf, FAMILY_PDF_NAME, openFamilyPdf } from "@/lib/book/family-pdf";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Р4б (флаг family_names): книга с древом семьи — отдельный файл владельца (lib/book/family-pdf.ts). Одной ссылки семьи мало: в
// древе люди из книг, куда по ней не попасть. settings — право владельца; второй раз аккаунт проверяет lib/book/family-pdf.ts.
async function owner(token: string | undefined, familyId: string) {
  const view = await requireFamily(token, "settings");
  if (view.family.id !== familyId) throw new AccessError("forbidden", (await apiT())("api.auth.badLink"));
  return currentAccount();
}
const noFile = async () => ok({ error: "not_found", message: (await apiT())("api.book.notBuilt") }, 404);

// POST /api/books/:familyId/family-pdf — собрать. Ответ: { kind: "ready", at, pages, left } | { kind: "unlinked" }; 409 — книга уже собирается.
export async function POST(req: Request, ctx: { params: Promise<{ familyId: string }> }) {
  try {
    const { familyId } = await ctx.params;
    const me = await owner(familyToken(req, await readJson(req)), familyId);
    const r = await buildFamilyPdf(me, familyId, { origin: await requestOrigin() });
    return r.kind === "forbidden" ? await noFile() : ok(r);
  } catch (e) {
    if (e instanceof BookBusyError) return ok({ error: "busy", message: e.message }, 409);
    return errorResponse(e);
  }
}

// GET /api/books/:familyId/family-pdf?token=…[&download=1] — открыть или скачать готовый файл.
export async function GET(req: Request, ctx: { params: Promise<{ familyId: string }> }) {
  try {
    const { familyId } = await ctx.params;
    const url = new URL(req.url);
    const me = await owner(url.searchParams.get("token") ?? req.headers.get("x-family-token") ?? undefined, familyId);
    const download = url.searchParams.get("download") === "1";
    const file = await openFamilyPdf(me, familyId, { download });
    if (!file) return await noFile();
    if ("url" in file) return Response.redirect(new URL(file.url, req.url), 302); // files_enc: ссылка относительная
    return new Response(new Uint8Array(file.pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `${download ? "attachment" : "inline"}; filename="${FAMILY_PDF_NAME}"`,
        "cache-control": "no-store",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
