import "server-only";
// #447 (docs/v2/BOOK_ASSEMBLER.md §3.4–3.6): сборка главы на сервере — слой book_chapters.
// Не на каждый ответ: таймер конвейера (/api/cron/kick, раз в 5 мин) находит разделы, где готовая история не менялась
// ASSEMBLE_DELAY_MS и глава ещё не собрана по этим историям, и зовёт /api/cron/assemble. Один заход = один шаг в своей
// функции (лимит 60 с): сборка → (повтор с замечанием проверок) → ОТК попарно (глава против рассказов) → литературная
// запись → перевод главы на каждый язык книги.
// Ответы моделей — в ai_cache по хэшу входа (роутер): повторный заход по тем же историям ничего не стоит.
// 2C-4: сборщик — единственный путь книги (флаги book_assembler, judge_pairwise, multi_topic, chapter_polish,
// kr_structure_retry, record_loop здесь больше не читаются). Глава не прошла проверки — status rejected, семья видит истории.
//
// Полировка языков:
//   #495 — язык оригинала главы решает рассказ (origin.ts). Рассказ по-казахски: «главная» строка главы — казахская
//          (сборка из слов рассказчика, проверки, оценщик), русская строка — перевод этой главы kk → ru; показ не
//          меняется (русская строка ready + казахская той же сборки). Рассказ по-русски — всё как было;
//   #494 — после перевода главы на корейский / казахский — обратный перевод другой моделью (back.ts): строка перевода
//          ждёт его в статусе checking, потом ready; флажок major — пометка «проверить перевод», не отказ;
//   #529 — имена корейской главы по словарю семьи (translate.ts): расхождение — флажок name:dict и та же пометка;
//   #548 — «Наказ внукам» на языках книги: фразы раздела «Слова внукам» переводятся переводом главы с теми же
//          проверками (level/behest-run.ts), результат — в scores.behest главной строки.
import { recordedPacks } from "@/content/packs";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BLOCKS } from "@/content/questions/blocks";
import { SPINE, resolveBankV2, spineFor } from "@/content/questions/spine";
import type { AiRouter } from "@/lib/ai/router";
import { errorText } from "@/lib/ai/error-code"; // хвост А1в: в записи ошибок — код, не текст исключения
import { AiUnavailableError } from "@/lib/ai/types";
import { BEHEST_TR_VERSION, legacyBehest, readBehest, type StoredBehest } from "@/lib/book/level/behest";
import { translateBehest } from "@/lib/book/level/behest-run";
import { NO_LINK, isLinkGap, linkGap, linkHash, linkable, narratorWords, nextChapter, previousChapter, type LinkGap } from "@/lib/book/level/link";
import { makeLink } from "@/lib/book/level/link-run";
import { isMainRow, isShownChapter } from "@/lib/book/level/review";
import { narratorGender } from "@/lib/book/narrator";
import { bookLangs, storyOriginal, withStoryTexts } from "@/lib/book/texts";
import { sha256, stableStringify } from "@/lib/ai/util";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { type FamilySource } from "@/lib/source-rules";
import { judgePairwise, pairwiseLine, pairwiseShowsChapter } from "@/lib/otk/pairwise";
import type { PairwiseResult } from "@/lib/otk/result";
import { requiredSpellingsKk, namesForTranslateKk } from "@/lib/pipeline/kk";
import { namesForTranslate } from "@/lib/pipeline/entities";
import { ALL_BOOK_LANGS, effectiveBookLangs, extraBookLangs } from "@/lib/pipeline/langs";
import { platformStore } from "@/lib/db/staff";
import { requiredSpellings } from "@/lib/pipeline/names";
import { audioPartsOf } from "@/lib/pipeline/parts";
import { LIFE_BLOCKS, type BookChapter, type BookLang, type FamilyEntity, type LifeBlock, type Story } from "@/lib/types";
import { linkDueBlocks, type LinkRow } from "@/lib/book/level/link-due";
import { backNote, backTranslateChapter, backWeight, readBack, storedBack, type StoredBack } from "./back";
import { TRANSLATION_POLICY } from "./translate-policy";
import { JudgeUnratedError, assembleOnce, readerText, type OriginSource } from "./chapter";
import { isChapterLang, type ChapterLang } from "./lang-rules";
import type { ChapterChecks, CheckIssue, Composed } from "./checks";
import { chapterOrigin, detectOrigin, originalText, type ChapterOrigin } from "./origin";
import { effectiveOrigin, readStages, stageOf } from "./native-stage";
import { mainRowOf, manualKey, originWithManual, readManual, type ManualEdit } from "./manual";
import { groupOf, hasMerged, headOf, paragraphBlocks, readStoredEdition, rowFitsGroup, splitManual, type AssemblyGroup, type EditionProfile } from "./edition";
import { familyProfile } from "./edition-db";
import { BUCKETS } from "@/lib/db";
import { bookRepoFor, type BookRepo } from "@/lib/db/book";
import { getBytes, getObjectStore } from "@/lib/db/storage";
import { audioMimeOf, partSeconds, pieceSeconds, spanParts, type PieceSeconds, type TimedWord } from "./align";
import { readTouched } from "./fragments";
import { placedStories, storedFragments, type StoredFragments } from "./layout";
import { chapterPieces, type MovedPiece, type TellerStory } from "./multi-topic";
import { chapterGaps, chapterTitle, familyVocabulary, orderStories, sourceHash, thinChapter, type ChapterSource, type SourceStory } from "./source";
import { POLISH_ATTEMPTS, checkPolish, cleanModel, factIssues, judgePolishFacts, parseBody, polishDraft, polishInput, polishReasons, polishRetryNote, readPolish, restoredReport, storyTexts, type PolishIssue, type StoredPolish } from "./polish";
import { translateChapter } from "./translate";

/** Готовая история раздела не менялась столько — можно собирать главу («после сессии», а не на каждый ответ). */
export const ASSEMBLE_DELAY_MS = 10 * 60_000;
/** Смотрим разделы, где история стала готовой за это время (дальше — глава уже собрана или отклонена). */
export const ASSEMBLE_WINDOW_MS = 48 * 60 * 60_000;
/**
 * Не больше разделов за один заход таймера (П3 № 10: было 4 = 48 глав в час, при 400–600 книгах в месяц в пик нужно 80–120).
 * Главы, которые прямо сейчас в работе, занимают места: сборка не успевает — таймер подкидывает меньше.
 */
export const ASSEMBLE_MAX_PER_RUN = 12;
/** Но не меньше стольких, сколько бы глав ни было в работе: зависшая сборка чужих глав никого не останавливает. */
export const ASSEMBLE_MIN_PER_RUN = 4;
/** Рассказчиков в одном запросе таймера: куски — до 500 рассказов за запрос, остальное — длина адреса запроса. */
const TELLERS_PER_TOUCHED = 15;
const IDS_PER_QUERY = 100;
/** Шаг завис (функцию убили) — через столько таймер повторит его. */
export const ASSEMBLE_STALE_MS = 4 * 60_000;
const MAX_TRANSLATE_ATTEMPTS = 2;
/** #494: обратный перевод не ответил столько раз — глава перевода показывается без него (причина — в scores.back.error). */
const MAX_BACK_ATTEMPTS = TRANSLATION_POLICY.backUnavailableAttempts;
const ACTIVE: readonly string[] = ["uploaded", "transcribing", "editing", "translating"];

export interface ChapterKey {
  familyId: string;
  storytellerId: string;
  block: LifeBlock;
}

export interface UnitResult {
  /** Что сделали: assemble | retry | judge | translate:<lang> | back:<lang> | link | link:<lang> | behest:<lang> | — */
  unit: string;
  status: string;
  /** Есть следующий шаг — вызвать ещё раз */
  more: boolean;
  note?: string;
  /** Волна 3a: эта глава готова, а связку СЛЕДУЮЩЕЙ главы пора пересобрать — запустить её шаг */
  also?: ChapterKey;
  /**
   * #1151 (флаг assembler_q1): шаг записал в scores.fragments.out этой главы рассказы, перенесённые в другие разделы, — вернуть
   * разделы-получатели: очередь отмечает их и будит сразу, а не ждёт заход таймера (5–10 мин). Только у семей с флагом.
   */
  wake?: ChapterKey[];
  /** Чат T (флаг chapter_fast): истории раздела ещё в конвейере — очередь ждёт их, а не бросает отметку */
  waiting?: true;
}

const ORDER = BLOCKS.map((b) => b.id);
const BUSY: readonly string[] = ["assembling", "checking", "translating"];

/** Запрос по списку id частями: список семей за 48 часов растёт вместе с числом книг. */
async function byParts<T>(ids: readonly string[], size: number, load: (part: string[]) => Promise<T[]>): Promise<T[]> {
  const parts: string[][] = [];
  for (let i = 0; i < ids.length; i += size) parts.push(ids.slice(i, i + size));
  return (await Promise.all(parts.map(load))).flat();
}

/** #527: «не оценено, повторить» — оценщик не дал оценку в верном формате; это не отказ главе (status остаётся checking). */
export const UNRATED_STATUS = "не оценено — повторит таймер";
export interface JudgeUnrated {
  at: string;
  tries: number;
  reason: string;
}
/** Пауза перед следующим повтором оценки: 4 мин, 8, 16… не больше 2 часов (таймер ходит раз в 5 минут, окно — 48 часов). */
export const unratedPause = (tries: number) => Math.min(ASSEMBLE_STALE_MS * 2 ** Math.max(0, tries - 1), 2 * 60 * 60_000);
/**
 * #570: подпись ячейки статуса главы в /admin/chapters — «не оценено, попытка N, следующая через …». Глава ждёт повтора
 * оценки (#527): статус checking и scores.judge_unrated. null — глава повтора оценки не ждёт (обычная подпись статуса).
 */
export function unratedLabel(row: Pick<BookChapter, "status" | "scores">, now = Date.now()): string | null {
  if (row.status !== "checking") return null;
  const u = (row.scores as { judge_unrated?: Partial<JudgeUnrated> } | null)?.judge_unrated;
  if (!u || typeof u.tries !== "number" || typeof u.at !== "string") return null;
  const left = Date.parse(u.at) + unratedPause(u.tries) - now;
  const mins = Math.ceil(left / 60_000);
  const when = !(left > 0) ? "при следующем заходе таймера" : mins < 60 ? `через ${mins} мин` : `через ${Math.floor(mins / 60)} ч${mins % 60 ? ` ${mins % 60} мин` : ""}`;
  return `не оценено, попытка ${u.tries}, следующая ${when}`;
}

/**
 * #514 (подфлаг third_lang): языки, на которые глава переводится целиком. Без подфлага — базовая пара книги, как раньше.
 * С подфлагом — ещё докупленные языки («Добавить язык», третий в book_langs): те же условия, что у печати этой части
 * книги в PDF (lang_kk и lang_change у семьи). Политика перевода и обратный перевод — те же, по языку за заход.
 */
export function chapterLangs(fam: { id: string; source: FamilySource; labs?: string[] | null; book_langs?: readonly string[] | null }): BookLang[] {
  const base = bookLangs(fam);
  const ctx = { familyId: fam.id, labs: fam.labs ?? [], source: fam.source };
  // Л2b-1 (флаг book_any_lang): языки книги — любые разрешённые 1–2 + докупленные (third_lang для них не нужен: докупка и
  // есть право на язык); язык, которого семье сейчас нельзя, — книга как сейчас (effectiveBookLangs)
  if (flagFor("book_any_lang", ctx)) return effectiveBookLangs(fam, { kk: flagFor("lang_kk", ctx), any: true, tr: flagFor("lang_tr", ctx) }); // ТР3 (#1529): и lang_tr
  if (!flag("third_lang", ctx) || !flagFor("lang_kk", ctx) || !flagFor("lang_change", ctx)) return base;
  return [...base, ...extraBookLangs(fam, base)];
}

const withoutUnrated = (scores: BookChapter["scores"]) => {
  const { judge_unrated: _drop, ...rest } = (scores ?? {}) as Record<string, unknown>;
  void _drop;
  return rest;
};

type Ai = Pick<AiRouter, "run" | "runWithMeta">;

/** Роутер, который запоминает, какая модель ответила на шаг (для scores.models: сборщик и оценщик — разные модели). */
function recordModels(ai: Ai) {
  const models: Record<string, string> = {};
  const runWithMeta: AiRouter["runWithMeta"] = async (step, input, opts) => {
    const res = await ai.runWithMeta(step, input, opts);
    if (!res.cached || !models[step]) models[step] = res.cached ? `${res.model} (кэш)` : res.model;
    return res;
  };
  const run: AiRouter["run"] = async (step, input, opts) => (await runWithMeta(step, input, opts)).output;
  return { ai: { run, runWithMeta }, models };
}

interface Loaded {
  src: OriginSource;
  /** #495: язык оригинала главы — язык её «главной» строки book_chapters (сборка); ru — как всегда */
  origin: ChapterOrigin;
  /** Л2b-1: флаг book_any_lang у семьи — каждый язык книги переводится с оригинала напрямую */
  anyLang?: boolean;
  langs: BookLang[];
  entities: FamilyEntity[];
  /** В разделе есть история, которая ещё в конвейере */
  active: boolean;
  /** Последнее изменение готовых историй раздела */
  newest: string;
  /** #677: куски, пришедшие в главу, унесённые из неё и оставшиеся на месте (с причиной) — в scores.fragments */
  fragments?: StoredFragments;
  /** #894: вопросы, пропущенные рассказчиком во всех сессиях, — не пробелы главы */
  skipped: string[];
  /**
   * В1b (флаг book_editions): глава версии — её разделы («голова» — строка book_chapters); у главы одного раздела — он сам.
   * storyBlock — раздел каждого рассказа главы (для отметки абзацев scores.edition). Нет версии — группа из одного раздела.
   */
  group: AssemblyGroup;
  storyBlock: Map<string, LifeBlock>;
}

/**
 * А1г № 5: колонки stories для сборки главы вместо "*" (горячий путь: 4 063 чтения по семье и рассказчику за 18 дней в проде).
 * Не читаем то, чем сборка не пользуется ни здесь, ни в lib/book/**: session_id, kick_attempts, step_started_at,
 * deferred_followup (служебные поля конвейера), audio_parts, transcript_live, asr_unsure (запись и расшифровка).
 * Новая колонка, которая понадобится сборке, — в этот список (иначе её не будет в строке: проверяет job.test.ts).
 */
// А3-5: сами списки (и ENTITY_SOURCE_COLS — колонки family_entities для сборки: имена, описание, связи с рассказами; без фото,
// годов жизни, пола, места рождения) — в lib/db/book/supabase.ts: их читают оба пути области book (supabase-js и Kysely).
export { STORY_SOURCE_COLS, ENTITY_SOURCE_COLS } from "@/lib/db/book/supabase";

/** Источник главы раздела. А3-5: запросы — область book (lib/db/book; Kysely при repo_sql, иначе этот клиент). */
export async function loadChapterSource(db: SupabaseClient, key: ChapterKey): Promise<Loaded | null> {
  return loadSource(bookRepoFor(db), key);
}

/**
 * placed (#2012) — рассказы, чья раскладка остаётся прежней; не передано — как записано в строках глав рассказчика
 * (layout.ts). Передаёт только пересборка по списку (relayout.ts), чтобы показать «было — стало».
 */
export async function loadSource(repo: BookRepo, key: ChapterKey, o: { placed?: ReadonlySet<string> | "all" } = {}): Promise<Loaded | null> {
  const family = await repo.assembleFamily(key.familyId);
  if (!family) return null;
  const fam = family as { id: string; source: FamilySource; labs?: string[]; book_langs?: BookLang[]; culture_packs?: string[] };
  const st = await repo.storyteller(key.storytellerId);
  if (!st) return null;
  const teller = st as { name: string; gender?: "f" | "m" | null; entity_id?: string | null; birth_year?: number | null };
  // #677: глава собирается из всех рассказов рассказчика — свои истории минус унесённые куски + чужие куски о главе
  // (multi-topic.ts)
  // В1b (флаг book_editions): глава версии из нескольких разделов собирается в строку своего первого раздела — из рассказов
  // всех её разделов. Нет версии / флаг выключен / Стандарт и Полная — группа из одного раздела: всё как было
  const profile = await familyProfile({ id: fam.id, labs: fam.labs, source: fam.source });
  const group = groupOf(profile, key.block);
  const head = group.head;
  const inGroup = (b: LifeBlock | null | undefined): boolean => Boolean(b) && group.blocks.includes(b!);
  const fetched = await repo.tellerStories(key.familyId, key.storytellerId);
  const top = fetched.filter((s) => !s.parent_story_id && s.block);
  const all = top.filter((s) => inGroup(s.block));
  const ready = all.filter((s) => s.status === "ready");
  const readyAll = top.filter((s) => s.status === "ready");
  const texts = await repo.storyTexts(readyAll.map((s) => s.id));
  const entities = (await repo.sourceEntities(key.familyId)).filter((e) => !e.same_as);
  const packs = [...recordedPacks(fam.culture_packs)];
  const bank = new Map(resolveBankV2(packs, "ru").map((q) => [q.id, q.ru]));
  // Л4e (#1323): история на языке рассказа — без русского текста; её текст — оригинал (строка is_original)
  const ownOf = new Map(readyAll.map((raw) => [raw.id, storyOriginal(withStoryTexts(raw, texts), texts)]));
  const textsAll = readyAll.map((raw) => withStoryTexts(raw, texts)).filter((s) => s.text_ru?.trim() || ownOf.get(s.id)?.text?.trim());
  const withTexts = textsAll.filter((s) => inGroup(s.block));
  const answersOf = (s: Story) => [s.transcript ?? "", ...(s.followups ?? []).map((f) => f.answer)].map((a) => (a ?? "").trim()).filter(Boolean);
  // #495: рассказ раздела в основном казахский — глава собирается из оригинала (слов рассказчика), а не из русской версии.
  // Л2b-1 (флаг book_any_lang): язык рассказа — любой (spoken_langs + доля слов, detectOrigin); собирать ли на нём главу
  // живой семье — лестница lang_stages (native-stage.ts): ниже on (pilot — без book_native_lang у семьи) — через русский
  const fctx = { familyId: fam.id, labs: fam.labs ?? [], source: fam.source };
  const anyLang = flagFor("book_any_lang", fctx);
  const stages = anyLang ? await readStages(platformStore()) : {};
  const nativeCtx = { any: anyLang, pilot: anyLang && flagFor("book_native_lang", fctx), mode: "live" as const };
  const spoken = (st as { spoken_langs?: readonly string[] | null }).spoken_langs ?? null;
  const originOfStories = (xs: readonly Story[]): ChapterOrigin => {
    const said = xs.map((x) => ({ answers: answersOf(x) }));
    if (!anyLang) return chapterOrigin(said);
    const detected = detectOrigin(said, { spokenLangs: spoken, known: ALL_BOOK_LANGS });
    return effectiveOrigin(detected, stageOf(detected, stages), nativeCtx);
  };
  const origin = originOfStories(withTexts);
  const toSource = (s: Story, origin: ChapterOrigin): SourceStory => {
    const answers = answersOf(s);
    // Л4e: у истории на языке рассказа оригинал — её строка is_original; русский — перевод, если он в книге, иначе как сказано
    const mine = ownOf.get(s.id);
    const native = mine && mine.lang !== "ru" ? mine : null;
    const textRu = (s.text_ru?.trim() || native?.text?.trim()) ?? "";
    const sameLang = native && native.lang === origin ? native.text : null;
    const own = originalText({ answers, textRu, ...(sameLang ? (origin === "kk" ? { textKk: sameLang } : { textOwn: sameLang }) : {}) }, origin);
    // заголовок и яркая фраза истории — русские (их писал редактор): в главу на языке рассказа их не берём.
    // Л4e: у оригинала на языке главы они на том же языке — берём.
    const kkStory = origin !== "ru" && own.lang === origin && own.text !== textRu && !sameLang;
    const ownTitle = sameLang ? (native?.title ?? "") : (s.title ?? "");
    const ownQuote = sameLang ? (native?.quote ?? "") : (s.quote ?? "");
    // #552: вопрос — как он прозвучал в интервью (stories.question_text: с вплетённым именем, уточнение вместо вопроса
    // заново — #485); поля нет (старые строки, без флага интервью) — вопрос банка, вход сборки и ключ кэша прежние
    const bankQuestion = s.question_id ? (bank.get(s.question_id) ?? "") : "";
    const asked = s.question_text?.trim() || bankQuestion;
    return {
      id: s.id,
      questionId: s.question_id,
      question: asked,
      ...(asked !== bankQuestion && bankQuestion ? { bankQuestion } : {}),
      title: kkStory ? "" : ownTitle,
      text: own.text,
      quote: kkStory ? "" : ownQuote,
      facts: Array.isArray(s.facts) ? s.facts : [],
      answers,
      // #715: отметка экскурсии (пишет интервью) — только когда она есть: у остальных уточнений вид источника прежний,
      // хэш тот же
      followups: (s.followups ?? []).filter((f) => f.answer?.trim()).map((f) => {
        const mark = (f as { excursion_item?: unknown }).excursion_item;
        return { question: f.question ?? "", answer: f.answer, ...(typeof mark === "string" && mark.trim() ? { excursion_item: mark.trim() } : {}) };
      }),
      createdAt: s.created_at,
    };
  };
  const byBlock = new Map<string, Story[]>();
  for (const s of textsAll) byBlock.set(s.block!, [...(byBlock.get(s.block!) ?? []), s]);
  const origins = new Map([...byBlock].map(([b, xs]) => [b, inGroup(b as LifeBlock) ? origin : originOfStories(xs)]));
  const originOf = (b: LifeBlock) => origins.get(b) ?? "ru";
  // разметка рассказа и его уточнений: ответ на экскурсию — уточнение к той же истории со своей разметкой (#677 B.2)
  const touchedOf = (id: string) => {
    const list = fetched.filter((x) => x.id === id || x.parent_story_id === id).flatMap((x) => readTouched(x.touched));
    // одна и та же запись могла прийти и в основной истории (story_id уточнения), и в самом уточнении
    return list.filter((t, i) => list.findIndex((u) => u.item === t.item && u.quote.start === t.quote.start && u.quote.end === t.quote.end) === i);
  };
  const tellerStories: TellerStory[] = textsAll.map((s) => ({ ...toSource(s, originOf(s.block!)), block: s.block!, touched: touchedOf(s.id) }));
  // Чат Q1 (флаг assembler_q1, #1083 #1084 #1085): раздел по субъекту истории и правки главы кодом (q1.ts, subject.ts)
  const q1 = flag("assembler_q1", { familyId: fam.id, labs: fam.labs });
  // В1b: у версии с главами из нескольких разделов куски и переносы — между главами версии (раздел → «голова»)
  const fold = hasMerged(profile) ? { fold: (b: LifeBlock) => headOf(profile, b) } : {};
  // #2012: рассказы, уже разложенные по собранным главам, стоят как стояли; остальные — по новому правилу
  const marked = tellerStories.filter((s) => s.touched.length || s.followups.some((f) => f.excursion_item)).map((s) => s.id);
  const placed = o.placed === "all" ? new Set(marked) : (o.placed ?? (marked.length ? placedStories((await repo.chapterRows(key.familyId)).filter((r) => r.storyteller_id === key.storytellerId)) : new Set<string>()));
  const pieces = chapterPieces(head, tellerStories, { question: (q) => bank.get(q) ?? "", originOf, ...(q1 ? { q1 } : {}), ...fold, birthYear: teller.birth_year ?? null, placed });
  const stories: SourceStory[] = pieces.stories;
  const fragments = storedFragments(pieces, placed);
  const self = teller.entity_id ? entities.find((e) => e.id === teller.entity_id) : undefined;
  const gender = narratorGender({ storyteller: teller.gender ?? null, entity: self?.gender ?? null, answers: textsAll.map((s) => s.text_ru), name: teller.name });
  const src: ChapterSource = { block: head, ...(group.blocks.length > 1 ? { blocks: group.blocks, title: group.title?.ru } : {}), ...(profile ? { edition: profile.edition } : {}), storytellerName: teller.name, gender, packs, stories, entities, birthYear: teller.birth_year ?? null, ...(origin !== "ru" ? { lang: origin } : {}), ...(q1 ? { q1 } : {}), ...(anyLang && origin !== "ru" ? { langRules: true } : {}) };
  if (!teller.gender) src.gender = await builtGender(repo, { ...key, block: head }, src);
  return {
    src,
    origin,
    ...(anyLang ? { anyLang: true } : {}),
    langs: chapterLangs(fam),
    entities,
    active: all.some((s) => ACTIVE.includes(s.status)),
    newest: ready.map((s) => s.updated_at).sort().at(-1) ?? "",
    ...(fragments ? { fragments } : {}),
    skipped: await skippedOf(repo, key.storytellerId),
    group,
    storyBlock: new Map(tellerStories.filter((s) => inGroup(s.block)).map((s) => [s.id, s.block])),
  };
}

/**
 * #2014: пол теперь считаем по всем рассказам, а он входит в хэш главы. Готовая глава сама не пересобирается: если рассказы в ней те
 * же и отличается только пол, выведенный кодом, — оставляем тот, с которым она собрана. Пришёл новый рассказ или семья выбрала пол
 * сама (storytellers.gender) — глава собирается с верным.
 */
async function builtGender(repo: BookRepo, key: ChapterKey, src: ChapterSource): Promise<ChapterSource["gender"]> {
  const mains = (await rowsOf(repo, key)).filter((r) => isMainRow(r) && r.source_hash);
  if (!mains.length) return src.gender;
  const built = ([src.gender, "f", "m", null] as const).find((gender) => mains.some((r) => r.source_hash === sourceHash({ ...src, gender })));
  return built === undefined ? src.gender : built;
}

/** #894: пропущенное рассказчиком во всех сессиях (как lib/book/complete-db.ts); сбой — пусто (пробелы как раньше). */
async function skippedOf(repo: BookRepo, storytellerId: string): Promise<string[]> {
  try {
    const data = await repo.sessionStates(storytellerId);
    return [...new Set(data.flatMap((r) => r.state?.skipped_question_ids ?? []))];
  } catch {
    return [];
  }
}

const rowsOf = (repo: BookRepo, key: ChapterKey) => repo.blockChapters(key);

const upsert = (repo: BookRepo, key: ChapterKey, lang: BookLang, patch: Partial<BookChapter>) => repo.upsertChapter(key, lang, patch);

/**
 * На какие языки переводится глава. #495: рассказ по-казахски — только русская глава (kk → ru), рассказ по-русски — все
 * языки книги. Л2b-1 (book_any_lang): каждый язык книги, кроме языка оригинала, — один перевод с оригинала; русский —
 * только если он среди языков книги (моно kk — русского нет нигде).
 */
export function translationTargetsOf(loaded: Pick<Loaded, "origin" | "langs" | "anyLang">): BookLang[] {
  if (loaded.anyLang) return loaded.langs.filter((l) => l !== loaded.origin);
  return loaded.origin === "ru" ? loaded.langs.filter((l) => l !== "ru") : ["ru"];
}

/** Л2b-1: оригинал главы с ручными правками семьи — его и переводим (абзацев столько же; иначе — как у сборщика). */
function withOriginEdits<C extends Pick<Composed, "paragraphs">>(chapter: C, main: Pick<BookChapter, "text">, edits: readonly ManualEdit[]): C {
  if (!edits.length) return chapter;
  const paras = originWithManual(main, edits);
  if (paras.length !== chapter.paragraphs.length) return chapter;
  return { ...chapter, paragraphs: chapter.paragraphs.map((p, i) => ({ ...p, text: paras[i]!, ladder: paras[i]!.includes("\n") })) };
}

/** #494: обратный перевод главы другой моделью — только ru → ko и ru → kk (промпты eval/back_translate*.md). */
export function backWanted(from: BookLang, to: BookLang): boolean {
  return from === "ru" && (to === "ko" || to === "kk");
}

/** Словарь семьи для перевода с русского: ko — name_ko, kk — name_kk; у остальных языков своих написаний нет. */
const namesFor = (lang: BookLang, entities: FamilyEntity[]) => (lang === "ko" ? namesForTranslate(entities) : lang === "kk" ? namesForTranslateKk(entities) : []);
const requiredFor = (lang: BookLang, entities: FamilyEntity[]) => (lang === "ko" ? requiredSpellings(entities) : lang === "kk" ? requiredSpellingsKk(entities) : []);

const issuesOf = (checks: ChapterChecks): CheckIssue[] => checks.issues.slice(0, 40);

function ruPatch(composed: Composed, checks: ChapterChecks, extra: Partial<BookChapter>): Partial<BookChapter> {
  return {
    title: composed.subtitle || null,
    text: composed.text,
    story_order: composed.storyOrder,
    captions: composed.captions,
    epigraph: composed.epigraph || null,
    checks: issuesOf(checks),
    error: null,
    ...extra,
  };
}

/** Глава из строки book_chapters — для перевода и оценщика (абзац со строками через «\n» — лесенка). */
export function composedFromRow(row: Pick<BookChapter, "text" | "captions" | "epigraph" | "title">): Pick<Composed, "paragraphs" | "captions" | "epigraph" | "subtitle"> {
  const paragraphs = (row.text ?? "").split(/\n{2,}/).map((t) => t.trim()).filter(Boolean).map((text) => ({ text, ladder: text.includes("\n"), stories: [] as string[] }));
  return { paragraphs, captions: row.captions ?? [], epigraph: row.epigraph ?? "", subtitle: row.title ?? "" };
}

/**
 * #964: шаг ничего не изменил — хэш источника тот же, глава готова / отклонена / не собралась. Раздел с «историей новее
 * главы» (dueChapters сравнивает updated_at строки с updated_at истории) иначе вечно «пора» до конца окна 48 ч: каждый
 * заход таймера отвечал «делать нечего» и строку не трогал. Запись только `source_hash` (тот же) двигает updated_at
 * триггером базы: «проверено при источнике X». Тексты, оценки и статус не меняются. Сбой записи шаг не роняет.
 */
async function markChecked(repo: BookRepo, key: ChapterKey, row: Pick<BookChapter, "lang" | "status" | "source_hash">, hash: string): Promise<void> {
  if (row.source_hash !== hash || !["ready", "rejected", "failed"].includes(row.status)) return;
  try {
    await upsert(repo, key, row.lang as BookLang, { source_hash: hash });
  } catch (e) {
    console.warn(`[assemble] ${key.familyId.slice(0, 8)}/${key.block}: отметка «проверено» — ${errorText(e)}`);
  }
}

/**
 * #1151 (флаг assembler_q1): разделы-получатели рассказов, которые раскладка унесла из этой главы (scores.fragments.out), —
 * без самого раздела и повторов. Без флага (src.q1) и без унесённого — undefined: поведение прежнее, получатель ждёт таймер.
 */
function receiversOf(key: ChapterKey, loaded: Loaded): { wake: ChapterKey[] } | Record<string, never> {
  if (!loaded.src.q1) return {};
  const blocks = [...new Set((loaded.fragments?.out ?? []).map((p) => p.block))].filter((b) => b !== key.block && (LIFE_BLOCKS as readonly string[]).includes(b));
  return blocks.length ? { wake: blocks.map((block) => ({ ...key, block })) } : {};
}

/** Q2 (#1142): причина в checks главы, снятой с показа, — в разделе не осталось рассказов. */
export const EMPTIED_NOTE = "в разделе не осталось рассказов: все перенесены в другие разделы по субъекту (#1142) — глава не показывается";

/**
 * Q2 (#1142, флаг assembler_q1): источник раздела пуст, а у раздела есть строка главы — прежняя глава с перенесённым
 * рассказом больше не показывается. Строка не удаляется: она «отклонена» без текста (как «мало слов», #530) — читатель
 * видит рассказы / статус раздела, а таймер видит, что глава собрана уже по этому (пустому) источнику. Переводы главы
 * удаляются. Связка СЛЕДУЮЩЕЙ главы строилась от этой — если она ещё есть, вернуть её ключ (also). Без флага, без строки
 * главы и когда глава уже снята — null (шаг отвечает «нет готовых историй», как раньше).
 */
async function hideEmptied(repo: BookRepo, key: ChapterKey, loaded: Loaded): Promise<UnitResult | null> {
  const { src } = loaded;
  const rows = await rowsOf(repo, key);
  const mains = rows.filter((r) => isMainRow(r));
  // #2012: глава была из одних чужих кусков, и они вернулись в свои рассказы — она тоже больше не показывается
  if (!src.q1 && !mains.some((r) => ((r.scores as { fragments?: StoredFragments } | null)?.fragments?.in ?? []).length)) return null;
  if (!mains.length) return null;
  const hash = sourceHash(src);
  if (mains.every((r) => r.status === "rejected" && r.source_hash === hash && !r.text?.trim())) return null;
  const gaps = chapterGaps(src, loaded.skipped);
  for (const r of mains) {
    await upsert(repo, key, r.lang as BookLang, {
      title: null,
      text: null,
      story_order: [],
      captions: [],
      epigraph: null,
      link: null,
      link_hash: NO_LINK,
      checks: [{ check: "structure", severity: "fail", detail: EMPTIED_NOTE }],
      error: null,
      source_hash: hash,
      gaps,
      attempts: 0,
      status: "rejected",
      scores: { ...(loaded.fragments ? { fragments: loaded.fragments } : {}), ...editionMark(loaded) },
    });
  }
  await dropTranslations(repo, key, rows.filter((r) => !isMainRow(r)));
  const ruRows = await repo.tellerRuChapters(key.familyId, key.storytellerId);
  const next = nextChapter(key.block, ruRows, ORDER);
  const stale = Boolean(next && linkable(next.block) && isShownChapter(next) && next.text?.trim() && (next.link_hash ?? null) !== NO_LINK);
  return { unit: "assemble", status: "rejected", more: false, note: "рассказов в разделе не осталось — глава снята с показа", ...(stale && next ? { also: { ...key, block: next.block } } : {}), ...receiversOf(key, loaded) };
}

/**
 * В1b (флаг book_editions): отметка состава главы версии из нескольких разделов — scores.edition (разделы главы и раздел
 * каждого абзаца). Только у таких глав: у глав одного раздела scores прежние (байт в байт).
 */
function editionMark(loaded: Pick<Loaded, "group" | "storyBlock">, paragraphs?: readonly { stories: readonly string[] }[]): { edition?: { blocks: LifeBlock[]; paras: LifeBlock[] } } {
  const g = loaded.group;
  if (g.blocks.length < 2) return {};
  return { edition: { blocks: [...g.blocks], paras: paragraphs ? paragraphBlocks(paragraphs, loaded.storyBlock, g.head) : [] } };
}

/**
 * В1b: глава собрана по другому составу разделов, чем сейчас требует версия (апгрейд Короткая → Стандарт разделил «Детство
 * и юность» на две главы), — ручные правки семьи (Л2b-1) из прежней главы раскладываются по главам их разделов (splitManual:
 * абзац помнит свой раздел, scores.edition.paras). У раздела, к которому ушла правка, строки главы ещё нет — заводим пустую
 * («собирается», источник пуст — первый же заход соберёт её, правка сохранится: колонку manual сборка не трогает). Вернуть
 * разделы, вышедшие из главы: их будим сразу. Состав не менялся — пусто, ничего не пишем (все семьи без версии).
 */
async function splitRegrouped(repo: BookRepo, key: ChapterKey, loaded: Pick<Loaded, "group">, rows: readonly BookChapter[]): Promise<ChapterKey[]> {
  const was = rows.map((r) => ({ r, e: readStoredEdition(r.scores) })).find((x) => x.e && x.e.blocks.length > 1 && !rowFitsGroup(x.r.scores, loaded.group));
  if (!was?.e) return [];
  const away = was.e.blocks.filter((b) => !loaded.group.blocks.includes(b));
  const main = was.r.lang as BookLang;
  try {
    const manual = await repo.chapterManual(key);
    // В3b (#1496): правки семьи в переводах главы — так же, как правки оригинала: абзац перевода — тот же абзац оригинала
    // (перевод главы идёт абзац в абзац), раздел абзаца — по отметке состава главной строки
    const langs = [main, ...Object.keys(manual).filter((l) => l !== main)] as BookLang[];
    for (const lang of langs) {
      const edits = readManual(manual[lang]);
      if (!edits.length) continue;
      const byBlock = splitManual(edits, was.e.paras, key.block);
      for (const b of away) {
        const mine = byBlock.get(b) ?? [];
        if (!mine.length) continue;
        const k = { ...key, block: b };
        const prev = readManual((await repo.chapterManual(k))[lang]);
        if (!(await repo.blockChapters(k)).some((r) => r.lang === lang)) {
          // оригинал — «собирается» (первый же заход соберёт главу); перевод — заготовка с правками, ждёт перевода
          if (lang === main) await upsert(repo, k, lang, { source_hash: "", status: "assembling", attempts: 0, scores: lang !== "ru" ? { origin: lang } : {} });
          else await upsert(repo, k, lang, keptTranslation(main));
        }
        await repo.saveChapterManual(k, lang, [...prev, ...mine.filter((e) => !prev.some((p) => p.paragraph === e.paragraph))]);
      }
      // у самой главы остаются правки абзацев её разделов (номера — среди них)
      const own = loaded.group.blocks.flatMap((b) => byBlock.get(b) ?? []);
      await repo.saveChapterManual(key, lang, own);
    }
  } catch (e) {
    console.warn(`[assemble] ${key.familyId.slice(0, 8)}/${key.block}: раскладка правок по главам — ${errorText(e)}`);
  }
  return away.map((block) => ({ ...key, block }));
}

/**
 * В3b (#1496): строка перевода, у которой текст снят, а ручные правки семьи (Л2b-1, колонка manual) остались. Статус
 * failed — показ берёт переводы историй, как без строки, и таймер её не будит; source_hash пуст — следующий же перевод
 * главы перепишет текст, правки наложатся при показе (абзац оригинала изменился — флажок «ваша правка сохранена — проверьте»).
 */
function keptTranslation(base: BookLang): Partial<BookChapter> {
  return { title: null, text: null, captions: [], epigraph: null, link: null, link_hash: null, checks: [], error: null, source_hash: "", attempts: 0, status: "failed", scores: { keptManual: true, ...(base !== "ru" ? { from: base } : {}) } };
}

/**
 * Переводы главы больше не годятся (пересборка, глава снята с показа). Строки без правок семьи удаляем, как раньше (байт
 * в байт); В3b (#1496): у строки с ручными правками перевода текст снимаем, правки оставляем (keptTranslation) — раньше
 * они пропадали вместе со строкой при любой пересборке главы.
 */
async function dropTranslations(repo: BookRepo, key: ChapterKey, stale: readonly BookChapter[]): Promise<void> {
  if (!stale.length) return;
  const manual = await repo.chapterManual(key).catch(() => ({}) as Partial<Record<string, unknown>>);
  const keep = stale.filter((r) => readManual(manual[r.lang]).length > 0);
  const drop = stale.filter((r) => !keep.includes(r)).map((r) => r.id);
  if (drop.length) await repo.deleteChapters(drop);
  const base = mainRowOf(await rowsOf(repo, key))?.lang ?? "ru";
  for (const r of keep) await upsert(repo, key, r.lang, keptTranslation(base));
}

/**
 * В3b (#1496, п. 2): раздел вошёл в главу версии другого раздела (семья без версии купила Короткую — «Юность» теперь в
 * «Детстве и юности»), а у его прежней главы есть ручные правки семьи (Л2b-1). Своей главы у раздела больше нет — правки
 * переезжают в главу «головы»: правка k-го абзаца раздела — на k-й абзац этого раздела в новой главе (последний, если
 * абзацев стало меньше; занят правкой «головы» — ближайший свободный абзац раздела); абзац оригинала другой — флажок
 * «проверьте», как обычно. Только у глав из нескольких разделов: у всех остальных ничего не читаем и не пишем.
 */
async function foldManual(repo: BookRepo, key: ChapterKey, loaded: Pick<Loaded, "group" | "origin">, paras: readonly LifeBlock[] | null): Promise<void> {
  if (loaded.group.blocks.length < 2 || !paras?.length) return;
  try {
    for (const b of loaded.group.blocks) {
      if (b === key.block) continue;
      const k = { ...key, block: b };
      const theirs = await repo.chapterManual(k);
      for (const [lang, raw] of Object.entries(theirs)) {
        const edits = readManual(raw);
        if (!edits.length) continue;
        const slots = paras.flatMap((x, i) => (x === b ? [i] : []));
        if (!slots.length) continue;
        const rows = await rowsOf(repo, key);
        if (!rows.some((r) => r.lang === lang)) await upsert(repo, key, lang as BookLang, keptTranslation(loaded.origin));
        const mine = readManual((await repo.chapterManual(key))[lang]);
        const taken = new Set(mine.map((e) => e.paragraph));
        const moved: ManualEdit[] = [];
        for (const e of edits) {
          const want = slots[Math.min(e.paragraph, slots.length - 1)]!;
          const at = taken.has(want) ? [...slots.filter((x) => x >= want), ...slots.filter((x) => x < want).reverse()].find((x) => !taken.has(x)) : want;
          if (at === undefined) continue; // все абзацы раздела уже с правками — правка остаётся в прежней строке
          taken.add(at);
          moved.push({ ...e, paragraph: at });
        }
        if (!moved.length) continue;
        await repo.saveChapterManual(key, lang as BookLang, [...mine, ...moved].sort((a, c) => a.paragraph - c.paragraph));
        const left = edits.filter((e) => !moved.some((m) => m.text === e.text && m.at === e.at));
        await repo.saveChapterManual(k, lang as BookLang, left);
      }
    }
  } catch (e) {
    console.warn(`[assemble] ${key.familyId.slice(0, 8)}/${key.block}: перенос правок вошедших разделов — ${errorText(e)}`);
  }
}

/** Один шаг сборки главы. Идемпотентен: те же истории → тот же хэш → шаг берётся из кэша или пропускается. */
export async function runChapterUnit(db: SupabaseClient, baseAi: Ai, key: ChapterKey, o: { deadline?: number } = {}): Promise<UnitResult> {
  if (!(LIFE_BLOCKS as readonly string[]).includes(key.block)) return { unit: "—", status: "нет такого раздела", more: false };
  // А3-5: запросы шага — область book (Kysely при repo_sql и DATABASE_URL, иначе этот клиент); db — ещё для аудио (align)
  const repo = bookRepoFor(db);
  const loaded = await loadSource(repo, key);
  if (!loaded) return { unit: "—", status: "нет семьи или рассказчика", more: false };
  // В1b (флаг book_editions): раздел входит в главу версии другого раздела (Короткая: «Юность» — в «Детстве и юности») —
  // своей главы у него нет: будим главу «головы», она собирается из рассказов всех своих разделов
  if (loaded.group.head !== key.block) return { unit: "—", status: `раздел в главе раздела ${loaded.group.head}`, more: false, wake: [{ ...key, block: loaded.group.head }] };
  const { src } = loaded;
  if (!src.stories.length) {
    // Q2 (#1142, флаг assembler_q1): все рассказы раздела ушли в другие разделы (по субъекту) — прежняя глава не показывается
    const emptied = loaded.active ? null : await hideEmptied(repo, key, loaded);
    // В1b: апгрейд разделил главу версии, а у «головы» своих рассказов нет — главы вышедших разделов всё равно будим
    // (прежняя глава из нескольких разделов не показывается: rowFitsGroup)
    const split = loaded.active || emptied ? [] : await splitRegrouped(repo, key, loaded, await rowsOf(repo, key));
    return emptied ?? { unit: "—", status: "нет готовых историй", more: false, ...(loaded.active ? { waiting: true as const } : {}), ...(split.length ? { wake: split } : {}) };
  }
  if (loaded.active) return { unit: "—", status: "история раздела ещё в конвейере", more: false, waiting: true };
  const hash = sourceHash(src);
  const rows = await rowsOf(repo, key);
  // #495: «главная» строка главы — на языке оригинала (ru — как всегда; kk — рассказ по-казахски)
  const base: BookLang = loaded.origin;
  const ru = rows.find((r) => r.lang === base);
  const rec = recordModels(baseAi);
  const opts = { familyId: key.familyId, deadline: o.deadline };
  const gaps = chapterGaps(src, loaded.skipped);

  try {
    // 1. сборка (первая попытка) — историй не было или они изменились
    if (!ru || ru.source_hash !== hash) {
      // В1b: апгрейд разделил главу версии — правки семьи уходят в главы своих разделов, их главы будим сразу
      const split = await splitRegrouped(repo, key, loaded, rows);
      const woken = (r: UnitResult): UnitResult => (split.length ? { ...r, wake: [...new Map([...(r.wake ?? []), ...split].map((k) => [k.block, k])).values()] } : r);
      // #530: рассказчик отвечает одним-двумя словами — связывать нечего: сразу рассказами, без расхода на модель
      const thin = thinChapter(src, base);
      if (thin) {
        await upsert(repo, key, base, {
          title: null,
          text: null,
          story_order: orderStories(src.stories, src.birthYear).map((x) => x.id),
          captions: [],
          epigraph: null,
          checks: [{ check: "structure", severity: "fail", detail: thin }],
          error: null,
          source_hash: hash,
          gaps,
          attempts: 0,
          status: "rejected",
          scores: { ...(loaded.fragments ? { fragments: loaded.fragments } : {}), ...editionMark(loaded) },
        });
        await dropTranslations(repo, key, rows.filter((r) => r.lang !== base));
        // #548: у раздела «Слова внукам» дальше — перевод «Наказа» (фразы берутся из историй, глава для этого не нужна)
        return woken({ unit: "assemble", status: "rejected", more: key.block === "legacy", note: "мало слов рассказчика — без модели", ...receiversOf(key, loaded) });
      }
      const res = await assembleOnce(rec.ai, src, null, opts);
      const status = res.checks.ok ? "checking" : res.checks.retryNote ? "assembling" : "rejected";
      await upsert(
        repo,
        key,
        base,
        ruPatch(res.composed, res.checks, {
          source_hash: hash,
          gaps,
          attempts: 1,
          status,
          scores: { ...res.checks.scores, models: { assemble: rec.models.assemble }, attempts: 1, ...(base !== "ru" ? { origin: base } : {}), ...(loaded.fragments ? { fragments: loaded.fragments } : {}), ...editionMark(loaded, res.composed.paragraphs) },
        }),
      );
      // переводы старого текста главы больше не годятся (и прежняя главная строка, если язык оригинала сменился)
      await dropTranslations(repo, key, rows.filter((r) => r.lang !== base));
      await foldManual(repo, key, loaded, editionMark(loaded, res.composed.paragraphs).edition?.paras ?? null);
      return woken({ unit: "assemble", status, more: status !== "rejected" || key.block === "legacy", ...receiversOf(key, loaded) });
    }
    // 2. повтор с замечанием проверок (один)
    if (ru.status === "assembling") {
      const note = ru.checks.filter((c) => c.severity === "fail").map((c) => `• ${c.detail}`).join("\n").slice(0, 1200);
      if (ru.attempts >= 2 || !note) {
        await upsert(repo, key, base, { status: "rejected", source_hash: hash });
        return { unit: "retry", status: "rejected", more: key.block === "legacy", ...receiversOf(key, loaded) };
      }
      const res = await assembleOnce(rec.ai, src, note, opts);
      const fails = (cs: { severity: string }[]) => cs.filter((c) => c.severity === "fail").length;
      const status = res.checks.ok ? "checking" : "rejected";
      // повтор хуже первой попытки — оставляем текст первой (он всё равно отклонён, но ближе к историям)
      const better = res.checks.ok || fails(res.checks.issues) <= fails(ru.checks);
      await upsert(repo, key, base, {
        ...(better ? ruPatch(res.composed, res.checks, {}) : {}),
        source_hash: hash,
        gaps,
        attempts: 2,
        status,
        scores: { ...(better ? res.checks.scores : ru.scores), models: { assemble: rec.models.assemble }, attempts: 2, ...(base !== "ru" ? { origin: base } : {}), ...(loaded.fragments ? { fragments: loaded.fragments } : {}), ...(better ? editionMark(loaded, res.composed.paragraphs) : {}) },
      });
      return { unit: "retry", status, more: status === "checking" || key.block === "legacy", ...receiversOf(key, loaded) };
    }
    // 3. оценщик «Связности» — другая модель (маршрут judge: gpt-5.4-mini → Flash → Flash-Lite), видит пары «вопрос → ответ».
    // #498: модель, которая собрала главу, из маршрута оценщика исключаем — оценщик ≠ сборщик при любом резерве.
    if (ru.status === "checking") {
      // чат D (#850): глава уже решена «главой» — литературная запись (запись → проверки кодом → судья фактов), потом ready
      const pending = readPolish(ru.scores);
      if (pending && pending.stage !== "done" && pending.hash === hash) return await polishUnit(repo, rec, key, loaded, ru, hash, pending, opts);
      const assembleModel = (ru.scores as { models?: { assemble?: string } }).models?.assemble;
      const avoid = assembleModel ? [assembleModel.replace(" (кэш)", "")].filter((m) => m && m !== "cache" && m !== "mock") : [];
      // #527: оценщик ответил не по формату — глава «не оценена», а не отклонена: остаётся «ждёт оценщика», таймер
      // повторит (с растущей паузой, чтобы сломанный оценщик не тратил бюджет каждые 5 минут)
      const unrated = (ru.scores as { judge_unrated?: JudgeUnrated }).judge_unrated;
      if (unrated && Date.now() - Date.parse(unrated.at) < unratedPause(unrated.tries)) return { unit: "—", status: UNRATED_STATUS, more: false, note: "ждёт повтора оценки" };
      const judgeOpts = { ...opts, ...(avoid.length ? { avoidModels: avoid } : {}) };
      const keepUnrated = async (e: JudgeUnratedError): Promise<UnitResult> => {
        const next: JudgeUnrated = { at: new Date().toISOString(), tries: (unrated?.tries ?? 0) + 1, reason: errorText(e) };
        await upsert(repo, key, base, {
          source_hash: hash,
          status: "checking",
          checks: [...ru.checks.filter((x) => x.check !== "coherence"), { check: "coherence", severity: "info", detail: `${UNRATED_STATUS}: оценщик ответил не по формату (попытка ${next.tries})` }],
          scores: { ...ru.scores, judge_unrated: next },
        });
        return { unit: "judge", status: UNRATED_STATUS, more: false, note: errorText(e) };
      };
      // ОТК (docs/v2/QUALITY_OTK.md §3): показ решает попарное сравнение «глава против рассказов
      // по отдельности» — тот же маршрут judge, те же страховки (судья ≠ сборщик, «неверный формат» — не отказ). Проверки
      // кодом к этому шагу уже чистые: судья предпочёл главу или «равно» — глава; предпочёл рассказы — рассказами и
      // пометка человеку (в /admin/chapters такую главу можно «Всё равно показать главой»).
      let p: PairwiseResult;
      try {
        p = await judgePairwise(rec.ai, src, readerText(composedFromRow(ru)), judgeOpts);
      } catch (e) {
        if (!(e instanceof JudgeUnratedError)) throw e;
        return keepUnrated(e);
      }
      const shows = pairwiseShowsChapter(p);
      const polishNext = shows && polishWanted(base);
      await upsert(repo, key, base, {
        source_hash: hash,
        status: shows ? (polishNext ? "checking" : "ready") : "rejected",
        checks: [
          ...ru.checks.filter((x) => x.check !== "coherence" && x.check !== "pairwise"),
          { check: "pairwise", severity: shows ? "info" : "fail", detail: `ОТК, глава против рассказов: ${pairwiseLine(p)}`.slice(0, 500) },
        ],
        scores: { ...withoutUnrated(ru.scores), pairwise: p, models: { ...((ru.scores as { models?: object }).models ?? {}), judge: rec.models.judge }, ...(polishNext ? { polish: polishStart(hash) } : {}) },
      });
      // дальше — как после рубрики: перевод главы и связка; «Слова внукам» идут дальше и рассказами («Наказ внукам»)
      return { unit: "judge", status: shows ? (polishNext ? "checking" : "ready") : "rejected", more: shows || key.block === "legacy", note: `ОТК: ${p.verdict}${polishNext ? " → литературная запись" : ""}` };
    }
    // 4. перевод главы целиком — по языку за заход. Волна 3a: главу, которую человек выпустил в /admin/chapters
    // («Всё равно показать главой»), переводим так же, как готовую.
    if (ru.status === "ready" || isShownChapter(ru)) {
      // 4а. #494: перевод главы ждёт обратного перевода другой моделью — по языку за заход
      const waiting = rows.find((r) => r.lang !== base && r.source_hash === hash && r.status === "checking");
      if (waiting) return await backUnit(repo, baseAi, key, ru, waiting, hash, opts);
      // #495: рассказ по-казахски — русская глава переводом казахской (kk → ru); на остальных языках книги остаются
      // переводы историй. Рассказ по-русски — перевод на каждый язык книги, как было.
      // Л2b-1 (book_any_lang): каждый язык книги, кроме оригинала, — один перевод с оригинала (kk → en, uk → ko…)
      const targets: BookLang[] = translationTargetsOf(loaded);
      // Л2b-1: ручные правки оригинала — переводятся вместе с главой; правка изменилась (manualKey) — переводы заново
      // (ручные абзацы самих переводов не трогаем: их накладывает показ, manual.ts)
      const originEdits = loaded.anyLang ? readManual((await repo.chapterManual(key))[base]) : [];
      const mk = manualKey(originEdits);
      const todo = targets.filter((l) => {
        const row = rows.find((r) => r.lang === l);
        const manualChanged = loaded.anyLang && row && ((row.scores ?? {}) as { manualKey?: unknown }).manualKey !== (mk || undefined);
        // #567: повтор по замечанию обратного перевода считает свои раунды (TRANSLATION_POLICY.paragraphAttempts), не attempts
        return !row || row.source_hash !== hash || manualChanged || (row.status === "translating" && (row.attempts < MAX_TRANSLATE_ATTEMPTS || Boolean(backRetryOf(row))));
      });
      const lang = todo[0];
      // 5–6. уровень книги (волна 3a, §3.7): связка с предыдущей главой, её перевод, связка следующей главы; 8 — «Наказ» (#548)
      if (!lang) {
        // Л3a (#1334, book_any_lang): глава с оригиналом не на русском — связка по строке оригинала и на его языке
        const linked = base === "ru" || (loaded.anyLang && isChapterLang(base)) ? await linkUnit(repo, rec, key, loaded, ru, rows, hash, opts, base) : null;
        const next = linked ?? (await behestUnit(repo, baseAi, key, loaded, ru, hash, opts)) ?? (await alignUnit(repo, db, baseAi, key, loaded, ru, opts));
        if (next) return next;
        await markChecked(repo, key, ru, hash); // #964: делать нечего — запоминаем «проверено при этом источнике»
        return { unit: "—", status: "готово", more: false };
      }
      const prev = rows.find((r) => r.lang === lang && r.source_hash === hash);
      // #494 / #567: повтор по замечанию обратного перевода — у строки есть лучшая попытка (backBest) и замечание (backNote).
      // Замечание по абзацам — заново только эти абзацы (остальное — из лучшей попытки), иначе глава целиком; повтор —
      // следующей моделью маршрута translate (avoidModels: модели прошлых попыток).
      // #633: прошлый раунд не принят — лучшая попытка и замечание прежние, вход повтора тот же, а ключ ai_cache моделей
      // не знает: раунд получал из кэша ответ прошлого раунда и шёл вхолостую. Такой раунд зовём мимо кэша (again.repeat).
      const again = prev ? backRetryOf(prev) : null;
      await upsert(repo, key, lang, { source_hash: hash, status: "translating", attempts: (prev?.attempts ?? 0) + 1, story_order: ru.story_order, ...(again ? { scores: prev!.scores } : {}) });
      const fromKk = base !== "ru";
      const avoid = again && TRANSLATION_POLICY.escalateModel ? again.avoid : [];
      const retryOpts = { ...opts, ...(avoid.length ? { avoidModels: avoid } : {}), ...(again?.repeat ? { noCache: true } : {}) };
      const t = await translateChapter(
        rec.ai,
        {
          lang,
          ...(fromKk ? { from: base } : {}),
          block: key.block,
          chapter: withOriginEdits(composedFromRow(ru), ru, originEdits),
          names: fromKk ? [] : namesFor(lang, loaded.entities),
          required: fromKk ? [] : requiredFor(lang, loaded.entities),
          ...(again
            ? {
                hint: again.note,
                previous: { title: again.best.row.title ?? "", text: again.best.row.text ?? "", captions: again.best.row.captions ?? [], epigraph: again.best.row.epigraph ?? "" },
              }
            : {}),
          // #852: корейская глава не с тем числом абзацев — повтор с явным числом, потом склейка лишнего абзаца без ИИ
          ...(lang === "ko" && !fromKk ? { structureRetry: true } : {}),
        },
        retryOpts,
      );
      // #494: повтор не прошёл правила — остаётся лучшая попытка (она прошла правила); дальше не повторяем
      if (again && !t.ok) {
        await upsert(repo, key, lang, { ...again.best.row, source_hash: hash, status: "ready", scores: { ...again.best.scores, back: again.best.back, backRounds: again.rounds + 1 }, checks: backChecks(again.best.back, again.best.row.checks) });
        return { unit: `translate:${lang}`, status: "повтор не прошёл правила — лучшая попытка", more: true };
      }
      // #494: перевод на корейский / казахский прошёл правила — дальше обратный перевод (статус checking, глава ещё не
      // показывается); русский перевод казахской главы обратным переводом не проверяем — сразу ready
      // Л2b-1: обратный перевод есть только у ru → ko / kk; остальные пары (kk → ru, kk → en, ru → uk…) — сразу ready
      const status = !t.ok ? "failed" : backWanted(base, lang) ? "checking" : "ready";
      await upsert(repo, key, lang, {
        source_hash: hash,
        title: t.title || null,
        text: t.text,
        captions: t.captions,
        epigraph: t.epigraph || null,
        story_order: ru.story_order,
        status,
        error: t.ok ? null : "перевод главы не прошёл проверки — показываем переводы историй",
        checks: [
          ...t.flags.map((f) => ({ check: f.rule, severity: f.severity === "major" ? "fail" : "info", detail: f.detail })),
          ...t.fixed.map((detail) => ({ check: "fixed", severity: "fixed", detail })),
        ].slice(0, 60),
        scores: {
          attempts: t.attempts,
          models: { translate: rec.models.translate },
          ...(fromKk ? { from: base } : {}),
          ...(mk ? { manualKey: mk } : {}),
          ...(again ? { backRounds: again.rounds + 1, backBest: again.best, backNoteUsed: again.note, translateAvoid: [...new Set([...avoid, plainModel(rec.models.translate)].filter(realModel))] } : {}),
          ...(t.retranslated ? { retranslated: t.retranslated } : {}),
        },
      });
      // дальше — обратный перевод этого языка, следующий язык или связка с предыдущей главой (волна 3a)
      return { unit: `translate:${lang}`, status, more: true };
    }
    // #548: глава «Слова внукам» не собрана (читатель видит рассказы) — «Наказ» всё равно переводим: фразы — из историй
    if (key.block === "legacy" && ru.status === "rejected") {
      const b = await behestUnit(repo, baseAi, key, loaded, ru, hash, opts);
      if (b) return b;
    }
    await markChecked(repo, key, ru, hash); // #964
    return { unit: "—", status: ru.status, more: false };
  } catch (e) {
    if (e instanceof AiUnavailableError) return { unit: "—", status: "ИИ недоступен — повторит таймер", more: false, note: errorText(e) };
    throw e;
  }
}

/** Модель без пометки кэша — для avoidModels (проверяет не та модель, что делала). */
const plainModel = (m: string | undefined) => (m ?? "").replace(" (кэш)", "").trim();
const realModel = (m: string) => Boolean(m) && m !== "cache" && m !== "mock";

/** #494: попытка перевода — её текст и результат обратного перевода (лучшая на сейчас — остаётся, если повтор хуже). */
interface BackFirst {
  row: Pick<BookChapter, "title" | "text" | "captions" | "epigraph" | "checks">;
  scores: Record<string, unknown>;
  back: StoredBack;
}

/** Служебные поля повтора — не тащим их внутрь сохранённой попытки (иначе попытки вкладываются друг в друга). */
const SCRATCH = ["backBest", "backFirst", "backNote", "backNoteUsed", "backRetried"] as const;
const cleanScores = (s: Record<string, unknown> | null | undefined) => Object.fromEntries(Object.entries(s ?? {}).filter(([k]) => !(SCRATCH as readonly string[]).includes(k)));

/** Сколько раундов повтора по обратному переводу уже было (старые строки — backRetried) и лучшая попытка. */
// ---------------- литературная запись (чат D, #850) ----------------

/** Судья фактов не ответил столько раз — остаётся исходная глава (таймер больше не повторяет). */
const POLISH_JUDGE_TRIES = 3;

const polishStart = (hash: string): StoredPolish => ({ stage: "polish", hash });

/** Литературная запись — только у русской главы (рассказ по-казахски — потом, отдельной issue). */
const polishWanted = (base: BookLang) => base === "ru";

/**
 * Один заход литературной записи. Этапы — отдельными заходами (лимит функции 60 с): модель + код → судья фактов → итог.
 * Пока запись не решена, глава в статусе checking (семья видит рассказы, как во время оценки); таймер повторяет зависший
 * заход (ASSEMBLE_STALE_MS). Итог всегда — ready: применена запись или осталась исходная глава.
 */
async function polishUnit(repo: BookRepo, rec: ReturnType<typeof recordModels>, key: ChapterKey, loaded: Loaded, ru: BookChapter, hash: string, p: StoredPolish, opts: { familyId: string; deadline?: number }): Promise<UnitResult> {
  const chapter = composedFromRow(ru);
  const finish = async (applied: boolean, issues: PolishIssue[], extra: Partial<StoredPolish>, patch: Partial<BookChapter> = {}): Promise<UnitResult> => {
    const detail = applied
      ? `Литературная запись применена (длина ${Math.round((extra.lengthRatio ?? p.lengthRatio ?? 1) * 100)} % исходной; исходная глава хранится)`
      : `Литературная запись не применена — исходная глава: ${polishReasons(issues) || "причина не названа"}`;
    const stored: StoredPolish = { ...p, ...extra, stage: "done", hash, applied, issues };
    delete stored.candidate;
    // W2: запись вернула слова рассказа там, где сборщик их исказил, — отдельной строкой отчёта
    const fixed = applied ? restoredReport(stored.restored) : "";
    await upsert(repo, key, ru.lang, {
      ...patch,
      source_hash: hash,
      status: "ready",
      checks: [...ru.checks.filter((c) => c.check !== "polish"), { check: "polish", severity: "info", detail: detail.slice(0, 500) }, ...(fixed ? [{ check: "polish", severity: "info", detail: fixed }] : [])],
      scores: { ...ru.scores, polish: stored },
    });
    return { unit: "polish", status: "ready", more: true, note: applied ? "литературная запись" : `исходная глава: ${polishReasons(issues).slice(0, 160)}` };
  };
  // не прошло — ОДИН повтор записи с замечанием (как у сборки главы), отдельным заходом
  const attempt = p.attempt ?? 1;
  const retry = async (issues: PolishIssue[], extra: Partial<StoredPolish>): Promise<UnitResult> => {
    const next: StoredPolish = { ...p, ...extra, stage: "polish", attempt: attempt + 1, note: polishRetryNote(issues), issues };
    delete next.candidate;
    await upsert(repo, key, ru.lang, { source_hash: hash, status: "checking", scores: { ...ru.scores, polish: next } });
    return { unit: "polish", status: "checking", more: true, note: `повтор записи с замечанием: ${polishReasons(issues).slice(0, 160)}` };
  };
  try {
    if (p.stage === "polish") {
      const d = await polishDraft(rec.ai, loaded.src, chapter, opts, p.note);
      const models = { polish: d.model || rec.models.polish };
      if (d.issues.length || !d.polished) return attempt < POLISH_ATTEMPTS ? await retry(d.issues, { lengthRatio: d.lengthRatio, models }) : await finish(false, d.issues, { lengthRatio: d.lengthRatio, models });
      await upsert(repo, key, ru.lang, { source_hash: hash, status: "checking", scores: { ...ru.scores, polish: { ...p, stage: "judge", candidate: readerText(d.polished), lengthRatio: d.lengthRatio, models } satisfies StoredPolish } });
      return { unit: "polish", status: "checking", more: true, note: "запись прошла проверки кодом — судья фактов" };
    }
    // этап judge: судья фактов — другая модель (не та, что редактировала)
    const candidate = p.candidate ?? "";
    const polished = parseBody(candidate, chapter.captions);
    // проверки кодом ещё раз (дёшево): строка могла измениться руками
    // W2: опора фактов — и исходные рассказы главы (истории раздела + перенесённые куски), не только собранная глава
    const told = storyTexts(loaded.src);
    const again = checkPolish(chapter, polished, { familyWords: familyVocabulary(loaded.src), extraNames: polishInput(loaded.src, chapter).spellings ?? [], stories: told });
    if (!candidate || again.issues.length) return await finish(false, again.issues.length ? again.issues : [{ rule: "empty", detail: "нет кандидата записи" }], {});
    const avoid = p.models?.polish && !/^(cache|mock)$/.test(cleanModel(p.models.polish)) ? [cleanModel(p.models.polish)] : [];
    let facts: Awaited<ReturnType<typeof judgePolishFacts>>;
    try {
      facts = await judgePolishFacts(rec.ai, key.block, readerText(chapter), candidate, { ...opts, ...(avoid.length ? { avoidModels: avoid } : {}) }, told);
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      const tries = (p.judgeTries ?? 0) + 1;
      if (tries >= POLISH_JUDGE_TRIES) return await finish(false, [{ rule: "judge", detail: `судья фактов не ответил ${tries} раза: ${errorText(e)}` }], { judgeTries: tries });
      await upsert(repo, key, ru.lang, { source_hash: hash, status: "checking", scores: { ...ru.scores, polish: { ...p, judgeTries: tries } } });
      return { unit: "polish", status: "ИИ недоступен — повторит таймер", more: false, note: errorText(e) };
    }
    const issues = factIssues(facts);
    const models = { ...p.models, judge: facts.model || rec.models.judge };
    const restored = [...again.restored, ...(facts.restored ?? [])];
    const stored = { facts: { issues: facts.issues, comment: facts.comment, model: facts.model, ...(facts.restored?.length ? { restored: facts.restored } : {}) }, models, ...(restored.length ? { restored } : {}) };
    if (issues.length) return attempt < POLISH_ATTEMPTS ? await retry(issues, stored) : await finish(false, issues, stored);
    // применяем: текст и подзаголовки строки — записи; исходная глава — в scores.polish.source (откат и сравнение)
    return await finish(true, [], { ...stored, source: { text: ru.text, captions: ru.captions ?? [] } }, { text: polished.text, captions: polished.captions });
  } catch (e) {
    if (!(e instanceof AiUnavailableError)) throw e;
    // модель записи недоступна — таймер повторит; после POLISH_JUDGE_TRIES неудач — исходная глава (не держим главу)
    const tries = (p.polishTries ?? 0) + 1;
    if (tries >= POLISH_JUDGE_TRIES) return await finish(false, [{ rule: "empty", detail: `модель записи не ответила ${tries} раза: ${errorText(e)}` }], { polishTries: tries });
    await upsert(repo, key, ru.lang, { source_hash: hash, status: "checking", scores: { ...ru.scores, polish: { ...p, polishTries: tries } } });
    return { unit: "polish", status: "ИИ недоступен — повторит таймер", more: false, note: errorText(e) };
  }
}

/** Откат литературной записи (человек в /admin/chapters или скрипт): строка главы — снова исходная глава. */
export function unpolishPatch(row: Pick<BookChapter, "scores" | "checks">): Partial<BookChapter> | null {
  const p = readPolish(row.scores);
  if (!p?.applied || !p.source) return null;
  return {
    text: p.source.text,
    captions: p.source.captions,
    checks: [...row.checks.filter((c) => c.check !== "polish"), { check: "polish", severity: "info", detail: "Литературная запись снята — показана исходная глава" }],
    scores: { ...row.scores, polish: { ...p, applied: false } },
  };
}

function backState(row: BookChapter): { rounds: number; best: BackFirst | null } {
  const s = (row.scores ?? {}) as { backRounds?: unknown; backRetried?: unknown; backBest?: unknown; backFirst?: unknown };
  const rounds = typeof s.backRounds === "number" ? s.backRounds : s.backRetried ? 1 : 0;
  const raw = (s.backBest ?? s.backFirst) as BackFirst | undefined;
  const best = raw && typeof raw === "object" && raw.row && readBack({ back: raw.back }) ? { ...raw, back: readBack({ back: raw.back })! } : null;
  return { rounds, best };
}

/**
 * Строка ждёт повтора перевода по замечанию обратного перевода (сделал backUnit): замечание, лучшая попытка, модели прошлых попыток.
 * `repeat` (#633): прошлый раунд шёл с тем же замечанием (scores.backNoteUsed) — он не принят, лучшая попытка прежняя,
 * вход повтора тот же. Такой раунд — мимо кэша: иначе вместо перевода следующей моделью вернётся ответ прошлого раунда.
 */
function backRetryOf(row: BookChapter): { note: string; best: BackFirst; rounds: number; avoid: string[]; repeat: boolean } | null {
  const s = (row.scores ?? {}) as { backNote?: unknown; backNoteUsed?: unknown; models?: { translate?: string }; translateAvoid?: unknown };
  const { rounds, best } = backState(row);
  if (row.status !== "translating" || typeof s.backNote !== "string" || !best || rounds >= TRANSLATION_POLICY.paragraphAttempts) return null;
  const prior = Array.isArray(s.translateAvoid) ? s.translateAvoid.filter((m): m is string => typeof m === "string") : [];
  const last = plainModel(s.models?.translate);
  return { note: s.backNote, best, rounds, avoid: [...new Set([...prior, ...(realModel(last) ? [last] : [])])], repeat: rounds >= 1 && s.backNoteUsed === s.backNote };
}

const backChecks = (back: StoredBack, checks: BookChapter["checks"]) =>
  [
    ...(checks ?? []).filter((c) => c.check !== "back" && c.check !== "back:disputed"),
    ...back.major.map((f) => ({ check: "back", severity: "review", detail: `${f.issue}${f.fragment ? ` («${f.fragment}»)` : ""}`.slice(0, 300) })),
    ...(back.disputed ?? []).map((f) => ({ check: "back:disputed", severity: "info", detail: `спорно: ${f.issue}${f.fragment ? ` («${f.fragment}»)` : ""}`.slice(0, 300) })),
  ].slice(0, 60);

/**
 * #494 / #567: обратный перевод главы целиком другой моделью. Строка перевода в статусе checking → ready. major
 * засчитывается, только если его подтвердил второй взгляд оценщика (иначе «спорно»). Остался major или смысл ≤ порога —
 * повтор (до TRANSLATION_POLICY.paragraphAttempts раундов): только абзацы с замечаниями, место не нашли — глава
 * целиком; каждый раз следующей моделью маршрута translate; строка → translating, перевод сделает следующий шаг, потом
 * обратный перевод ещё раз. Остаётся лучшая попытка. Не помогло — пометка «проверить перевод» (scores.back.review; в
 * checks — что именно), перевод главой на этом языке не показывается (translationHeld; человек может выпустить его в
 * /admin/chapters). ИИ недоступен — попытку повторит таймер; после MAX_BACK_ATTEMPTS перевод показывается без проверки
 * (scores.back.error).
 */
async function backUnit(repo: BookRepo, ai: Ai, key: ChapterKey, ru: BookChapter, tr: BookChapter, hash: string, opts: { familyId: string; deadline?: number }): Promise<UnitResult> {
  const lang = tr.lang as Exclude<BookLang, "ru">;
  const scores = (tr.scores ?? {}) as { models?: { translate?: string }; backAttempts?: number };
  const translator = plainModel(scores.models?.translate);
  const tries = (scores.backAttempts ?? 0) + 1;
  try {
    const b = await backTranslateChapter(
      ai,
      { id: key.block, lang, textRu: readerText(composedFromRow(ru)), text: tr.text ?? "", quote: tr.epigraph ?? "", confirm: TRANSLATION_POLICY.confirmMajor },
      { ...opts, ...(realModel(translator) ? { avoidModels: [translator] } : {}) },
    );
    const stored = storedBack(b);
    const { rounds, best: prevBest } = backState(tr);
    const cur: BackFirst = { row: { title: tr.title, text: tr.text, captions: tr.captions, epigraph: tr.epigraph, checks: tr.checks }, scores: cleanScores(tr.scores), back: stored };
    const best = prevBest && backWeight(prevBest.back) < backWeight(stored) ? prevBest : cur;
    // остался major или смысл ≤ порога — ещё раунд повтора (абзацы или глава), если раунды не кончились
    const note = best.back.review && rounds < TRANSLATION_POLICY.paragraphAttempts ? backNote(best.back) : null;
    if (note) {
      await upsert(repo, key, lang, { source_hash: hash, status: "translating", scores: { ...tr.scores, backAttempts: tries, back: stored, backNote: note, backBest: best, backRounds: rounds } });
      return { unit: `back:${lang}`, status: `повтор перевода с замечанием (раунд ${rounds + 1})`, more: true, note: `смысл ${b.meaning ?? "—"}, major ${b.major.length}, спорно ${b.disputed.length}` };
    }
    const final = { ...cleanScores(best.scores), back: best.back, backRounds: rounds, backAttempts: tries };
    await upsert(repo, key, lang, { ...(best === cur ? {} : best.row), source_hash: hash, status: "ready", scores: final, checks: backChecks(best.back, best.row.checks) });
    return {
      unit: `back:${lang}`,
      status: `${best === cur ? "ready" : "ready — лучшая из попыток"}${best.back.review ? " — проверить перевод, главой не показываем" : ""}`,
      more: true,
      note: `смысл ${best.back.meaning ?? "—"}, major ${best.back.major.length}, спорно ${(best.back.disputed ?? []).length}`,
    };
  } catch (e) {
    if (!(e instanceof AiUnavailableError)) throw e;
    if (tries >= MAX_BACK_ATTEMPTS) {
      await upsert(repo, key, lang, { source_hash: hash, status: "ready", scores: { ...tr.scores, backAttempts: tries, back: { meaning: null, major: [], minor: 0, review: false, model: "", error: errorText(e) } } });
      return { unit: `back:${lang}`, status: "ready — без обратного перевода", more: true, note: errorText(e) };
    }
    await upsert(repo, key, lang, { source_hash: hash, scores: { ...tr.scores, backAttempts: tries } });
    return { unit: `back:${lang}`, status: "ИИ недоступен — повторит таймер", more: false, note: errorText(e) };
  }
}

/**
 * #548: «Наказ внукам» на языках книги — только раздел «Слова внукам». Фразы — дословно из историй раздела на языке
 * рассказа (legacyBehest), перевод — переводом главы с проверками (имена по словарю, обратный перевод): по языку за
 * заход. Результат — в scores.behest главной строки (её пересборка сбрасывает и перевод). Фраза без годного перевода
 * остаётся только на языке рассказа. null — делать нечего. Сбой перевода главу не роняет: «Наказ» остаётся как был.
 */
async function behestUnit(repo: BookRepo, ai: Ai, key: ChapterKey, loaded: Loaded, main: BookChapter, hash: string, opts: { familyId: string; deadline?: number }): Promise<UnitResult | null> {
  if (key.block !== "legacy") return null;
  try {
    const origin = loaded.origin;
    const targets: BookLang[] = translationTargetsOf(loaded);
    if (!targets.length) return null;
    // порядок — как в книге: порядок главы, потом остальные истории раздела по времени записи
    const order = main.story_order ?? [];
    const byId = new Map(loaded.src.stories.map((s) => [s.id, s]));
    const ordered = [...order.map((id) => byId.get(id)).filter((s): s is SourceStory => Boolean(s)), ...orderStories(loaded.src.stories).filter((s) => !order.includes(s.id))];
    // Л2b-2 (флаг book_any_lang): обращение к внукам узнаём по правилам языка рассказа; без флага — как раньше
    const phrases = legacyBehest(ordered.map((s) => ({ id: s.id, text: s.text, quote: s.quote || null })), undefined, loaded.anyLang && isChapterLang(origin) ? origin : "ru");
    const want = sha256(stableStringify({ v: BEHEST_TR_VERSION, origin, targets, phrases: phrases.map((p) => p.text) })).slice(0, 16);
    const stored = readBehest(main.scores);
    const current: StoredBehest = stored?.hash === want ? stored : { hash: want, origin, langs: [], phrases: phrases.map((p) => ({ text: p.text, storyId: p.storyId, tr: {} })) };
    if (!phrases.length) {
      if (!stored || stored.hash === want) return null;
      await upsert(repo, key, main.lang, { source_hash: hash, scores: { ...main.scores, behest: current } });
      return { unit: "behest", status: "фраз «Наказа» нет", more: false };
    }
    const lang = targets.find((l) => !current.langs.includes(l));
    if (!lang) return null;
    const fromKk = origin !== "ru";
    const t = await translateBehest(
      ai,
      {
        phrases: current.phrases.map((p) => p.text),
        from: origin,
        lang,
        names: fromKk ? [] : namesFor(lang, loaded.entities),
        required: fromKk ? [] : requiredFor(lang, loaded.entities),
      },
      opts,
    );
    const next: StoredBehest = {
      ...current,
      langs: [...current.langs, lang],
      phrases: current.phrases.map((p, i) => ({ ...p, tr: t.texts[i] ? { ...p.tr, [lang]: t.texts[i]! } : p.tr })),
    };
    await upsert(repo, key, main.lang, { source_hash: hash, scores: { ...main.scores, behest: next } });
    const done = t.texts.filter(Boolean).length;
    return { unit: `behest:${lang}`, status: `«Наказ»: переведено ${done} из ${phrases.length}`, more: true, ...(t.reasons.length ? { note: t.reasons.join("; ").slice(0, 200) } : {}) };
  } catch (e) {
    if (e instanceof AiUnavailableError) return { unit: "behest", status: "ИИ недоступен — «Наказ» пока только на языке рассказа", more: false, note: errorText(e) };
    console.warn(`[assemble] ${key.familyId.slice(0, 8)}/${key.block}: «Наказ» — ${errorText(e)}`);
    return null;
  }
}

/**
 * #677 C.5 (флаг multi_topic, вторая очередь): секунды пришедших в главу кусков — фоном, когда глава уже готова. По
 * одной чужой истории за заход: качаем аудио записи (основной ответ или уточнение), шаг align (whisper-1, метки слов;
 * ответ кэшируется по аудио — повтор бесплатно), секунды куска — pieceSeconds. Пишем в scores.fragments.in главы
 * (не в stories: правка строки истории сдвигает её updated_at, и таймер пересобирал бы главы по кругу).
 * Не нашли надёжно / нет файла — секунды null: плеер играет весь рассказ. null — делать нечего.
 */
async function alignUnit(repo: BookRepo, db: SupabaseClient, ai: Ai, key: ChapterKey, loaded: Loaded, main: BookChapter, opts: { familyId: string; deadline?: number }): Promise<UnitResult | null> {
  const stored = (main.scores as { fragments?: { in?: (MovedPiece & { seconds?: unknown })[] } } | null)?.fragments;
  const todo = (stored?.in ?? []).findIndex((p) => p.spans?.length && !Array.isArray(p.seconds));
  if (!stored || todo < 0) return null;
  const piece = stored.in![todo]!;
  let seconds: PieceSeconds[] = [];
  let note = "";
  try {
    const { top, kids } = await repo.storyWithKids(piece.storyId);
    const story = top[0];
    if (!story) throw new Error("исходного рассказа нет");
    // ответы — как у сборщика (answersOf): основной, потом ответы на уточнения; у каждого — своя запись
    const children = kids.filter((c) => c.audio_url && c.status !== "skipped");
    const sources = [
      { text: story.transcript ?? "", audio: story.audio_url, duration: story.duration_sec, parts: audioPartsOf(story) },
      ...(story.followups ?? []).map((f) => {
        const c = children.find((x) => (x.transcript ?? "").trim() === (f.answer ?? "").trim());
        return { text: f.answer ?? "", audio: c?.audio_url ?? null, duration: c?.duration_sec ?? null, parts: c ? audioPartsOf(c) : null };
      }),
    ]
      .map((x) => ({ ...x, text: x.text.trim() }))
      .filter((x) => x.text);
    const words = async (audioUrl: string, duration: number | null | undefined): Promise<TimedWord[]> => {
      const audio = await downloadAudio(db, audioUrl);
      const out = await ai.run("align", { audioBase64: audio.base64, mimeType: audio.mimeType, durationSec: Math.min(1200, Math.max(1, Number(duration) || 60)) }, opts);
      return out.words;
    };
    for (const span of piece.spans!) {
      const src = sources[span.index];
      if (!src?.audio) {
        seconds.push(null);
        continue;
      }
      if (src.parts) {
        // #691 (флаг long_record): запись частями — метки слов по файлу каждой задетой части, секунды — с номером части
        const parts = src.parts;
        const slices = spanParts(src.text, span, parts.map((p) => p.transcript ?? ""));
        const timed = new Map<number, TimedWord[]>();
        for (const sl of slices) timed.set(sl.part, await words(parts[sl.part]!.audio_url, parts[sl.part]!.duration_sec));
        const found = partSeconds(slices, (i) => timed.get(i) ?? [], (i) => (parts[i]!.duration_sec != null ? Number(parts[i]!.duration_sec) : null));
        if (found) for (const f of found) seconds.push({ index: span.index, audio: parts[f.part]!.audio_url, startSec: f.startSec, endSec: f.endSec, part: f.part });
        else seconds.push(null);
        continue;
      }
      const sec = pieceSeconds(src.text, span, await words(src.audio, src.duration));
      seconds.push(sec ? { index: span.index, audio: src.audio, ...sec } : null);
    }
  } catch (e) {
    if (e instanceof AiUnavailableError) return { unit: "align", status: "ИИ недоступен — секунды куска повторит таймер", more: false, note: errorText(e) };
    // файла нет / битый — без секунд: плеер играет весь рассказ, заново не пробуем
    note = errorText(e);
    seconds = piece.spans!.map(() => null);
  }
  const next = { ...stored, in: stored.in!.map((p, i) => (i === todo ? { ...p, seconds } : p)) };
  // 1D: source_hash обязателен — upsert проверяет NOT NULL у строки вставки до ON CONFLICT; без него запись секунд падала
  // («null value in column source_hash»), шаг align повторялся каждым заходом, а отметка chapter_refresh не закрывалась
  await upsert(repo, key, main.lang, { source_hash: main.source_hash, scores: { ...main.scores, fragments: next } });
  const found = seconds.filter(Boolean).length;
  return { unit: "align", status: `секунды куска: ${found} из ${seconds.length}`, more: true, ...(note ? { note } : {}) };
}

/** Аудио из бакета audio (или по ссылке) → base64 и тип. */
async function downloadAudio(db: SupabaseClient, url: string): Promise<{ base64: string; mimeType: string }> {
  let bytes: Uint8Array;
  let type: string;
  if (/^https?:\/\//i.test(url)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`аудио по ссылке: HTTP ${res.status}`);
    const blob = await res.blob();
    bytes = new Uint8Array(await blob.arrayBuffer());
    type = blob.type;
  } else {
    const path = url.replace(/^\/+/, "").replace(new RegExp(`^${BUCKETS.audio}/`), "");
    const file = await getBytes(getObjectStore(db), BUCKETS.audio, path).catch((e: unknown) => {
      throw new Error(`аудио из хранилища: ${e instanceof Error ? e.message : String(e)}`);
    });
    if (!file) throw new Error("аудио из хранилища: файл не найден");
    ({ bytes, contentType: type } = file);
  }
  if (!bytes.length) throw new Error("аудиофайл пустой");
  return { base64: Buffer.from(bytes).toString("base64"), mimeType: audioMimeOf(type, url) };
}

/**
 * Волна 3a (§3.7): шаги уровня книги для главы, у которой всё остальное готово. По одному за заход:
 *   5. связка с предыдущей главой — если перед этой главой стоит глава (показывается главой) и связка сделана не с этих
 *      двух сборок: шаг ИИ assemble с полем link (prompts/assemble.link.md), проверка кодом, один повтор; не прошла —
 *      глава без связки (link = null, причина — в scores.link). Перед главой рассказы или она первая — связки нет;
 *   6. перевод связки на язык каждого готового перевода главы (тем же переводом главы, с теми же проверками);
 *   7. связка СЛЕДУЮЩЕЙ главы зависит от этой: если она устарела — вернуть её ключ (also), шаг сделает её функция.
 * null — делать нечего. Сбой записи (колонок ещё нет — миграция не применена) главу не роняет: она остаётся без связки.
 */
async function linkUnit(
  repo: BookRepo,
  rec: ReturnType<typeof recordModels>,
  key: ChapterKey,
  loaded: Loaded,
  ru: BookChapter,
  rows: BookChapter[],
  hash: string,
  opts: { familyId: string; deadline?: number },
  /** Л3a (#1334): язык строки, по которой строится связка (оригинал главы); ru — как всегда */
  base: BookLang = "ru",
): Promise<UnitResult | null> {
  try {
    // Л3a (#1334): соседние главы — строки того же языка (оригинал этой главы); у соседа с другим оригиналом это его перевод
    const ruRows =
      base === "ru"
        ? await repo.tellerRuChapters(key.familyId, key.storytellerId)
        : (await repo.chapterRows(key.familyId)).filter((r) => r.storyteller_id === key.storytellerId && r.lang === base);
    const linkLang = base !== "ru" && isChapterLang(base) ? (base as Exclude<ChapterLang, "ru">) : null;
    const prev = linkable(key.block) ? previousChapter(key.block, ruRows, ORDER) : null;
    const want = prev && isShownChapter(prev) && prev.text?.trim() && ru.text?.trim() ? linkHash(prev.source_hash, hash, prev.block) : NO_LINK;

    // 5. связка этой главы
    if ((ru.link_hash ?? null) !== want) {
      // #656: пробел «связку не на чем строить» живёт в gaps главы, пока связка не построена
      const gapsWith = (gap: LinkGap | null) => ({ gaps: [...(ru.gaps ?? []).filter((g) => !isLinkGap(g)), ...(gap ? [gap as unknown as BookChapter["gaps"][number]] : [])] });
      if (want === NO_LINK || !prev) {
        await upsert(repo, key, base, { source_hash: hash, link: null, link_hash: NO_LINK, ...gapsWith(null) });
        return { unit: "link", status: "связки нет — перед главой нет главы", more: true };
      }
      const before = await loadSource(repo, { ...key, block: prev.block });
      const made = await makeLink(
        rec.ai,
        { src: loaded.src, chapterText: ru.text ?? "", previousBlock: prev.block, previousText: prev.text ?? "", ...(linkLang ? { lang: linkLang } : {}) },
        {
          // слова рассказчика в двух главах: истории, ответы и сами тексты глав
          sources: [narratorWords(loaded.src), before ? narratorWords(before.src) : "", prev.text ?? "", ru.text ?? ""].join("\n\n"),
          chapterText: ru.text ?? "",
          titles: [chapterTitle(key.block), chapterTitle(prev.block)],
          gender: loaded.src.gender,
          // Q3 (#1162, флаг assembler_q1): строже — повтор начала главы, голос ведущего, только сочетания рассказчика
          ...(loaded.src.q1 ? { q1: true } : {}),
          // Л3a (#1334): проверка по правилам языка связки
          ...(linkLang ? { lang: linkLang } : {}),
        },
        opts,
      );
      const first = spineFor(loaded.src.packs, key.block).find((i) => i.level === "must") ?? null;
      const gap = made.link ? null : linkGap({ block: key.block, previous: prev.block, reasons: made.reasons, firstItem: first });
      await upsert(repo, key, base, {
        source_hash: hash,
        link: made.link,
        link_hash: want,
        scores: { ...ru.scores, link: { ok: Boolean(made.link), reasons: made.reasons.slice(0, 6), attempts: made.attempts, previous: prev.block, model: rec.models.assemble } },
        ...gapsWith(gap),
      });
      return { unit: "link", status: made.link ? "связка готова" : "без связки — не прошла проверки", more: true };
    }

    // 6. перевод связки — по языку за заход; связки нет — у переводов её тоже нет
    const link = want !== NO_LINK && ru.link?.trim() ? ru.link.trim() : null;
    for (const tr of rows) {
      if (tr.lang === base || tr.status !== "ready" || tr.source_hash !== hash) continue;
      const target = link ? want : NO_LINK;
      if ((tr.link_hash ?? null) === target) continue;
      if (!link) {
        await upsert(repo, key, tr.lang, { source_hash: hash, link: null, link_hash: NO_LINK });
        continue;
      }
      const lang = tr.lang as BookLang;
      const t = await translateChapter(
        rec.ai,
        {
          lang,
          ...(base !== "ru" ? { from: base } : {}),
          block: key.block,
          chapter: { paragraphs: [{ text: link, ladder: false, stories: [] }], captions: [], epigraph: "", subtitle: "" },
          names: base !== "ru" ? [] : namesFor(lang as Exclude<BookLang, "ru">, loaded.entities),
          required: base !== "ru" ? [] : requiredFor(lang as Exclude<BookLang, "ru">, loaded.entities),
        },
        opts,
      );
      const text = t.ok ? t.text.replace(/\s+/g, " ").trim() : "";
      await upsert(repo, key, lang, { source_hash: hash, link: text || null, link_hash: want });
      return { unit: `link:${lang}`, status: text ? "связка переведена" : "связка не переведена — перевод главы без неё", more: true };
    }

    // 7. связка следующей главы сделана с прежней сборки этой главы (или её ещё нет) — пусть пересоберёт
    const next = nextChapter(key.block, ruRows, ORDER);
    if (next && linkable(next.block) && isShownChapter(next) && next.text?.trim()) {
      const expect = isShownChapter(ru) && ru.text?.trim() ? linkHash(hash, next.source_hash, key.block) : NO_LINK;
      if ((next.link_hash ?? null) !== expect) return { unit: "—", status: "готово", more: false, also: { ...key, block: next.block } };
    }
    return null;
  } catch (e) {
    if (e instanceof AiUnavailableError) throw e;
    console.warn(`[assemble] ${key.familyId.slice(0, 8)}/${key.block}: связка — ${errorText(e)}`);
    return null;
  }
}

/**
 * #677: разделы, связанные кусками с недавно изменёнными рассказами. Для рассказчиков из newest читаем рассказы с разметкой: рассказ с куском в раздел T изменился → T «изменился» тогда же; в разделе T изменился
 * рассказ → раздел рассказа с куском в T «изменился» тогда же. Колонки touched ещё нет / ошибка — ничего не добавляем.
 */
async function addFragmentNeighbours(repo: BookRepo, newest: Map<string, { key: ChapterKey; at: string }>, now: number, labs: ReadonlyMap<string, readonly string[]> = new Map()): Promise<void> {
  const tellers = [...new Set([...newest.values()].map((v) => v.key.storytellerId))];
  if (!tellers.length) return;
  try {
    const rows = await byParts(tellers, TELLERS_PER_TOUCHED, (p) => repo.touchedStories(p));
    const keyOf = (k: ChapterKey) => `${k.familyId}|${k.storytellerId}|${k.block}`;
    // Раздел будим, если у него есть глава или свежие рассказы — либо (#735) раскладка уже унесла в него кусок: у
    // главы-источника он записан в scores.fragments.out. Раздел без своих рассказов кусок принимает (глава из одних
    // кусков), но будить его по одной разметке нельзя: кусок мог остаться на месте, и раздел занимал бы место в заходе
    // таймера впустую (их не больше ASSEMBLE_MAX_PER_RUN).
    const chapters = await byParts(tellers, IDS_PER_QUERY, (p) => repo.tellerChapterScores(p));
    const hasChapter = new Set(chapters.map((c) => keyOf({ familyId: c.family_id, storytellerId: c.storyteller_id, block: c.block })));
    const expects = new Set(
      chapters.flatMap((c) => {
        const out = (c.scores as { fragments?: { out?: unknown } } | null)?.fragments?.out;
        return Array.isArray(out) ? out.map((p) => keyOf({ familyId: c.family_id, storytellerId: c.storyteller_id, block: (p as { block: LifeBlock }).block })) : [];
      }),
    );
    const since = new Date(now - ASSEMBLE_WINDOW_MS).toISOString();
    const bump = (k: ChapterKey, at: string) => {
      const was = newest.get(keyOf(k));
      if (!was || was.at < at) newest.set(keyOf(k), { key: k, at });
    };
    const snapshot = new Map([...newest].map(([id, v]) => [id, v.at]));
    for (const r of rows) {
      if (!r.block) continue;
      const home = { familyId: r.family_id, storytellerId: r.storyteller_id, block: r.block };
      const targets = [...new Set(readTouched(r.touched).map((t) => SPINE.find((i) => i.id === t.item)?.block).filter((b): b is LifeBlock => Boolean(b) && b !== r.block))];
      for (const block of targets) {
        const target = { ...home, block };
        if (r.updated_at > since && (hasChapter.has(keyOf(target)) || snapshot.has(keyOf(target)) || expects.has(keyOf(target)))) bump(target, r.updated_at);
        const changed = snapshot.get(keyOf(target));
        if (changed) bump(home, changed);
      }
    }
    // Q2 (#1142, флаг assembler_q1): рассказ, перенесённый по субъекту, разметки touched не имеет — rows его не видит. Раздел-получатель
    // берём из scores.fragments.out главы-источника (раскладка записала туда блок получателя) и будим тогда же, когда
    // изменился раздел-источник: так же, как раздел куска. Источник пересобирается по своему рассказу (он в его разделе).
    for (const c of chapters) {
      const out = (c.scores as { fragments?: { out?: unknown } } | null)?.fragments?.out;
      if (!Array.isArray(out)) continue;
      const home = { familyId: c.family_id, storytellerId: c.storyteller_id, block: c.block };
      const changed = snapshot.get(keyOf(home));
      if (!changed || !flag("assembler_q1", { familyId: c.family_id, labs: labs.get(c.family_id) ?? [] })) continue;
      for (const p of out) {
        const block = (p as { block?: LifeBlock }).block;
        if (block && block !== c.block && (LIFE_BLOCKS as readonly string[]).includes(block)) bump({ ...home, block }, changed);
      }
    }
  } catch {
    // разметка не прочиталась — разделы соберутся по своим историям
  }
}

/** В1b: разделы, вошедшие в главу другого раздела (версия семьи), — к «голове» главы; время — последнее изменение группы. */
function foldDue(newest: Map<string, { key: ChapterKey; at: string }>, profiles: ReadonlyMap<string, EditionProfile>, keyOf: (k: ChapterKey) => string): void {
  for (const [id, v] of [...newest]) {
    const head = headOf(profiles.get(v.key.familyId), v.key.block);
    if (head === v.key.block) continue;
    newest.delete(id);
    const k = { ...v.key, block: head };
    const was = newest.get(keyOf(k));
    if (!was || was.at < v.at) newest.set(keyOf(k), { key: k, at: v.at });
  }
}

/** Разделы, которым пора сделать шаг: главы в работе (шаг завис) и разделы с готовой историей, отлежавшейся ASSEMBLE_DELAY_MS. */
/**
 * Раздел, которому пора, и с какого изменения (А2б, только для идемпотентности таймера в lib/jobs): время последнего
 * изменения, из-за которого раздел попал в список — готовой истории (своей или с куском, #677) или шага главы. Логика
 * отбора не меняется; старый путь (dueChapters, kick) получает ключи без since.
 */
export type DueChapter = ChapterKey & { since?: string };

export async function dueChapters(db: SupabaseClient, now = Date.now()): Promise<ChapterKey[]> {
  return (await dueChapterStamps(db, now)).map(({ familyId, storytellerId, block }) => ({ familyId, storytellerId, block }));
}

/** То же, что dueChapters, но с since у каждого раздела (А2б: ключ идемпотентности таймера в очереди jobs). */
export async function dueChapterStamps(db: SupabaseClient, now = Date.now()): Promise<DueChapter[]> {
  const { due, room } = await dueChapterPlan(db, now);
  return due.slice(0, room);
}

const bySince = (a: DueChapter, b: DueChapter) => (a.since ?? "").localeCompare(b.since ?? "");

/**
 * Очерёдность разделов (П3 № 10). Каждые четыре места: два — шагам, которые зависли (дольше всех ждущие первыми), одно — самой
 * старой истории, одно — самой свежей; группа кончилась — место у остальных. Поэтому при любом числе мест движутся все:
 * старые главы не выпадают из окна 48 часов, новая семья не ждёт весь хвост, застрявшие разделы не держат очередь.
 */
export function dueOrder(stuck: readonly DueChapter[], fresh: readonly DueChapter[]): DueChapter[] {
  const a = [...stuck].sort(bySince);
  const b = [...fresh].sort(bySince);
  const out: DueChapter[] = [];
  while (a.length || b.length) {
    out.push(...a.splice(0, 2), ...b.splice(0, 1), ...b.splice(-1, 1));
  }
  return out;
}

/** Все разделы, которым пора, в порядке очереди, и сколько из них запустить за этот заход таймера (П3 № 10). */
export async function dueChapterPlan(db: SupabaseClient, now = Date.now()): Promise<{ due: DueChapter[]; room: number }> {
  const repo = bookRepoFor(db); // А3-5: область book
  const keyOf = (k: ChapterKey) => `${k.familyId}|${k.storytellerId}|${k.block}`;
  const out = new Map<string, DueChapter>();
  const fresh = new Map<string, DueChapter>();
  const working = new Set<string>(); // главы, чья цепочка шагов идёт прямо сейчас
  const chapters = await repo.recentChapters(new Date(now - ASSEMBLE_WINDOW_MS).toISOString());
  const stale = new Date(now - ASSEMBLE_STALE_MS).toISOString();
  // #527: «не оценено» ждёт своей паузы — не занимает место в заходе таймера
  const paused = (c: (typeof chapters)[number]) => {
    const unrated = c.status === "checking" ? (c.scores as { judge_unrated?: JudgeUnrated } | null)?.judge_unrated : undefined;
    return Boolean(unrated && now - Date.parse(unrated.at) < unratedPause(unrated.tries));
  };
  for (const c of chapters) {
    if (!BUSY.includes(c.status)) continue;
    if (paused(c)) continue;
    if (c.updated_at > stale) {
      working.add(keyOf({ familyId: c.family_id, storytellerId: c.storyteller_id, block: c.block }));
      continue;
    }
    const k = { familyId: c.family_id, storytellerId: c.storyteller_id, block: c.block };
    out.set(keyOf(k), { ...k, since: c.updated_at });
  }
  const stories = await repo.recentReadyStories(new Date(now - ASSEMBLE_WINDOW_MS).toISOString());
  const newest = new Map<string, { key: ChapterKey; at: string }>();
  for (const s of stories) {
    const k = { familyId: s.family_id, storytellerId: s.storyteller_id, block: s.block };
    if (!newest.has(keyOf(k))) newest.set(keyOf(k), { key: k, at: s.updated_at });
  }
  const families = [...new Set([...newest.values()].map((v) => v.key.familyId))];
  const langs = new Map<string, BookLang[]>();
  const labs = new Map<string, readonly string[]>();
  const profiles = new Map<string, EditionProfile>();
  if (families.length) {
    // labs и источник — для chapterLangs (подфлаг third_lang, языки kk / смена языков — правило по источнику 2C-5)
    for (const f of await byParts(families, IDS_PER_QUERY, (p) => repo.familiesLangs(p))) {
      langs.set(f.id, chapterLangs(f));
      labs.set(f.id, f.labs ?? []);
      // В1b (флаг book_editions): версия с главами из нескольких разделов — раздел ведёт к главе своей «головы»
      const p = await familyProfile({ id: f.id, labs: f.labs, source: f.source });
      if (hasMerged(p)) profiles.set(f.id, p!);
    }
  }
  // #677: глава зависит и от чужих рассказов — кусок из «Корней» о юности меняет главу «Юность»,
  // а первый свой рассказ в «Юности» позволяет унести кусок из «Корней». Такие разделы — тоже «история изменилась».
  await addFragmentNeighbours(repo, newest, now, labs);
  // В1b: у раздела, вошедшего в главу другого раздела, своей главы нет — «пора» его главе («голове»), с последним изменением
  if (profiles.size) foldDue(newest, profiles, keyOf);
  const delay = new Date(now - ASSEMBLE_DELAY_MS).toISOString();
  const chaptersOf = new Map<string, typeof chapters>();
  for (const c of chapters) {
    const id = keyOf({ familyId: c.family_id, storytellerId: c.storyteller_id, block: c.block });
    const same = chaptersOf.get(id);
    if (same) same.push(c);
    else chaptersOf.set(id, [c]);
  }
  for (const [id, v] of newest) {
    if (out.has(id) || v.at > delay) continue; // история только что готова — ждём, вдруг сессия продолжается
    const mine = chaptersOf.get(id) ?? [];
    // #495: главная строка главы из казахского оригинала — казахская; отклонить или собирать можно только её (у перевода
    // таких статусов нет). Собрана и переведена — смотрим русскую строку, как у всех.
    const ru = mine.find((c) => c.lang !== "ru" && ["assembling", "rejected"].includes(c.status)) ?? mine.find((c) => c.lang === "ru");
    if (ru && ru.updated_at >= v.at && paused(ru)) continue;
    // эту историю уже собирают: цепочка шагов идёт сама, а встанет — через ASSEMBLE_STALE_MS раздел вернётся как зависший
    if (working.has(id) && mine.some((c) => c.updated_at >= v.at)) continue;
    // глава собрана (или отклонена) уже после последнего изменения историй — делать нечего
    if (ru && ru.updated_at >= v.at && ["ready", "rejected", "failed"].includes(ru.status)) {
      const done = mine.filter((c) => c.lang !== "ru").map((c) => c.lang);
      const need = (langs.get(v.key.familyId) ?? []).filter((l) => l !== "ru" && !done.includes(l));
      if (ru.status !== "ready" || need.length === 0) continue;
    }
    fresh.set(id, { ...v.key, since: v.at });
  }
  const room = Math.max(ASSEMBLE_MIN_PER_RUN, ASSEMBLE_MAX_PER_RUN - working.size);
  const due = dueOrder([...out.values()], [...fresh.values()]);

  // #548 «таймер связок»: глава готова, а шаг связки потерялся или упал — повторяем сами, как шаги главы. Главам даём
  // ASSEMBLE_STALE_MS закончить свою цепочку; смотрим все главы рассказчика (предыдущая могла быть собрана давно).
  const settled = chapters.filter((c) => c.lang === "ru" && (c.status === "ready" || c.status === "rejected") && c.updated_at <= stale);
  const tellers = [...new Set(settled.map((c) => c.storyteller_id))];
  if (tellers.length && due.length < room) {
    const light = await byParts(tellers, IDS_PER_QUERY, (p) => repo.linkChapters(p));
    const byTeller = new Map<string, (LinkRow & { family_id: string; storyteller_id: string })[]>();
    for (const r of light) byTeller.set(r.storyteller_id, [...(byTeller.get(r.storyteller_id) ?? []), r]);
    for (const [storytellerId, rs] of byTeller) {
      const familyId = rs[0]!.family_id;
      // глава этого рассказчика ещё в работе — её цепочка сама дойдёт до связок
      if (rs.some((r) => BUSY.includes(r.status))) continue;
      for (const block of linkDueBlocks(rs, ORDER)) {
        const k = { familyId, storytellerId, block };
        if (!out.has(keyOf(k)) && !fresh.has(keyOf(k))) due.push(k);
      }
    }
  }
  return { due, room };
}
