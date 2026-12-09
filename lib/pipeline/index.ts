import "server-only";
// Публичный вход конвейера истории (I2) для API-ручек:
//   import { pipeline } from "@/lib/pipeline";
//   await pipeline.runStep(storyId, { token });           // один шаг на HTTP-вызов
//   await pipeline.rebuild(storyId, "edit", { token });    // пересобрать после новых уточнений
//   await pipeline.view(storyId, { token });               // статус и результат
// ИИ — только через роутер (@/lib/ai). Без Supabase — память процесса, общая с интервью-агентом.
import { ai } from "@/lib/ai";
import { BUCKETS, getDbOrNull } from "@/lib/db";
import { getAiMode } from "@/lib/env";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { loadTree } from "@/lib/tree";
import { createPipeline, STEP_BUDGET_MS, type Pipeline } from "./engine";
import { toStoredParts, type AudioPart } from "./parts";
import { transcribePart } from "./steps/transcribe";
import { MemoryPipelineRepo, SupabasePipelineRepo, type PipelineRepo } from "./repo";
import { trackStoryReady } from "@/lib/analytics/track";

const g = globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo; __pipelineMemoryRepo?: MemoryPipelineRepo };
let instance: Pipeline | null = null;

function getRepo(): PipelineRepo {
  const db = getDbOrNull();
  // #231: перевод на казахский — только семьям с флагом lang_kk; #233: банк и подсказки по пакетам — с culture_packs
  if (db) {
    return new SupabasePipelineRepo(
      db,
      BUCKETS.audio,
      (f) => flagFor("lang_kk", { familyId: f.id, labs: f.labs, source: f.source }),
      (f) => flag("culture_packs", { familyId: f.id, labs: f.labs }),
      // #265: древо дописывается в шаге словаря — только семьям с флагом family_tree
      async (f) => {
        if (flag("family_tree", { familyId: f.id, labs: f.labs })) await loadTree(f.id, { write: true });
      },
      // #300: расшифровка по языку рассказа (ru+kk, kk) — только семьям с флагом spoken_kk
      (f) => flagFor("spoken_kk", { familyId: f.id, labs: f.labs, source: f.source }),
      // #418: смешанная речь (пакеты kz / ua), словарь семьи из слов пакетов, глава без «[неразборчиво]» — флаг spoken_mixed
      (f) => flagFor("spoken_mixed", { familyId: f.id, labs: f.labs, source: f.source }),
      // #426: edit с парами «уточнение → ответ» (prompts/edit.v2.md) — только семьям с флагом book_assembler
      (f) => flag("book_assembler", { familyId: f.id, labs: f.labs }),
      // asr_v2: контекст в живую расшифровку и вторая расшифровка для книги (шаг transcribe_book) — флаг asr_v2
      (f) => flag("asr_v2", { familyId: f.id, labs: f.labs }),
    );
  }
  g.__interviewMemoryRepo ??= new MemoryInterviewRepo();
  if (!g.__pipelineMemoryRepo) {
    const repo = new MemoryPipelineRepo(g.__interviewMemoryRepo.stories);
    // Локально без базы запись не загружается в Storage (нет подписанной ссылки) — и расшифровка падала «аудио не найдено»,
    // интервью голосом не шло дальше первого вопроса. С заглушкой ИИ файл не нужен (длительность — из истории): байт-заглушка.
    if (getAiMode() === "mock") {
      const load = repo.loadAudio.bind(repo);
      repo.loadAudio = (url) => load(url).catch(() => ({ base64: "AA==", mimeType: "audio/webm", bytes: 1 }));
    }
    g.__pipelineMemoryRepo = repo;
  }
  g.__pipelineMemoryRepo.sessions = g.__interviewMemoryRepo.sessions as never;
  return g.__pipelineMemoryRepo;
}

function get(): Pipeline {
  instance ??= createPipeline({ ai, repo: getRepo() });
  return instance;
}

export const pipeline: Pipeline = {
  runStep: (id, opts) => get().runStep(id, opts).then(trackStoryReady), // P1b, bot_v2: «история готова»
  rebuild: (id, from, opts) => get().rebuild(id, from, opts),
  processStory: (id, opts) => get().processStory(id, opts).then(trackStoryReady), // P1b, bot_v2
  view: (id, opts) => get().view(id, opts),
};

/** Контракт из issue: processStory(storyId) — все шаги подряд, runStep(storyId, step) — один шаг. */
export const processStory = (storyId: string) => pipeline.processStory(storyId);
export const runStep = (storyId: string, step?: import("./engine").PipelineStep) => pipeline.runStep(storyId, { step });

/**
 * #298: семья поправила главу в черновике — переводы без колонок (kk) устарели. Триггер stories_stale_translations
 * ловит только новый text_ru; правка одного заголовка или цитаты (и локальный режим без базы) — здесь.
 * Правки людей (origin family / proofread) не удаляются. Сбой — не страшно: перевод заново просто не начнётся.
 */
export async function dropStaleTranslations(storyId: string): Promise<void> {
  const repo = getRepo();
  if (!repo.dropTranslations) return;
  const story = await repo.getStory(storyId);
  if (story) await repo.dropTranslations(story);
}

/**
 * #677 D (флаг long_record): части длинной записи → stories.audio_parts. До запуска конвейера: шаг transcribe читает их.
 */
export async function saveAudioParts(storyId: string, parts: AudioPart[]): Promise<void> {
  const repo = getRepo();
  try {
    await repo.updateStory(storyId, { audio_parts: toStoredParts(parts) });
  } catch (e) {
    // Строка истории уже есть, а частей в ней нет: без отметки подстраховка (kick) расшифровала бы одну первую часть
    // и собрала главу из четверти рассказа. Ставим failed с причиной; телефон получит ошибку и отправит запись ещё раз.
    await repo
      .updateStory(storyId, { status: "failed", error: "Длинная запись не сохранилась целиком — отправьте её ещё раз, пожалуйста." })
      .catch(() => undefined);
    throw e;
  }
}

/**
 * #677 D: кусок записи пришёл по ходу рассказа — расшифровать сразу (ответ ляжет в ai_cache, шаг transcribe истории
 * возьмёт его оттуда). Ошибки — только в лог (короткий код): шаг расшифрует часть сам.
 */
export async function transcribePartEarly(part: AudioPart, who: { familyId: string; storytellerId: string }): Promise<"done" | "failed"> {
  try {
    await transcribePart(part, who, { ai, repo: getRepo(), deadline: Date.now() + STEP_BUDGET_MS });
    return "done";
  } catch (e) {
    console.warn(`[pipeline] кусок записи ${who.familyId.slice(0, 8)}:`, e instanceof Error ? e.message.slice(0, 160) : "error");
    return "failed";
  }
}

export { PipelineError, PIPELINE_STEPS, STATUS_MESSAGE, nextStep, type PipelineStep, type StepResult, type StoryView } from "./engine";
