import { getDbOrNull } from "@/lib/db";
import { flag } from "@/lib/flags";
import { interview } from "@/lib/interview";
import { errorResponse, familyToken, ok, readJson } from "@/lib/interview/http";
import { followupWait } from "@/lib/interview/waiting";
import { continueInBackground } from "@/lib/pipeline/chain";
import type { Story } from "@/lib/types";

export const dynamic = "force-dynamic";

// #413: глава ждёт ответа на уточнение (#296) — экран «Глава готовится» объясняет это семье.
// GET  /api/stories/:id/followup?token=… → { waiting: { text, releaseAt, minutes, recordUrl, canRelease } | null }
// POST /api/stories/:id/followup (x-family-token) → «Собрать без ответа» (флаг interview_ux): то же, что уход со страницы
//      записи (#321, interview.leave) + толчок /process. Уточнение остаётся: ответят позже — глава пересоберётся с ответом.
// Без базы (локально без Supabase) — waiting: null, экран как раньше.

type Row = Pick<Story, "id" | "family_id" | "session_id" | "question_id" | "created_at" | "status" | "parent_story_id">;

async function load(id: string, token: string) {
  const db = getDbOrNull();
  if (!db) return null;
  const { data: story } = await db
    .from("stories")
    .select("id, family_id, session_id, question_id, created_at, status, parent_story_id")
    .eq("id", id)
    .maybeSingle();
  const s = story as Row | null;
  if (!s) return null;
  // "*": labs — колонка #223
  const { data: fam } = await db.from("families").select("*").eq("id", s.family_id).eq("access_token", token).maybeSingle();
  if (!fam) return null;
  const session = s.session_id ? (await db.from("sessions").select("id, ended_at, state").eq("id", s.session_id).maybeSingle()).data : null;
  const labs = (fam as { labs?: string[] | null }).labs ?? null;
  return { story: s, session: session as { id: string; ended_at: string | null; state: Record<string, unknown> } | null, labs };
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const token = familyToken(req, null) ?? new URL(req.url).searchParams.get("token") ?? undefined;
    if (!token) return ok({ error: "forbidden", message: "Нужна ссылка семьи" }, 403);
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
        canRelease: flag("interview_ux", { familyId: found.story.family_id, labs: found.labs }),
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
    if (!token) return ok({ error: "forbidden", message: "Нужна ссылка семьи" }, 403);
    const found = await load(id, token);
    if (!found) return ok({ error: "not_found", message: "Глава не найдена" }, 404);
    if (!flag("interview_ux", { familyId: found.story.family_id, labs: found.labs })) {
      return ok({ error: "forbidden", message: "Недоступно" }, 403);
    }
    const wait = followupWait(found.session, found.story);
    if (!wait) return ok({ released: false }); // уже не ждём — экран просто дождётся сборки
    const { storyId } = await interview.leave(wait.sessionId, { token });
    if (storyId) continueInBackground(req, storyId, token);
    return ok({ released: true });
  } catch (e) {
    return errorResponse(e);
  }
}
