// А3 (флаг audiobook_v1, #1552): статусы аудиокниги семьи для экрана «собирается N из M глав» (опрос раз в несколько секунд).
// GET /api/families/:token/audiobook → { audiobooks: [{ id, track, lang, status, chaptersDone, chaptersTotal }] }
// Права — requireFamily(token, "read"): видеть статус может каждый, кто видит книгу. Ссылок на файлы здесь нет.
import { errorResponse, ok, requireFamily } from "@/app/api/_family/http";
import { AccessError } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { audiobookRows, toProgress } from "@/components/audiobook/server";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params;
    const { family } = await requireFamily(token, "read");
    if (!flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source })) throw new AccessError("not_found", "Not found");
    return ok({ audiobooks: (await audiobookRows(family.id)).map(toProgress) });
  } catch (e) {
    return errorResponse(e);
  }
}
