import "server-only";
// Публичный вход конвейера истории (I2) для API-ручек:
//   import { pipeline } from "@/lib/pipeline";
//   await pipeline.runStep(storyId, { token });           // один шаг на HTTP-вызов
//   await pipeline.rebuild(storyId, "edit", { token });    // пересобрать после новых уточнений
//   await pipeline.view(storyId, { token });               // статус и результат
// ИИ — только через роутер (@/lib/ai). Без Supabase — память процесса, общая с интервью-агентом.
import { ai } from "@/lib/ai";
import { BUCKETS, routedRegion } from "@/lib/db";
import { pipelineOpsOrNull, pipelineRepoOrNull } from "@/lib/db/pipeline";
import { familyRegion } from "@/lib/db/region-scope";
import { getAiMode } from "@/lib/env";
import { flagFor } from "@/lib/source-flag";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { loadTree } from "@/lib/tree";
import { createPipeline, STEP_BUDGET_MS, type Pipeline } from "./engine";
import { toStoredParts, type AudioPart } from "./parts";
import { transcribePart } from "./steps/transcribe";
import { MemoryPipelineRepo, type PipelineRepo, type TextFields } from "./repo";
import { trackStoryReady } from "@/lib/analytics/track";
import { readStages } from "@/lib/book/assemble/native-stage";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { platformStore } from "@/lib/db/staff";
import type { BookLang, Story } from "@/lib/types";
import { bookLangFlags } from "./book-langs";
import { effectiveBookLangs } from "./langs";
import type { NativeStoryCtx } from "./native";

const g = globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo; __pipelineMemoryRepo?: MemoryPipelineRepo };
// А2ж (#1070): хранилище конвейера привязано к базе региона в момент сборки — один экземпляр на регион данных запроса
// (раньше один на процесс: первый запрос семьи kz1 привязал бы конвейер eu-семей к базе kz1 и наоборот).
const instances = new Map<string, Pipeline>();

function getRepo(): PipelineRepo {
  // А3-3: хранилище на базе — Kysely (repo_sql + DATABASE_URL) или прежний supabase-js; без базы — память (ниже)
  // 2C-3: культурные пакеты (#233), древо (#265), edit с парами (#426) и две расшифровки (asr_v2) — у всех, флаги не читаются.
  // Остаются флаги языков: киоск закрыт правилом по источнику (flagFor, 2C-5).
  const dbRepo = pipelineRepoOrNull(BUCKETS.audio, {
    // #231: перевод на казахский — только семьям с флагом lang_kk; Л8a (A-01): en / uk книги — с book_any_lang (bookLangFlags)
    langKk: (f) => bookLangFlags({ familyId: f.id, labs: f.labs, source: f.source }).kk,
    bookAny: (f) => bookLangFlags({ familyId: f.id, labs: f.labs, source: f.source }).any,
    // ТР3 (#1529): докупленный турецкий — с lang_tr
    langTr: (f) => bookLangFlags({ familyId: f.id, labs: f.labs, source: f.source }).tr,
    tree: (f) => loadTree(f.id, { write: true }).then(() => undefined),
    // #300: расшифровка по языку рассказа (ru+kk, kk) — только семьям с флагом spoken_kk
    spokenKk: (f) => flagFor("spoken_kk", { familyId: f.id, labs: f.labs, source: f.source }),
    // #418: смешанная речь (пакеты kz / ua), словарь семьи из слов пакетов — флаг spoken_mixed
    mixed: (f) => flagFor("spoken_mixed", { familyId: f.id, labs: f.labs, source: f.source }),
  });
  if (dbRepo) return dbRepo;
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
  const region = routedRegion(familyRegion());
  let p = instances.get(region);
  if (!p) {
    const repo = getRepo();
    instances.set(region, (p = createPipeline({ ai, repo, native: (story) => nativeCtxOf(story, repo) })));
  }
  return p;
}

/**
 * Л4e (#1323): флаги и языки семьи истории для решения «редактировать на языке рассказа» (lib/pipeline/native.ts).
 * Флага book_any_lang нет — null (путь через русский), ступени и язык рассказа не читаем.
 */
async function nativeCtxOf(story: Story, repo: PipelineRepo): Promise<NativeStoryCtx | null> {
  const ops = pipelineOpsOrNull();
  const fam = ops
    ? await ops.familyLangs(story.family_id)
    : ((getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(story.family_id) ?? null);
  if (!fam) return null;
  const ctx = { familyId: fam.id, labs: fam.labs ?? [], source: fam.source as never };
  if (!flagFor("book_any_lang", ctx)) return null;
  const [stages, spoken] = await Promise.all([readStages(platformStore()), repo.spokenLangs ? repo.spokenLangs(story).catch(() => null) : Promise.resolve(null)]);
  return {
    any: true,
    pilot: flagFor("book_native_lang", ctx),
    stages,
    langs: effectiveBookLangs(fam, bookLangFlags(ctx)),
    spoken,
  };
}

export const pipeline: Pipeline = {
  runStep: (id, opts) => get().runStep(id, opts).then(trackStoryReady), // P1b, bot_v2: «история готова»
  rebuild: (id, from, opts) => get().rebuild(id, from, opts),
  processStory: (id, opts) => get().processStory(id, opts).then(trackStoryReady), // P1b, bot_v2
  view: (id, opts) => get().view(id, opts),
  editText: (id, lang, t, opts) => get().editText(id, lang, t, opts), // Л4e (#1322)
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

/** #1996: поздний ответ на уточнение семья вписала в главу руками — плашка «Есть новое дополнение» больше не нужна. */
export async function clearAddition(storyId: string): Promise<void> {
  await getRepo().updateStory(storyId, { addition_pending: false });
}

/**
 * Л5b (#1375, флаг book_any_lang): словарь имён поменял имя в оригинале истории на языке рассказа — новая строка-оригинал
 * (правка семьи), переводы ИИ заново (правки семьи остаются), следующий шаг по данным — translate. Шаг не запускаем: его
 * доводит вызывающий (перевод в фоне), как у глав с новым text_ru. false — хранилище без строк story_texts.
 */
export async function saveNativeOriginal(storyId: string, lang: BookLang, t: TextFields): Promise<boolean> {
  const repo = getRepo();
  if (!repo.saveText) return false;
  const story = await repo.getStory(storyId);
  if (!story) return false;
  await repo.saveText(story, lang, t, { origin: "family", original: true, sourceHash: null });
  if (repo.dropTranslations) await repo.dropTranslations(story, { native: true });
  await repo.updateStory(storyId, { status: "translating", error: null });
  return true;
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
