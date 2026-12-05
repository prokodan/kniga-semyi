// asr_v2 (флаг asr_v2): вторая расшифровка того же аудио — для книги. Живая (шаг transcribe, Flash-Lite) уже отдана
// диалогу интервью; этот шаг идёт следующим вызовом /process, фоном, до edit. Сильнее модель (маршрут transcribe_book) и
// больше контекста: вопрос, 2–3 прошлых ответа рассказчика, hints, словарь семьи. Результат: книжная → stories.transcript,
// живая → stories.transcript_live, сомнения → stories.asr_unsure.
// Сбой, AiUnavailable, таймаут 40 с — остаётся живая (transcript не трогаем, transcript_live = она же): конвейер не стоит.
import type { AiInput } from "@/lib/ai/types";
import { reconcileNames } from "@/lib/interview/names";
import { entitiesForEdit } from "../entities";
import type { PipelinePatch } from "../repo";
import type { StepFn } from "./context";
import { estimateDurationSec, transcribeContext } from "./transcribe";
import { BOOK_ASR_MS, BOOK_PREV_CHARS, head, prevAnswers, questionOf, unsureOf } from "../asr-context";

const MAX_SEC = 600; // лимит входа transcribe_book в lib/ai/types.ts

export const transcribeBook: StepFn = async ({ story, ai, repo, bank, deadline }) => {
  const live = story.transcript ?? "";
  // Что бы ни случилось — живая остаётся: transcript не меняем, transcript_live = она же (шаг сделан, второй раз не идёт)
  const keepLive: PipelinePatch = { transcript_live: live, asr_unsure: null };
  try {
    if (!story.audio_url || story.audio_parts?.length) return keepLive; // текстовый ответ / запись частями — расшифровка одна
    const duration = story.duration_sec ? Number(story.duration_sec) : null;
    if (duration !== null && duration > MAX_SEC) return keepLive;
    const ctx = await transcribeContext(story, repo);
    const audio = await repo.loadAudio(story.audio_url);
    const durationSec = duration && duration > 0 ? duration : estimateDurationSec(audio.bytes);
    const liveInput = ctx.input(audio, durationSec);
    // Казахская и смешанная речь (флаги spoken_kk / spoken_mixed) — свои промпты расшифровки; книжный промпт — для
    // ru + корё мар. Там расшифровка пока одна (живая).
    if (liveInput.spokenLangs || liveInput.languageHint !== "ru") return keepLive;
    const question = questionOf(story, bank);
    const prev = repo.earlier ? prevAnswers(await repo.earlier(story)).map((t) => head(t, BOOK_PREV_CHARS)) : [];
    const entities = entitiesForEdit(repo.familyEntities ? await repo.familyEntities(story) : []);
    const input: AiInput<"transcribe_book"> = {
      audioBase64: liveInput.audioBase64,
      mimeType: liveInput.mimeType,
      durationSec: liveInput.durationSec,
      languageHint: "ru",
      ...(liveInput.hints?.length ? { hints: liveInput.hints } : {}),
      ...(question ? { question } : {}),
      ...(prev.length ? { prev } : {}),
      ...(entities.length ? { entities } : {}),
    };
    const until = Math.min(deadline ?? Infinity, Date.now() + BOOK_ASR_MS);
    const out = await ai.run("transcribe_book", input, { storyId: story.id, familyId: story.family_id, deadline: until });
    const heard = out.text.trim();
    if (!heard) return keepLive;
    const text = ctx.known?.length ? reconcileNames(heard, ctx.known).text : heard;
    // Пока шла вторая расшифровка, интервью могло поправить живую («Правильно ли я поняла: Уштобе?») — правку не теряем
    const fresh = await repo.getStory(story.id);
    if (fresh && (fresh.transcript ?? "") !== live) return { transcript_live: fresh.transcript ?? live, asr_unsure: null };
    return { transcript: text, transcript_live: live, asr_unsure: unsureOf(out.unsure) };
  } catch (e) {
    console.warn(`[pipeline] книжная расшифровка ${story.id.slice(0, 8)}:`, (e as Error).message);
    return keepLive;
  }
};
