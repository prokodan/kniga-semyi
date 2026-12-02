import { z } from "zod";
import { LIFE_BLOCKS } from "@/lib/types";
import { recordingAllowed } from "@/lib/consent";
import { AccessError, findStoryteller, getFamilyStore, isOwnAudioPath } from "@/lib/db/access";
import { playableCopyInBackground } from "@/lib/pipeline/audio-copy-run";
import { continueInBackground } from "@/lib/pipeline/chain";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../_family/http";

export const dynamic = "force-dynamic";

const Body = z.object({
  storytellerId: z.string().min(1),
  path: z.string().min(1).max(300),
  questionId: z.string().max(80).nullish(),
  block: z.enum(LIFE_BLOCKS).nullish(),
  durationSec: z.number().min(0).max(60 * 60).nullish(),
  sessionId: z.string().max(80).nullish(),
  /** Ответ на уточнение агента: id основной истории вопроса (AnswerResult.followup.storyId) */
  parentStoryId: z.string().max(80).nullish(),
});

// POST /api/stories — аудио уже в Storage → строка stories со status 'uploaded'.
// Тело: { token, storytellerId, path, questionId?, block?, durationSec?, sessionId?, parentStoryId? }. Ответ 201: { storyId, status }.
// Нужно согласие рассказчика (иначе 409 consent_required): голосовое или — #577, флаг consent_v2 — галочка
// (family_consents, lib/consent). Дальше конвейер I2:
// сервер сам запускает POST /api/stories/:id/process (lib/pipeline/chain.ts); клиентский вызов — подстраховка.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    const view = await requireFamily(token);
    const body = Body.parse(raw ?? {});
    const st = findStoryteller(view, body.storytellerId);
    if (!(await recordingAllowed(view, st))) throw new AccessError("consent_required", "Сначала нужно согласие рассказчика на запись");
    if (!isOwnAudioPath(body.path, view.family.id, st.id, "story")) throw new AccessError("bad_request", "Неверный путь записи");
    const parent = body.parentStoryId ? view.stories.find((s) => s.id === body.parentStoryId) : null;
    if (body.parentStoryId && (!parent || parent.storyteller_id !== st.id)) throw new AccessError("bad_request", "Основная история не найдена");

    const story = await getFamilyStore().createStory(view.family.id, {
      storyteller_id: st.id,
      audio_path: body.path,
      question_id: body.questionId ?? null,
      block: body.block ?? null,
      duration_sec: body.durationSec != null ? Math.round(body.durationSec * 100) / 100 : null,
      session_id: body.sessionId ?? null,
      parent_story_id: parent?.id ?? null,
    });

    // Расшифровку (и дальше по цепочке) запускает сервер — не ждём, пока телефон вызовет /process.
    if (token) continueInBackground(req, story.id, token);
    // #347: запись, которую iPhone < 17 не сыграет (webm / ogg / Opus) → копия AAC сразу, а не ночью
    playableCopyInBackground(story.id, body.path.replace(/^\/+/, "").replace(/^audio\//, ""));
    return ok({ storyId: story.id, status: story.status }, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
