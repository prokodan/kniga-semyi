import { z } from "zod";
import { LIFE_BLOCKS } from "@/lib/types";
import { recordingAllowed } from "@/lib/consent";
import { AccessError, findStoryteller, getFamilyStore, isOwnAudioPath } from "@/lib/db/access";
import { interviewRepo } from "@/lib/db/interview";
import type { InterviewRepo } from "@/lib/interview/repo";
import { saveAudioParts } from "@/lib/pipeline";
import { playableCopyInBackground } from "@/lib/pipeline/audio-copy-run";
import { continueInBackground } from "@/lib/pipeline/chain";
import { AudioPartsSchema, partsDurationSec } from "@/lib/pipeline/parts";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../_family/http";
import { track } from "@/lib/analytics/track";
import { platformOf } from "@/lib/analytics/props";
import { makeT } from "@/lib/i18n/translate";
import { linkPhotoStory } from "@/lib/photos/story/server";
import { storyLocaleFor } from "@/lib/welcome/server";
import { apiT } from "@/app/api/_lib/t";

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
  /** #677 D (флаг long_record): запись длиннее 5 минут — файлы-части по порядку; path = путь первой части */
  parts: AudioPartsSchema.nullish(),
  /** Ф2 (флаг photo_story_v1): рассказ по снимку — id фото, которое ждёт рассказа (/api/photo-story). Без вопроса и разговора, глава — block */
  photoId: z.string().max(80).nullish(),
});

/** #1745: разговор с этим номером есть, и он этой книги и этого рассказчика. Без базы — память движка интервью (как components/draft/save.ts). */
async function ownSession(id: string, familyId: string, storytellerId: string): Promise<boolean> {
  const db = interviewRepo();
  if (db && !z.guid().safeParse(id).success) return false; // в базе номер — uuid: другое не ищем, иначе ошибка запроса (500)
  const repo = db ?? (globalThis as { __interviewMemoryRepo?: InterviewRepo }).__interviewMemoryRepo;
  const s = (await repo?.getSession(id)) ?? null;
  return s?.family_id === familyId && s.storyteller_id === storytellerId;
}

// POST /api/stories — аудио уже в Storage → строка stories со status 'uploaded'.
// Тело: { token, storytellerId, path, questionId?, block?, durationSec?, sessionId?, parentStoryId?, parts? }. Ответ 201: { storyId, status }.
// #677 D (флаг long_record): parts — запись частями по 5 минут ([{ path, durationSec }], path = parts[0].path); части
// ложатся в stories.audio_parts, расшифровка истории — склейка частей (lib/pipeline/parts.ts).
// Нужно согласие рассказчика (иначе 409 consent_required): голосовое или — #577, флаг consent_v2 — галочка
// (family_consents, lib/consent). Дальше конвейер I2:
// сервер сам запускает POST /api/stories/:id/process (lib/pipeline/chain.ts); клиентский вызов — подстраховка.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    const view = await requireFamily(token, "record");
    const body = Body.parse(raw ?? {});
    const st = findStoryteller(view, body.storytellerId);
    if (!(await recordingAllowed(view, st))) throw new AccessError("consent_required", (await apiT())("api.story.needConsent"));
    if (!isOwnAudioPath(body.path, view.family.id, st.id, "story")) throw new AccessError("bad_request", (await apiT())("api.story.badPath"));
    const parts = body.parts ?? null;
    if (parts) {
      if (parts[0]!.path !== body.path || new Set(parts.map((p) => p.path)).size !== parts.length) throw new AccessError("bad_request", (await apiT())("api.story.badParts"));
      if (parts.some((p) => !isOwnAudioPath(p.path, view.family.id, st.id, "story"))) throw new AccessError("bad_request", (await apiT())("api.story.badPath"));
    }
    const parent = body.parentStoryId ? view.stories.find((s) => s.id === body.parentStoryId) : null;
    if (body.parentStoryId && (!parent || parent.storyteller_id !== st.id)) throw new AccessError("bad_request", (await apiT())("api.story.noParent"));
    // #1745: разговор — только этого рассказчика этой книги (как запись и основная история)
    if (body.sessionId && !(await ownSession(body.sessionId, view.family.id, st.id))) throw new AccessError("bad_request", (await apiT())("api.story.badSession"));

    // Ф2: снимок получает свой рассказ; о снимке, которого уже нет, рассказ остаётся обычным — запись не теряется никогда
    const link = async (storyId: string) => {
      if (!body.photoId || body.questionId || body.sessionId || parent) return;
      await linkPhotoStory(view.family, { photoId: body.photoId, storyId, storytellerId: st.id, block: body.block ?? null, ask: makeT(storyLocaleFor(view) ?? "ru")("ps.ask") });
    };

    // #816: телефон повторил отправку той же записи (ответ потерялся) — рассказ уже есть, второй не создаём. Рассказ, у которого
    // не сохранились части (failed), отправляем заново, как раньше.
    const sent = await getFamilyStore().storyByAudio(view.family.id, st.id, body.path);
    if (sent) {
      await link(sent.id);
      return ok({ storyId: sent.id, status: sent.status }, 201);
    }

    const story = await getFamilyStore().createStory(view.family.id, {
      storyteller_id: st.id,
      audio_path: body.path,
      question_id: body.questionId ?? null,
      block: body.block ?? null,
      duration_sec: parts ? partsDurationSec(parts) : body.durationSec != null ? Math.round(body.durationSec * 100) / 100 : null,
      session_id: body.sessionId || null,
      parent_story_id: parent?.id ?? null,
    });

    // #677 D: части — до запуска конвейера (шаг transcribe читает их). Не сохранились — история помечается failed
    // (lib/pipeline saveAudioParts), ручка отвечает ошибкой: запись остаётся на телефоне, «Отправить» можно повторить.
    if (parts) await saveAudioParts(story.id, parts);
    await link(story.id); // до конвейера: вопрос снимка нужен расшифровке, а решение «рассказ или подпись» — сразу после неё
    // Расшифровку (и дальше по цепочке) запускает сервер — не ждём, пока телефон вызовет /process.
    if (token) continueInBackground(req, story.id, token);
    // #347: запись, которую iPhone < 17 не сыграет (webm / ogg / Opus) → копия AAC сразу, а не ночью
    // А4-4 (#1043): зашифрованная запись (files_enc) — копию делает сам сайт (задание audio.compat), все части длинной записи
    const strip = (x: string) => x.replace(/^\/+/, "").replace(/^audio\//, "");
    playableCopyInBackground(story.id, strip(body.path), { ...(parts ? { parts: parts.map((x) => strip(x.path)) } : {}), origin: new URL(req.url).origin });
    track("upload", view.family.id, { platform: platformOf(req.headers.get("user-agent")), sec: story.duration_sec ?? 0, followup: Boolean(parent) }); // P1b, bot_v2
    return ok({ storyId: story.id, status: story.status }, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
