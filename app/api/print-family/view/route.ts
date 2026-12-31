import { errorResponse, familyToken, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { printBookView } from "@/components/print-family/view";
import { AskBody, mustBeOn } from "../ask";

export const dynamic = "force-dynamic";

// POST /api/print-family/view { country, kind, copies } — цена и макет сейчас: «примерно», точная, «уточняем», «скоро в вашей стране».
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "pay");
    mustBeOn();
    return ok({ view: await printBookView(view.family.id, AskBody.parse(raw ?? {})) });
  } catch (e) {
    return errorResponse(e);
  }
}
