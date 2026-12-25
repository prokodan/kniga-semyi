// Шаг 1: расшифровка аудио. Текстовый ответ (transcript уже есть) этот шаг пропускает — решает движок.
import { KZ_HINTS_KK, KZ_HINTS_RU_WORDS } from "@/content/packs/kz/pack";
import { errorText } from "@/lib/ai/error-code";
import { TRANSCRIBE_HINTS, type AiInput, type TranscribeHint } from "@/lib/ai/types";
import { listedLanguages } from "@/lib/i18n/languages";
import { reconcileNames } from "@/lib/interview/names";
import type { SpokenLang, Story, StoryAudioPart } from "@/lib/types";
import type { StepContext, StepFn } from "./context";
import { StepError, StepRetry } from "./context";
import { LIVE_PREV_CHARS, prevAnswers, questionOf, tail } from "../asr-context";
import { mixedInput } from "../asr";
import { audioPartsOf, joinTranscripts, partsDurationSec, PART_MAX_SEC, type AudioPart } from "../parts";
import { AudioFileError, type AudioFile, type PipelineRepo } from "../repo";

const MAX_SEC = 600; // лимит входа transcribe в lib/ai/types.ts

/** Длительность, если запись не сохранила duration_sec: грубо по размеру (opus/aac ≈ 4–16 КБ/с). */
export function estimateDurationSec(bytes: number): number {
  return Math.min(MAX_SEC, Math.max(1, Math.round(bytes / 8000)));
}

const MAX_HINTS = 150; // лимит hints во входе transcribe (lib/ai/types.ts)

/**
 * Л9b (#1423): языки рассказа со своей подсказкой расшифровки (languageHint = сам язык) — подсказки контракта
 * (TRANSCRIBE_HINTS), у которых в реестре есть слой «рассказ» (lib/i18n/languages.ts), кроме ru (подсказка по умолчанию)
 * и kk (свой путь #300 с казахскими написаниями). Сейчас: en, uk, ko, tr (ТР2, #1540). Корё мар — не язык подсказки (koryo → прежний путь).
 */
const SPOKEN_LISTED: readonly string[] = listedLanguages("spoken");
const OWN_HINTS = TRANSCRIBE_HINTS.filter((h) => h !== "ru" && h !== "kk" && h !== "mixed" && SPOKEN_LISTED.includes(h));
type OwnHint = Exclude<TranscribeHint, "ru" | "kk" | "mixed">;
const isOwnHint = (l: string): l is OwnHint => (OWN_HINTS as readonly string[]).includes(l);

/**
 * #300 (флаг spoken_kk): что добавить ко входу расшифровки по языку рассказа. Нет kk в языке рассказа (ru, ru + корё мар,
 * флаг выключен) — null: вход, промпт и ключ кэша ровно как до #300. С kk: `spokenLangs` (→ prompts/transcribe.kk.md),
 * languageHint kk (по-казахски) или mixed (по-русски с казахскими словами), подсказки — казахские написания пакета kz
 * вместо русских написаний казахских слов («нағашы», а не «нагашы»); русские названия мест остаются — по-русски сказанное
 * пишется по-русски. Сверка со словарём (reconcileNames) — по прежним подсказкам: она знает лишь русские буквы, слова
 * с казахскими буквами не трогает (тест).
 */
export function spokenInput(
  langs: readonly SpokenLang[] | null | undefined,
  hints: readonly string[] | undefined,
): { languageHint: OwnHint | "kk" | "mixed"; spokenLangs: SpokenLang[]; hints: string[]; reconcile: string[] } | null {
  // Л2d (флаги spoken_en / spoken_uk; вариант на /start есть только при флаге): рассказ по-английски / по-украински —
  // `spokenLangs` (→ prompts/transcribe.en.md / transcribe.uk.md), подсказки — как есть. Л3b (#1328): languageHint — сам язык
  // (en / uk), если рассказ на одном из них без русского; вместе с русским (или en + uk) — mixed, как было. Ни у кого из прежних
  // семей en / uk в языке рассказа нет — их вход и ключ кэша не меняются (тест).
  // Л9b (#1423, флаг spoken_ko — вариант «По-корейски» на /start): ko — так же (→ prompts/transcribe.ko.md, languageHint ko).
  // Языки со своей подсказкой — из контракта (TRANSCRIBE_HINTS) и реестра (слой spoken), а не списком здесь. Корё мар (koryo)
  // — не ko: ru + корё мар идёт прежним путём (null), вход и ключ кэша как раньше (тест).
  const ownLangs = (langs ?? []).filter(isOwnHint);
  if (!langs?.includes("kk") && ownLangs.length) {
    const languageHint = ownLangs.length === 1 && !langs!.includes("ru") ? ownLangs[0]! : "mixed";
    return { languageHint, spokenLangs: [...langs!], hints: [...(hints ?? [])].slice(0, MAX_HINTS), reconcile: [...(hints ?? [])] };
  }
  if (!langs?.includes("kk")) return null;
  const ruSpellings = new Set(KZ_HINTS_RU_WORDS);
  const own = (hints ?? []).filter((h) => !ruSpellings.has(h));
  return {
    languageHint: langs.includes("ru") ? "mixed" : "kk",
    spokenLangs: [...langs],
    hints: [...new Set([...own, ...KZ_HINTS_KK])].slice(0, MAX_HINTS),
    reconcile: [...(hints ?? [])],
  };
}

/**
 * Вход расшифровки для записей этой истории: подсказки и язык считаются один раз, вход для каждого аудиофайла — `input`.
 * #677 D: общий для шага и для расшифровки куска «по приходе» (transcribePart) — одинаковый вход = тот же ключ ai_cache.
 */
export async function transcribeContext(story: Story, repo: PipelineRepo) {
  const hints = repo.nameHints ? await repo.nameHints(story) : undefined;
  // #300: язык рассказа — только с флагом spoken_kk (repo вернёт null без флага); сбой — как до #300
  const spoken = spokenInput(repo.spokenLangs ? await repo.spokenLangs(story).catch(() => null) : null, hints);
  // #418 (флаг spoken_mixed): пакеты kz / ua — слова пакетов и словарь семьи в подсказки; без kz / ua — null (как раньше)
  const mixed = mixedInput(repo.mixedPacks ? await repo.mixedPacks(story).catch(() => null) : null, spoken, hints);
  return {
    input(audio: AudioFile, durationSec: number): AiInput<"transcribe"> {
      return mixed
        ? { audioBase64: audio.base64, mimeType: audio.mimeType, durationSec, languageHint: mixed.languageHint, hints: mixed.hints, ...(mixed.spokenLangs ? { spokenLangs: mixed.spokenLangs } : {}) }
        : spoken
          ? { audioBase64: audio.base64, mimeType: audio.mimeType, durationSec, languageHint: spoken.languageHint, hints: spoken.hints, spokenLangs: spoken.spokenLangs }
          : { audioBase64: audio.base64, mimeType: audio.mimeType, durationSec, languageHint: "ru", ...(hints?.length ? { hints } : {}) };
    },
    /** #102: с чем сверять услышанное (словарь семьи и глоссарий) */
    known: mixed ? mixed.reconcile : spoken ? spoken.reconcile : hints,
  };
}

type Run = Pick<StepContext, "ai" | "repo" | "deadline">;

/** #1914: беда с самим файлом — причина семье простыми словами; остальное (хранилище, сеть) пройдёт само — повторим шаг. */
function audioProblem(e: unknown, where = ""): StepError | StepRetry {
  if (e instanceof AudioFileError) return new StepError(`Не удалось открыть запись${where}: ${e.plain}`);
  return new StepRetry(`Запись не открылась${where}: ${errorText(e)}`);
}

/** Одна часть длинной записи → её текст (пустой — в части тишина). Вход — как у шага: повтор берётся из ai_cache. */
async function partText(part: Pick<StoryAudioPart, "audio_url" | "duration_sec">, n: number, story: Story, ctx: Awaited<ReturnType<typeof transcribeContext>>, { ai, repo, deadline }: Run): Promise<string> {
  if ((part.duration_sec ?? 0) > PART_MAX_SEC) throw new StepError(`Часть ${n} записи длиннее 10 минут — пожалуйста, запишите рассказ ещё раз`);
  let audio;
  try {
    audio = await repo.loadAudio(part.audio_url);
  } catch (e) {
    throw audioProblem(e, ` (часть ${n})`);
  }
  const durationSec = part.duration_sec && part.duration_sec > 0 ? part.duration_sec : estimateDurationSec(audio.bytes);
  const out = await ai.run("transcribe", ctx.input(audio, durationSec), { ...(story.id ? { storyId: story.id } : {}), familyId: story.family_id, deadline });
  return out.text.trim();
}

/**
 * #677 D: кусок пришёл по ходу записи (истории ещё нет) — расшифровать сразу. Результат остаётся в ai_cache роутера:
 * шаг transcribe истории соберёт тот же вход и получит его без нового вызова модели. После «Отправить» настоящая
 * расшифровка идёт только для последнего куска. Сбой здесь ничего не ломает — шаг расшифрует часть сам.
 */
export async function transcribePart(part: AudioPart, who: { familyId: string; storytellerId: string }, run: Run): Promise<void> {
  const story = { id: "", family_id: who.familyId, storyteller_id: who.storytellerId } as Story;
  await partText({ audio_url: part.path, duration_sec: part.durationSec }, 1, story, await transcribeContext(story, run.repo), run);
}

/**
 * asr_v2: контекст живой расшифровки — вопрос и ≈ 200 знаков конца прошлого ответа, чтобы различить похожие слова.
 * Ответ на уточнение — undefined: вход, промпт и ключ кэша без контекста (тест).
 */
async function liveContext(story: StepContext["story"], repo: PipelineRepo, bank: StepContext["bank"]): Promise<AiInput<"transcribe">["context"]> {
  if (story.parent_story_id) return undefined;
  const question = questionOf(story, bank);
  let prev: string | undefined;
  try {
    const last = repo.earlier ? prevAnswers(await repo.earlier(story), 1)[0] : undefined;
    prev = last ? tail(last, LIVE_PREV_CHARS) : undefined;
  } catch (e) {
    console.warn(`[pipeline] прошлый ответ ${story.id.slice(0, 8)}:`, (e as Error).message);
  }
  return question || prev ? { ...(question ? { question } : {}), ...(prev ? { prev } : {}) } : undefined;
}

export const transcribe: StepFn = async ({ story, ai, repo, bank, deadline }) => {
  // #677 D: запись частями — расшифровка каждой (параллельно; ранние уже в кэше) и склейка по порядку
  const parts = audioPartsOf(story);
  if (parts) {
    const ctx = await transcribeContext(story, repo);
    const texts = await Promise.all(parts.map((p, i) => partText(p, i + 1, story, ctx, { ai, repo, deadline })));
    const heard = joinTranscripts(texts);
    if (!heard) throw new StepError("В записи не удалось разобрать речь — попробуйте записать ближе к телефону");
    const text = ctx.known?.length ? reconcileNames(heard, ctx.known).text : heard;
    // расшифровка каждой части остаётся в audio_parts (как услышано, до сверки со словарём) — контракт PR-0
    const audio_parts: StoryAudioPart[] = parts.map((p, i) => ({ ...p, transcript: texts[i]!, status: "ready" }));
    return { transcript: text, audio_parts, ...(story.duration_sec ? {} : { duration_sec: partsDurationSec(parts) }) };
  }
  if (!story.audio_url) throw new StepError("Нет ни записи, ни текста ответа — запишите рассказ ещё раз");
  const duration = story.duration_sec ? Number(story.duration_sec) : null;
  if (duration !== null && duration > MAX_SEC) {
    throw new StepError("Запись длиннее 10 минут — пожалуйста, разделите рассказ на части");
  }
  let audio;
  try {
    audio = await repo.loadAudio(story.audio_url);
  } catch (e) {
    throw audioProblem(e);
  }
  const durationSec = duration && duration > 0 ? duration : estimateDurationSec(audio.bytes);
  const ctx = await transcribeContext(story, repo);
  const context = await liveContext(story, repo, bank);
  const out = await ai.run("transcribe", context ? { ...ctx.input(audio, durationSec), context } : ctx.input(audio, durationSec), { storyId: story.id, familyId: story.family_id, deadline });
  const heard = out.text.trim();
  if (!heard) throw new StepError("В записи не удалось разобрать речь — попробуйте записать ближе к телефону");
  // #102: сверка со словарём семьи и глоссарием — «опаса уле» → «апа Сауле», «кончана» → «кочжана»
  const text = ctx.known?.length ? reconcileNames(heard, ctx.known).text : heard;
  return duration ? { transcript: text } : { transcript: text, duration_sec: durationSec };
};
