import { z } from "zod";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { hasDigital } from "@/components/print-family/view";
import { loadBookView } from "@/lib/book/view/load";
import { AccessError } from "@/lib/db/access";
import { ownedBooks } from "@/lib/payments/server";
import { printFiles } from "@/lib/print/file";
import { PRINT_KINDS } from "@/lib/print/types";
import { Kind, mustBeOn } from "../ask";

export const dynamic = "force-dynamic";

// POST /api/print-family/file { kind } — «Подготовить макет»: собрать файл для печати. Такой же уже есть или собирается — второй не нужен (П5).
export async function POST(req: Request) {
  const t = await apiT();
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "pay");
    mustBeOn();
    const { kind } = z.object({ kind: Kind }).parse(raw ?? {});
    const files = printFiles();
    if (!files) throw new AccessError("bad_request", t("pf.layout.off"));
    if (!hasDigital(await ownedBooks(view.family.id))) throw new AccessError("bad_request", t("pf.why.digital_first"));
    const book = await loadBookView(view.family.id, { audience: "family", family: view });
    if (!book?.progress.bookCount) throw new AccessError("bad_request", t("pf.noChapters"));
    const f = await files.request(view.family.id, kind);
    return ok({ status: f.status }, 202);
  } catch (e) {
    return errorResponse(e);
  }
}

const Part = z.enum(["block", "cover"]);

// GET /api/print-family/file?token=…&id=…&part=block|cover — макет перед оплатой. Файл только свой: чужой или старый id — 404.
export async function GET(req: Request) {
  try {
    const q = new URL(req.url).searchParams;
    const view = await requireFamily(q.get("token") ?? req.headers.get("x-family-token") ?? undefined, "pay");
    mustBeOn();
    const files = printFiles();
    const id = z.uuid().safeParse(q.get("id"));
    const part = Part.safeParse(q.get("part") ?? "block");
    const mine = files && id.success && part.success ? await Promise.all(PRINT_KINDS.map((k) => files.current(view.family.id, k))) : [];
    const file = mine.find((f) => f?.id === id.data && f?.status === "ready");
    const pdf = file ? await files!.open(file.id, part.data!) : null;
    if (!pdf) return ok({ error: "not_found", message: (await apiT())("api.book.notBuilt") }, 404);
    return new Response(new Uint8Array(pdf.body), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `inline; filename="${part.data}.pdf"`,
        "cache-control": "no-store",
        "x-robots-tag": "noindex",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
