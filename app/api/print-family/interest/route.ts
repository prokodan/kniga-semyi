import { z } from "zod";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { AccessError } from "@/lib/db/access";
import { printInterest } from "@/lib/db/print/interest";
import { Country, mustBeOn } from "../ask";

export const dynamic = "force-dynamic";

// POST /api/print-family/interest { country } — «Сообщить мне», когда печать откроется в стране доставки. Повтор — та же просьба.
export async function POST(req: Request) {
  const t = await apiT();
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "pay");
    mustBeOn();
    const { country } = z.object({ country: Country }).parse(raw ?? {});
    const store = printInterest();
    if (!store) throw new AccessError("bad_request", t("act.err.save"));
    await store.add(country, view.family.id);
    return ok({ notified: true });
  } catch (e) {
    return errorResponse(e);
  }
}
