import "server-only";
// #447 (docs/v2/BOOK_ASSEMBLER.md §3.4–3.6, флаг book_assembler): сборка главы на сервере — слой book_chapters.
// Не на каждый ответ: таймер конвейера (/api/cron/kick, раз в 5 мин) находит разделы, где готовая история не менялась
// ASSEMBLE_DELAY_MS и глава ещё не собрана по этим историям, и зовёт /api/cron/assemble. Один заход = один шаг в своей
// функции (лимит 60 с): сборка → (повтор с замечанием проверок) → оценщик «Связности» → перевод главы на каждый язык книги.
// Ответы моделей — в ai_cache по хэшу входа (роутер): повторный заход по тем же историям ничего не стоит.
// Флаг выключен у семьи — ничего не делаем; глава не прошла проверки — status rejected, семья видит истории, как сейчас.
import type { SupabaseClient } from "@supabase/supabase-js";
import { BLOCKS } from "@/content/questions/blocks";
import { resolveBankV2 } from "@/content/questions/spine";
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { NO_LINK, linkHash, linkable, narratorWords, nextChapter, previousChapter } from "@/lib/book/level/link";
import { makeLink } from "@/lib/book/level/link-run";
import { isShownChapter } from "@/lib/book/level/review";
import { narratorGender } from "@/lib/book/narrator";
import { bookLangs, loadStoryTexts, withStoryTexts } from "@/lib/book/texts";
import { flag } from "@/lib/flags";
import { requiredSpellingsKk, namesForTranslateKk } from "@/lib/pipeline/kk";
import { namesForTranslate } from "@/lib/pipeline/entities";
import { requiredSpellings } from "@/lib/pipeline/names";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type BookChapter, type BookLang, type FamilyEntity, type LifeBlock, type Story } from "@/lib/types";
import { linkDueBlocks, type LinkRow } from "@/lib/book/level/link-due";
import { JudgeUnratedError, assembleOnce, coherencePasses, judgeChapter, readerText } from "./chapter";
import { COHERENCE_MIN, type ChapterChecks, type CheckIssue, type Composed } from "./checks";
import { chapterGaps, chapterTitle, orderStories, sourceHash, thinChapter, type ChapterSource, type SourceStory } from "./source";
import { translateChapter } from "./translate";

/** Готовая история раздела не менялась столько — можно собирать главу («после сессии», а не на каждый ответ). */
export const ASSEMBLE_DELAY_MS = 10 * 60_000;
/** Смотрим разделы, где история стала готовой за это время (дальше — глава уже собрана или отклонена). */
export const ASSEMBLE_WINDOW_MS = 48 * 60 * 60_000;
/** Не больше разделов за один заход таймера. */
export const ASSEMBLE_MAX_PER_RUN = 4;
/** Шаг завис (функцию убили) — через столько таймер повторит его. */
export const ASSEMBLE_STALE_MS = 4 * 60_000;
const MAX_TRANSLATE_ATTEMPTS = 2;
const ACTIVE: readonly string[] = ["uploaded", "transcribing", "editing", "translating"];

export interface ChapterKey {
  familyId: string;
  storytellerId: string;
  block: LifeBlock;
}

export interface UnitResult {
  /** Что сделали: assemble | retry | judge | translate:<lang> | link | link:<lang> | — */
  unit: string;
  status: string;
  /** Есть следующий шаг — вызвать ещё раз */
  more: boolean;
  note?: string;
  /** Волна 3a: эта глава готова, а связку СЛЕДУЮЩЕЙ главы пора пересобрать — запустить её шаг */
  also?: ChapterKey;
}

const ORDER = BLOCKS.map((b) => b.id);

/** #527: «не оценено, повторить» — оценщик не дал оценку в верном формате; это не отказ главе (status остаётся checking). */
export const UNRATED_STATUS = "не оценено — повторит таймер";
export interface JudgeUnrated {
  at: string;
  tries: number;
  reason: string;
}
/** Пауза перед следующим повтором оценки: 4 мин, 8, 16… не больше 2 часов (таймер ходит раз в 5 минут, окно — 48 часов). */
export const unratedPause = (tries: number) => Math.min(ASSEMBLE_STALE_MS * 2 ** Math.max(0, tries - 1), 2 * 60 * 60_000);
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
  src: ChapterSource;
  langs: BookLang[];
  entities: FamilyEntity[];
  /** В разделе есть история, которая ещё в конвейере */
  active: boolean;
  /** Последнее изменение готовых историй раздела */
  newest: string;
  flagOn: boolean;
}

export async function loadChapterSource(db: SupabaseClient, key: ChapterKey): Promise<Loaded | null> {
  const { data: family } = await db.from("families").select("id, labs, book_langs, culture_packs").eq("id", key.familyId).maybeSingle();
  if (!family) return null;
  const fam = family as { id: string; labs?: string[]; book_langs?: BookLang[]; culture_packs?: string[] };
  const { data: st } = await db.from("storytellers").select("*").eq("id", key.storytellerId).maybeSingle();
  if (!st) return null;
  const teller = st as { name: string; gender?: "f" | "m" | null; entity_id?: string | null; birth_year?: number | null };
  const { data: rows, error } = await db
    .from("stories")
    .select("*")
    .eq("family_id", key.familyId)
    .eq("storyteller_id", key.storytellerId)
    .eq("block", key.block)
    .is("parent_story_id", null);
  if (error) throw new Error(`stories: ${error.message}`);
  const all = (rows ?? []) as Story[];
  const ready = all.filter((s) => s.status === "ready");
  const texts = await loadStoryTexts(db, ready.map((s) => s.id));
  const { data: ents } = await db.from("family_entities").select("*").eq("family_id", key.familyId);
  const entities = ((ents ?? []) as (FamilyEntity & { same_as?: string | null })[]).filter((e) => !e.same_as);
  const packs = fam.culture_packs?.length ? fam.culture_packs : [...DEFAULT_CULTURE_PACKS];
  const bank = new Map(resolveBankV2(packs, "ru").map((q) => [q.id, q.ru]));
  const stories: SourceStory[] = ready
    .map((raw) => withStoryTexts(raw, texts))
    .filter((s) => s.text_ru?.trim())
    .map((s) => ({
      id: s.id,
      questionId: s.question_id,
      question: s.question_id ? (bank.get(s.question_id) ?? "") : "",
      title: s.title ?? "",
      text: s.text_ru!.trim(),
      quote: s.quote ?? "",
      facts: Array.isArray(s.facts) ? s.facts : [],
      answers: [s.transcript ?? "", ...(s.followups ?? []).map((f) => f.answer)].map((a) => a.trim()).filter(Boolean),
      followups: (s.followups ?? []).filter((f) => f.answer?.trim()).map((f) => ({ question: f.question ?? "", answer: f.answer })),
      createdAt: s.created_at,
    }));
  const self = teller.entity_id ? entities.find((e) => e.id === teller.entity_id) : undefined;
  const gender = narratorGender({ storyteller: teller.gender ?? null, entity: self?.gender ?? null, answers: stories.map((s) => s.text), name: teller.name });
  return {
    src: { block: key.block, storytellerName: teller.name, gender, packs, stories, entities, birthYear: teller.birth_year ?? null },
    langs: bookLangs(fam),
    entities,
    active: all.some((s) => ACTIVE.includes(s.status)),
    newest: ready.map((s) => s.updated_at).sort().at(-1) ?? "",
    flagOn: flag("book_assembler", { familyId: fam.id, labs: fam.labs ?? [] }),
  };
}

const rowsOf = async (db: SupabaseClient, key: ChapterKey) => {
  const { data, error } = await db.from("book_chapters").select("*").eq("family_id", key.familyId).eq("storyteller_id", key.storytellerId).eq("block", key.block);
  if (error) throw new Error(`book_chapters: ${error.message}`);
  return (data ?? []) as BookChapter[];
};

const upsert = async (db: SupabaseClient, key: ChapterKey, lang: BookLang, patch: Partial<BookChapter>) => {
  const { error } = await db
    .from("book_chapters")
    .upsert({ family_id: key.familyId, storyteller_id: key.storytellerId, block: key.block, lang, ...patch }, { onConflict: "family_id,storyteller_id,block,lang" });
  if (error) throw new Error(`book_chapters: ${error.message}`);
};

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

/** Один шаг сборки главы. Идемпотентен: те же истории → тот же хэш → шаг берётся из кэша или пропускается. */
export async function runChapterUnit(db: SupabaseClient, baseAi: Ai, key: ChapterKey, o: { deadline?: number } = {}): Promise<UnitResult> {
  if (!(LIFE_BLOCKS as readonly string[]).includes(key.block)) return { unit: "—", status: "нет такого раздела", more: false };
  const loaded = await loadChapterSource(db, key);
  if (!loaded) return { unit: "—", status: "нет семьи или рассказчика", more: false };
  if (!loaded.flagOn) return { unit: "—", status: "флаг book_assembler выключен", more: false };
  const { src } = loaded;
  if (!src.stories.length) return { unit: "—", status: "нет готовых историй", more: false };
  if (loaded.active) return { unit: "—", status: "история раздела ещё в конвейере", more: false };
  const hash = sourceHash(src);
  const rows = await rowsOf(db, key);
  const ru = rows.find((r) => r.lang === "ru");
  const rec = recordModels(baseAi);
  const opts = { familyId: key.familyId, deadline: o.deadline };
  const gaps = chapterGaps(src);

  try {
    // 1. сборка (первая попытка) — историй не было или они изменились
    if (!ru || ru.source_hash !== hash) {
      // #530: рассказчик отвечает одним-двумя словами — связывать нечего: сразу рассказами, без расхода на модель
      const thin = thinChapter(src);
      if (thin) {
        await upsert(db, key, "ru", {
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
          scores: {},
        });
        const old = rows.filter((r) => r.lang !== "ru").map((r) => r.id);
        if (old.length) await db.from("book_chapters").delete().in("id", old);
        return { unit: "assemble", status: "rejected", more: false, note: "мало слов рассказчика — без модели" };
      }
      const res = await assembleOnce(rec.ai, src, null, opts);
      const status = res.checks.ok ? "checking" : res.checks.retryNote ? "assembling" : "rejected";
      await upsert(db, key, "ru", ruPatch(res.composed, res.checks, { source_hash: hash, gaps, attempts: 1, status, scores: { ...res.checks.scores, models: { assemble: rec.models.assemble }, attempts: 1 } }));
      // переводы старого текста главы больше не годятся
      const stale = rows.filter((r) => r.lang !== "ru").map((r) => r.id);
      if (stale.length) await db.from("book_chapters").delete().in("id", stale);
      return { unit: "assemble", status, more: status !== "rejected" };
    }
    // 2. повтор с замечанием проверок (один)
    if (ru.status === "assembling") {
      const note = ru.checks.filter((c) => c.severity === "fail").map((c) => `• ${c.detail}`).join("\n").slice(0, 1200);
      if (ru.attempts >= 2 || !note) {
        await upsert(db, key, "ru", { status: "rejected", source_hash: hash });
        return { unit: "retry", status: "rejected", more: false };
      }
      const res = await assembleOnce(rec.ai, src, note, opts);
      const fails = (cs: { severity: string }[]) => cs.filter((c) => c.severity === "fail").length;
      const status = res.checks.ok ? "checking" : "rejected";
      // повтор хуже первой попытки — оставляем текст первой (он всё равно отклонён, но ближе к историям)
      const better = res.checks.ok || fails(res.checks.issues) <= fails(ru.checks);
      await upsert(db, key, "ru", {
        ...(better ? ruPatch(res.composed, res.checks, {}) : {}),
        source_hash: hash,
        gaps,
        attempts: 2,
        status,
        scores: { ...(better ? res.checks.scores : ru.scores), models: { assemble: rec.models.assemble }, attempts: 2 },
      });
      return { unit: "retry", status, more: status === "checking" };
    }
    // 3. оценщик «Связности» — другая модель (маршрут judge: gpt-5.4-mini → Flash → Flash-Lite), видит пары «вопрос → ответ».
    // #498: модель, которая собрала главу, из маршрута оценщика исключаем — оценщик ≠ сборщик при любом резерве.
    if (ru.status === "checking") {
      const assembleModel = (ru.scores as { models?: { assemble?: string } }).models?.assemble;
      const avoid = assembleModel ? [assembleModel.replace(" (кэш)", "")].filter((m) => m && m !== "cache" && m !== "mock") : [];
      // #527: оценщик ответил не по формату — глава «не оценена», а не отклонена: остаётся «ждёт оценщика», таймер
      // повторит (с растущей паузой, чтобы сломанный оценщик не тратил бюджет каждые 5 минут)
      const unrated = (ru.scores as { judge_unrated?: JudgeUnrated }).judge_unrated;
      if (unrated && Date.now() - Date.parse(unrated.at) < unratedPause(unrated.tries)) return { unit: "—", status: UNRATED_STATUS, more: false, note: "ждёт повтора оценки" };
      let c: Awaited<ReturnType<typeof judgeChapter>>;
      try {
        c = await judgeChapter(rec.ai, src, readerText(composedFromRow(ru)), { ...opts, ...(avoid.length ? { avoidModels: avoid } : {}) });
      } catch (e) {
        if (!(e instanceof JudgeUnratedError)) throw e;
        const next: JudgeUnrated = { at: new Date().toISOString(), tries: (unrated?.tries ?? 0) + 1, reason: e.message.slice(0, 300) };
        await upsert(db, key, "ru", {
          source_hash: hash,
          status: "checking",
          checks: [...ru.checks.filter((x) => x.check !== "coherence"), { check: "coherence", severity: "info", detail: `${UNRATED_STATUS}: оценщик ответил не по формату (попытка ${next.tries})` }],
          scores: { ...ru.scores, judge_unrated: next },
        });
        return { unit: "judge", status: UNRATED_STATUS, more: false, note: e.message.slice(0, 200) };
      }
      const ok = coherencePasses(c);
      const same = Boolean(assembleModel && rec.models.judge && assembleModel.replace(" (кэш)", "") === rec.models.judge.replace(" (кэш)", ""));
      const checks = [
        ...ru.checks.filter((x) => x.check !== "coherence"),
        ...(ok ? [] : [{ check: "coherence", severity: "fail", detail: `связность ${c.avg.toFixed(2)} ниже порога ${COHERENCE_MIN}: ${c.comment}`.slice(0, 500) }]),
        ...(same ? [{ check: "coherence", severity: "info", detail: `оценщик — та же модель, что собирала главу (${rec.models.judge})` }] : []),
      ];
      await upsert(db, key, "ru", {
        source_hash: hash,
        status: ok ? "ready" : "rejected",
        checks,
        scores: { ...withoutUnrated(ru.scores), coherence: c, models: { ...((ru.scores as { models?: object }).models ?? {}), judge: rec.models.judge } },
      });
      // дальше — перевод главы (если у книги есть второй язык) и связка с предыдущей главой (волна 3a)
      return { unit: "judge", status: ok ? "ready" : "rejected", more: ok };
    }
    // 4. перевод главы целиком — по языку за заход. Волна 3a: главу, которую человек выпустил в /admin/chapters
    // («Всё равно показать главой»), переводим так же, как готовую.
    if (ru.status === "ready" || isShownChapter(ru)) {
      const todo = loaded.langs.filter((l): l is Exclude<BookLang, "ru"> => l !== "ru").filter((l) => {
        const row = rows.find((r) => r.lang === l);
        return !row || row.source_hash !== hash || (row.status === "translating" && row.attempts < MAX_TRANSLATE_ATTEMPTS);
      });
      const lang = todo[0];
      // 5–6. уровень книги (волна 3a, §3.7): связка с предыдущей главой, её перевод, связка следующей главы
      if (!lang) return (await linkUnit(db, rec, key, loaded, ru, rows, hash, opts)) ?? { unit: "—", status: "готово", more: false };
      const prev = rows.find((r) => r.lang === lang && r.source_hash === hash);
      await upsert(db, key, lang, { source_hash: hash, status: "translating", attempts: (prev?.attempts ?? 0) + 1, story_order: ru.story_order });
      const t = await translateChapter(
        rec.ai,
        {
          lang,
          block: key.block,
          chapter: composedFromRow(ru),
          names: lang === "ko" ? namesForTranslate(loaded.entities) : namesForTranslateKk(loaded.entities),
          required: lang === "ko" ? requiredSpellings(loaded.entities) : requiredSpellingsKk(loaded.entities),
        },
        opts,
      );
      await upsert(db, key, lang, {
        source_hash: hash,
        title: t.title || null,
        text: t.text,
        captions: t.captions,
        epigraph: t.epigraph || null,
        story_order: ru.story_order,
        status: t.ok ? "ready" : "failed",
        error: t.ok ? null : "перевод главы не прошёл проверки — показываем переводы историй",
        checks: [
          ...t.flags.map((f) => ({ check: f.rule, severity: f.severity === "major" ? "fail" : "info", detail: f.detail })),
          ...t.fixed.map((detail) => ({ check: "fixed", severity: "fixed", detail })),
        ].slice(0, 60),
        scores: { attempts: t.attempts, models: { translate: rec.models.translate } },
      });
      // дальше — следующий язык или связка с предыдущей главой (волна 3a)
      return { unit: `translate:${lang}`, status: t.ok ? "ready" : "failed", more: true };
    }
    return { unit: "—", status: ru.status, more: false };
  } catch (e) {
    if (e instanceof AiUnavailableError) return { unit: "—", status: "ИИ недоступен — повторит таймер", more: false, note: e.message.slice(0, 200) };
    throw e;
  }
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
  db: SupabaseClient,
  rec: ReturnType<typeof recordModels>,
  key: ChapterKey,
  loaded: Loaded,
  ru: BookChapter,
  rows: BookChapter[],
  hash: string,
  opts: { familyId: string; deadline?: number },
): Promise<UnitResult | null> {
  try {
    const { data, error } = await db.from("book_chapters").select("*").eq("family_id", key.familyId).eq("storyteller_id", key.storytellerId).eq("lang", "ru");
    if (error) throw new Error(`book_chapters: ${error.message}`);
    const ruRows = (data ?? []) as BookChapter[];
    const prev = linkable(key.block) ? previousChapter(key.block, ruRows, ORDER) : null;
    const want = prev && isShownChapter(prev) && prev.text?.trim() && ru.text?.trim() ? linkHash(prev.source_hash, hash, prev.block) : NO_LINK;

    // 5. связка этой главы
    if ((ru.link_hash ?? null) !== want) {
      if (want === NO_LINK || !prev) {
        await upsert(db, key, "ru", { source_hash: hash, link: null, link_hash: NO_LINK });
        return { unit: "link", status: "связки нет — перед главой нет главы", more: true };
      }
      const before = await loadChapterSource(db, { ...key, block: prev.block });
      const made = await makeLink(
        rec.ai,
        { src: loaded.src, chapterText: ru.text ?? "", previousBlock: prev.block, previousText: prev.text ?? "" },
        {
          // слова рассказчика в двух главах: истории, ответы и сами тексты глав
          sources: [narratorWords(loaded.src), before ? narratorWords(before.src) : "", prev.text ?? "", ru.text ?? ""].join("\n\n"),
          chapterText: ru.text ?? "",
          titles: [chapterTitle(key.block), chapterTitle(prev.block)],
          gender: loaded.src.gender,
        },
        opts,
      );
      await upsert(db, key, "ru", {
        source_hash: hash,
        link: made.link,
        link_hash: want,
        scores: { ...ru.scores, link: { ok: Boolean(made.link), reasons: made.reasons.slice(0, 6), attempts: made.attempts, previous: prev.block, model: rec.models.assemble } },
      });
      return { unit: "link", status: made.link ? "связка готова" : "без связки — не прошла проверки", more: true };
    }

    // 6. перевод связки — по языку за заход; связки нет — у переводов её тоже нет
    const link = want !== NO_LINK && ru.link?.trim() ? ru.link.trim() : null;
    for (const tr of rows) {
      if (tr.lang === "ru" || tr.status !== "ready" || tr.source_hash !== hash) continue;
      const target = link ? want : NO_LINK;
      if ((tr.link_hash ?? null) === target) continue;
      if (!link) {
        await upsert(db, key, tr.lang, { source_hash: hash, link: null, link_hash: NO_LINK });
        continue;
      }
      const lang = tr.lang as Exclude<BookLang, "ru">;
      const t = await translateChapter(
        rec.ai,
        {
          lang,
          block: key.block,
          chapter: { paragraphs: [{ text: link, ladder: false, stories: [] }], captions: [], epigraph: "", subtitle: "" },
          names: lang === "ko" ? namesForTranslate(loaded.entities) : namesForTranslateKk(loaded.entities),
          required: lang === "ko" ? requiredSpellings(loaded.entities) : requiredSpellingsKk(loaded.entities),
        },
        opts,
      );
      const text = t.ok ? t.text.replace(/\s+/g, " ").trim() : "";
      await upsert(db, key, lang, { source_hash: hash, link: text || null, link_hash: want });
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
    console.warn(`[assemble] ${key.familyId.slice(0, 8)}/${key.block}: связка — ${e instanceof Error ? e.message : e}`);
    return null;
  }
}

/** Разделы, которым пора сделать шаг: главы в работе (шаг завис) и разделы с готовой историей, отлежавшейся ASSEMBLE_DELAY_MS. */
export async function dueChapters(db: SupabaseClient, now = Date.now()): Promise<ChapterKey[]> {
  const keyOf = (k: ChapterKey) => `${k.familyId}|${k.storytellerId}|${k.block}`;
  const out = new Map<string, ChapterKey>();
  const { data: busy, error: e1 } = await db
    .from("book_chapters")
    .select("family_id, storyteller_id, block, lang, status, updated_at, scores")
    .gt("updated_at", new Date(now - ASSEMBLE_WINDOW_MS).toISOString());
  if (e1) throw new Error(`book_chapters: ${e1.message}`);
  const chapters = (busy ?? []) as Pick<BookChapter, "family_id" | "storyteller_id" | "block" | "lang" | "status" | "updated_at" | "scores">[];
  const stale = new Date(now - ASSEMBLE_STALE_MS).toISOString();
  // #527: «не оценено» ждёт своей паузы — не занимает место в заходе таймера
  const paused = (c: (typeof chapters)[number]) => {
    const unrated = c.status === "checking" ? (c.scores as { judge_unrated?: JudgeUnrated } | null)?.judge_unrated : undefined;
    return Boolean(unrated && now - Date.parse(unrated.at) < unratedPause(unrated.tries));
  };
  for (const c of chapters) {
    if (!["assembling", "checking", "translating"].includes(c.status) || c.updated_at > stale) continue;
    if (paused(c)) continue;
    const k = { familyId: c.family_id, storytellerId: c.storyteller_id, block: c.block };
    out.set(keyOf(k), k);
  }
  const { data: stories, error: e2 } = await db
    .from("stories")
    .select("family_id, storyteller_id, block, updated_at")
    .eq("status", "ready")
    .is("parent_story_id", null)
    .not("block", "is", null)
    .gt("updated_at", new Date(now - ASSEMBLE_WINDOW_MS).toISOString())
    .order("updated_at", { ascending: false })
    .limit(300);
  if (e2) throw new Error(`stories: ${e2.message}`);
  const newest = new Map<string, { key: ChapterKey; at: string }>();
  for (const s of (stories ?? []) as { family_id: string; storyteller_id: string; block: LifeBlock; updated_at: string }[]) {
    const k = { familyId: s.family_id, storytellerId: s.storyteller_id, block: s.block };
    if (!newest.has(keyOf(k))) newest.set(keyOf(k), { key: k, at: s.updated_at });
  }
  const families = [...new Set([...newest.values()].map((v) => v.key.familyId))];
  const labs = new Map<string, string[]>();
  const langs = new Map<string, BookLang[]>();
  if (families.length) {
    const { data } = await db.from("families").select("id, labs, book_langs").in("id", families);
    for (const f of (data ?? []) as { id: string; labs?: string[]; book_langs?: BookLang[] }[]) {
      labs.set(f.id, f.labs ?? []);
      langs.set(f.id, bookLangs(f));
    }
  }
  const delay = new Date(now - ASSEMBLE_DELAY_MS).toISOString();
  for (const [id, v] of newest) {
    if (out.has(id) || v.at > delay) continue; // история только что готова — ждём, вдруг сессия продолжается
    if (!flag("book_assembler", { familyId: v.key.familyId, labs: labs.get(v.key.familyId) ?? [] })) continue;
    const ru = chapters.find((c) => c.lang === "ru" && c.family_id === v.key.familyId && c.storyteller_id === v.key.storytellerId && c.block === v.key.block);
    if (ru && ru.updated_at >= v.at && paused(ru)) continue;
    // глава собрана (или отклонена) уже после последнего изменения историй — делать нечего
    if (ru && ru.updated_at >= v.at && ["ready", "rejected", "failed"].includes(ru.status)) {
      const done = chapters.filter((c) => c.lang !== "ru" && c.family_id === v.key.familyId && c.storyteller_id === v.key.storytellerId && c.block === v.key.block).map((c) => c.lang);
      const need = (langs.get(v.key.familyId) ?? []).filter((l) => l !== "ru" && !done.includes(l));
      if (ru.status !== "ready" || need.length === 0) continue;
    }
    out.set(id, v.key);
  }

  // #548 «таймер связок»: глава готова, а шаг связки потерялся или упал — повторяем сами, как шаги главы. Главам даём
  // ASSEMBLE_STALE_MS закончить свою цепочку; смотрим все главы рассказчика (предыдущая могла быть собрана давно).
  const settled = chapters.filter((c) => c.lang === "ru" && (c.status === "ready" || c.status === "rejected") && c.updated_at <= stale);
  const tellers = [...new Set(settled.map((c) => c.storyteller_id))];
  if (tellers.length && out.size < ASSEMBLE_MAX_PER_RUN) {
    const { data: light, error: e3 } = await db
      .from("book_chapters")
      .select("family_id, storyteller_id, block, lang, status, source_hash, link_hash, link, review")
      .in("storyteller_id", tellers);
    if (e3) throw new Error(`book_chapters (связки): ${e3.message}`);
    const byTeller = new Map<string, (LinkRow & { family_id: string; storyteller_id: string })[]>();
    for (const r of (light ?? []) as (LinkRow & { family_id: string; storyteller_id: string })[]) byTeller.set(r.storyteller_id, [...(byTeller.get(r.storyteller_id) ?? []), r]);
    const missing = [...new Set([...byTeller.values()].map((rs) => rs[0]!.family_id))].filter((f) => !labs.has(f));
    if (missing.length) {
      const { data } = await db.from("families").select("id, labs").in("id", missing);
      for (const f of (data ?? []) as { id: string; labs?: string[] }[]) labs.set(f.id, f.labs ?? []);
    }
    for (const [storytellerId, rs] of byTeller) {
      const familyId = rs[0]!.family_id;
      if (!flag("book_assembler", { familyId, labs: labs.get(familyId) ?? [] })) continue;
      // глава этого рассказчика ещё в работе — её цепочка сама дойдёт до связок
      if (rs.some((r) => ["assembling", "checking", "translating"].includes(r.status))) continue;
      for (const block of linkDueBlocks(rs, ORDER)) {
        const k = { familyId, storytellerId, block };
        if (!out.has(keyOf(k))) out.set(keyOf(k), k);
      }
    }
  }
  return [...out.values()].slice(0, ASSEMBLE_MAX_PER_RUN);
}
