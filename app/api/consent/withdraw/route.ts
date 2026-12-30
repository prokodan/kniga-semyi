import { z } from "zod";
import { crossBorderConsent, withdrawCrossBorder } from "@/lib/consent";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../../_family/http";

export const dynamic = "force-dynamic";

const Body = z.object({ kind: z.literal("cross_border") });

// POST /api/consent/withdraw — #1715: семья отозвала согласие на передачу данных за рубеж. Тело: { token, kind: "cross_border" }.
// Новая строка family_consents, прежняя остаётся: видно, когда дали и когда отозвали. Флаг и текст не спрашиваем — отзыв
// принимаем всегда. Отзывать нечего — ничего не пишем, 200.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "record");
    Body.parse(raw ?? {});
    if ((await crossBorderConsent(view.family.id)) !== "given") return ok({ state: "none", already: true });
    const row = await withdrawCrossBorder(view.family.id, "screen");
    return ok({ state: "withdrawn", at: row.created_at });
  } catch (e) {
    return errorResponse(e);
  }
}
