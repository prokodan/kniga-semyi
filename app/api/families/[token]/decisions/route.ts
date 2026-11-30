import { z } from "zod";
import { readJson } from "@/app/api/_family/http";
import { confirmByFamily } from "@/lib/decisions";
import { flag } from "@/lib/flags";
import { entityError, ok, requireFamily } from "../entities/_lib";

export const dynamic = "force-dynamic";

const Body = z.object({ action: z.literal("confirm"), type: z.literal("entity"), id: z.string().min(1).max(64) });

// POST /api/families/:token/decisions — #414 п. 6 (флаг family_review): «семья подтвердила» { action: "confirm", type, id }.
// Сейчас type = entity (словарь имён: «Имя верное»); позже — блок «Решения» на странице семьи.
export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params;
    const { family } = await requireFamily(token);
    if (!flag("family_review", { familyId: family.id, labs: family.labs ?? null })) {
      return ok({ error: "not_found", message: "Это пока недоступно" }, 404);
    }
    const body = Body.parse((await readJson(req)) ?? {});
    const done = await confirmByFamily(family.id, { type: body.type, id: body.id });
    return ok({ ...done, message: "Отметили: проверено семьёй" });
  } catch (e) {
    return entityError(e);
  }
}
