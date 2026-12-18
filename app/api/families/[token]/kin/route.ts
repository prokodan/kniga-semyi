// В2a (#1487, флаг book_editions): вопросы родных — модерация владельцем книги.
// GET  /api/families/:token/kin → { link, questions } (ссылка родных создаётся при первом заходе).
// POST /api/families/:token/kin { op: "remove" | "restore", id } | { op: "reissue" } — убрать / вернуть вопрос, новая ссылка.
// Право — kin_manage (lib/authz): владелец книги; у книги без владельца — ссылка семьи (переходный период, как правки).
import { z } from "zod";
import { errorResponse, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { kinLinkFor, kinOn, kinQuestions, reissueKinLink, setKinQuestionStatus } from "@/lib/db/kin";
import { AccessError } from "@/lib/db/access";

export const dynamic = "force-dynamic";

const Body = z.union([
  z.object({ op: z.enum(["remove", "restore"]), id: z.string().uuid() }),
  z.object({ op: z.literal("reissue") }),
]);

async function family(token: string) {
  const view = await requireFamily(token, "kin_manage");
  if (!(await kinOn(view.family))) throw new AccessError("not_found", (await apiT())("kin.off"));
  return view.family;
}

export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const f = await family((await ctx.params).token);
    const [link, questions] = await Promise.all([kinLinkFor(f.id), kinQuestions(f.id)]);
    return ok({ link, questions });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const f = await family((await ctx.params).token);
    const body = Body.parse(await readJson(req));
    if (body.op === "reissue") return ok({ link: await reissueKinLink(f.id) });
    const done = await setKinQuestionStatus(f.id, body.id, body.op === "remove" ? "removed" : "active");
    if (!done) throw new AccessError("not_found", (await apiT())("kin.ask.gone"));
    return ok({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
