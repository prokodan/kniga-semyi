import { errorResponse as authzError } from "@/app/api/_family/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { routesDbRepo } from "@/lib/db/api";
import { familyRefByToken } from "@/lib/db/access";
import { interview } from "@/lib/interview";
import { errorResponse, familyToken, ok, readJson } from "@/lib/interview/http";
import { followupWait } from "@/lib/interview/waiting";
import { continueInBackground } from "@/lib/pipeline/chain";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

// #413: глава ждёт ответа на уточнение (#296) — экран «Глава готовится» объясняет это семье.
// GET  /api/stories/:id/followup?token=… → { waiting: { text, releaseAt, minutes, recordUrl, canRelease } | null }
// POST /api/stories/:id/followup (x-family-token) → «Собрать без ответа»: то же, что уход со страницы
//      записи (#321, interview.leave) + толчок /process. Уточнение остаётся: ответят позже — глава пересоберётся с ответом.
// Без базы (локально без Supabase) — waiting: null, экран как раньше.

async function load(id: string, token: string) {
  const repo = routesDbRepo(); // А3б: Kysely или supabase-js
  if (!repo) return null;
  const s = await repo.followupStory(id);
  if (!s) return null;
  // А1б: семья по хэшу ссылки; чужая история — как нет истории
  const fam = await familyRefByToken(token);
  if (!fam || fam.id !== s.family_id) return null;
  const session = s.session_id ? await repo.followupSession(s.session_id) : null;
  return { story: s, session };
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const token = familyToken(req, null) ?? new URL(req.url).searchParams.get("token") ?? undefined;
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: право по ссылке — lib/authz (доменный слой проверяет ссылку ещё раз, как раньше)
    const denied = await requireFamilyLink(token, "read").then(() => null, authzError);
    if (denied) return denied;
    const found = await load(id, token);
    if (!found) return ok({ waiting: null });
    const wait = followupWait(found.session, found.story);
    if (!wait) return ok({ waiting: null });
    return ok({
      waiting: {
        text: wait.text,
        releaseAt: wait.releaseAt,
        minutes: wait.minutes,
        recordUrl: `/record/${token}`,
        canRelease: true,
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const token = familyToken(req, await readJson(req));
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: право по ссылке — lib/authz (доменный слой проверяет ссылку ещё раз, как раньше)
    const denied = await requireFamilyLink(token, "record").then(() => null, authzError);
    if (denied) return denied;
    const found = await load(id, token);
    if (!found) return ok({ error: "not_found", message: (await apiT())("api.story.chapterNotFound") }, 404);
    const wait = followupWait(found.session, found.story);
    if (!wait) return ok({ released: false }); // уже не ждём — экран просто дождётся сборки
    const { storyId } = await interview.leave(wait.sessionId, { token });
    if (storyId) continueInBackground(req, storyId, token);
    return ok({ released: true });
  } catch (e) {
    return errorResponse(e);
  }
}
