import { z } from "zod";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { printFiles } from "@/lib/print/file";
import { mustBeOn } from "../ask";

export const dynamic = "force-dynamic";

// POST /api/print-family/confirm { fileId } — «Всё верно, печатайте так». Книга изменилась или файл чужой — 409: собрать макет заново.
export async function POST(req: Request) {
  const t = await apiT();
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "pay");
    mustBeOn();
    const { fileId } = z.object({ fileId: z.uuid() }).parse(raw ?? {});
    const done = (await printFiles()?.confirm(view.family.id, fileId, "family")) ?? false;
    return done ? ok({ confirmed: true }) : ok({ error: "stale", message: t("pf.why.stale") }, 409);
  } catch (e) {
    return errorResponse(e);
  }
}
