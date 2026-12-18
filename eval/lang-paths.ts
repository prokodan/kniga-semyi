// Л2b-2 (#1305, флаг book_any_lang; решение 16.12): набор eval «Языки двумя путями».
//
// Вопрос набора: глава на языке рассказа, собранная из слов рассказчика (prompts/assemble.<lang>.md), — живее и точнее,
// чем та же глава «через русский» (редактор пишет русский текст → русская глава → перевод обратно на язык рассказа)?
// По ответу Данил включает язык: ступени eval → носители → пилот → on. Этот отчёт показывает карточка ворот Л2e —
// у него стабильный JSON (LANG_PATHS_SCHEMA, файл рядом с отчётом и снимок eval/baseline/lang-paths.json).
//
// Персонажи — eval/personas/langs/*.md: по четыре вымышленных рассказчика на kk, ko, en, uk и, с ТР4, tr (Л3c, #1335: разные возраст,
// пол, регион и говор; было по два); ответы на языке персонажа, готовыми рассказами (без ИИ-персонажа и интервью). У
// персонажа две главы, на язык — восемь: «Корни» и «Детство» (Л2b-2), юность, трудные времена, традиции и «Слова внукам»
// (Л3c — годы словами, слова семьи, обращение к внукам). Каждая глава идёт двумя путями:
// Сначала — редактор (шаг edit), как в конвейере: он общий для обоих путей. Дальше:
//   1) на языке рассказа: текст рассказа — как у сервера (originalText, origin.ts): текст редактора, если тот оставил
//      рассказ на языке рассказчика, иначе сами ответы; шаг assemble с `lang` (вопросы уточнений — в question) → compose →
//      проверки главы правилами языка (lang-rules.ts), один повтор;
//   2) через русский — как конвейер без флага: текст редактора → assemble (базовый промпт, русские проверки) → translate
//      главы ru → язык рассказа. Нет prompts/translate.<lang>.md — пути нет, ⚪.
// Метрики — по тексту главы на языке рассказа, против слов рассказчика:
//   • «Голос» — доля предложений главы почти дословно из ответов (voiceMetric, основа слова по языку);
//   • факты — эталон персонажа «Факты по главам»: имя, место, год, число как сказаны; 0 потерь, иначе 🔴;
//   • попарный судья ОТК (lib/otk/pairwise, шаг judge_pairwise, два порядка A/B и B/A) — «какая живее и точнее».
// Модель сборки по языку: глава собирается моделью маршрута (Flash-Lite); если она проиграла на главе (отклонена
// проверками, потеряла факт или проиграла судье) — ту же главу собирает запасная модель (Flash). Проигрывает Flash-Lite,
// а Flash исправляет — языку рекомендуется Flash. Стоимость книги — оценка по длине текста (COST_NOTE).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { priceOf } from "@/lib/ai/config";
import { loadPrompt, promptAddenda, promptVariant } from "@/lib/ai/prompts";
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, BOOK_LANGS, isTranslatePair, translateInput, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { assembleWithRetry } from "@/lib/book/assemble/chapter";
import { readerText } from "@/lib/book/assemble/checks";
import { ASSEMBLE_LANGS, rulesOf, type AssembleLang } from "@/lib/book/assemble/lang-rules";
import { fold, voiceMetric } from "@/lib/book/assemble/metrics";
import { detectOrigin, langShare, originalText } from "@/lib/book/assemble/origin";
import { chapterTitle, editDamage, speakerSource, type ChapterSource, type SourceStory } from "@/lib/book/assemble/source";
import { langGate, PAIRWISE_MIN_CHAPTERS, type LangGateResult } from "@/lib/book/lang-gate";
import { judgeSides } from "@/lib/otk/pairwise";
import { preference, VERDICT_RU, type Verdict } from "@/lib/otk/stats";
import { LIFE_BLOCKS, type BookLang, type LifeBlock } from "@/lib/types";
import { mapLimit } from "./concurrency";
import { renderStoryPaths, runStoryPaths, type StoryPathsReport } from "./story-paths";

export const LANG_PATHS_SCHEMA = "lang-paths/v1" as const;
export const LANG_PATHS_DIR = path.join(process.cwd(), "eval", "personas", "langs");
/** Глав в книге — для «стоимости книги» (восемь разделов карты жизни) */
const BOOK_CHAPTERS = LIFE_BLOCKS.length;
export const COST_NOTE = "оценка по длине текста: 1 токен ≈ 3 знака входа и выхода, цены — lib/ai/config.ts; книга — 8 глав; без шага редактора — он общий для обоих путей";

type Ai = Pick<AiRouter, "run">;

// ---------------- персонажи ----------------

export interface LangStory {
  questionId: string;
  question: string;
  title: string;
  answer: string;
  followups: { question: string; answer: string }[];
}

export interface LangChapterSource {
  block: LifeBlock;
  stories: LangStory[];
  /** Эталон «0 потерь»: что должно стоять в главе (имя, место, год, число — как сказано) */
  facts: string[];
}

export interface LangPersona {
  key: string;
  lang: AssembleLang;
  name: string;
  gender: "f" | "m" | null;
  birthYear: number | null;
  chapters: LangChapterSource[];
}

const blockOf = (questionId: string): LifeBlock | null => LIFE_BLOCKS.find((b) => questionId.startsWith(`${b}-`)) ?? null;

/** Карточка персонажа набора: «Язык рассказа», «Ответы по вопросам (сценарий)» с «Заголовок / Ответ / →», «Факты по главам». */
export function parseLangPersona(key: string, md: string): LangPersona {
  const lang = md.match(/Язык рассказа:\s*`([a-z]{2})`/)?.[1];
  if (!lang || !(ASSEMBLE_LANGS as readonly string[]).includes(lang)) throw new Error(`${key}: нет строки «Язык рассказа: \`kk | ko | en | uk\`»`);
  const name = (md.match(/^# (.+)$/m)?.[1] ?? key).replace(/\s*\([^)]*\)\s*$/, "").trim();
  const gender = (md.match(/^- Пол:\s*`([fm])`/m)?.[1] as "f" | "m" | undefined) ?? null;
  const birth = md.match(/^- Родил(?:ась|ся):\s*(\d{4})/m)?.[1];
  const section = (title: RegExp) => {
    const parts = md.split(/^## /m).slice(1);
    return parts.find((p) => title.test(p.split("\n")[0] ?? "")) ?? "";
  };
  const stories: LangStory[] = [];
  for (const chunk of section(/^Ответы по вопросам/i).split(/^### /m).slice(1)) {
    const [head, ...rest] = chunk.split("\n");
    const m = head!.match(/^([a-z0-9-]+)\s*·\s*(.+)$/);
    if (!m) continue;
    const s: LangStory = { questionId: m[1]!, question: m[2]!.trim(), title: "", answer: "", followups: [] };
    for (const line of rest) {
      const t = line.match(/^Заголовок:\s*(.+)$/);
      if (t) s.title = t[1]!.trim();
      const a = line.match(/^Ответ:\s*(.+)$/);
      if (a) s.answer = a[1]!.trim();
      const f = line.match(/^-\s*«([^«»]+?)»\s*→\s*«(.+)»\s*$/);
      if (f) s.followups.push({ question: f[1]!.trim(), answer: f[2]!.trim() });
    }
    if (s.answer) stories.push(s);
  }
  const facts = new Map<string, string[]>();
  for (const line of section(/^Факты по главам/i).split("\n")) {
    const m = line.match(/^-\s*([a-z]+)\s*(?:\([^)]*\))?:\s*(.+)$/);
    if (m) facts.set(m[1]!, m[2]!.split("|").map((x) => x.trim()).filter(Boolean));
  }
  const chapters: LangChapterSource[] = [];
  for (const block of LIFE_BLOCKS) {
    const own = stories.filter((s) => blockOf(s.questionId) === block);
    if (own.length) chapters.push({ block, stories: own, facts: facts.get(block) ?? [] });
  }
  return { key, lang: lang as AssembleLang, name, gender, birthYear: birth ? Number(birth) : null, chapters };
}

export function listLangPersonas(dir = LANG_PATHS_DIR): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")).sort();
}

export const loadLangPersona = (key: string, dir = LANG_PATHS_DIR): LangPersona => parseLangPersona(key, readFileSync(path.join(dir, `${key}.md`), "utf8"));

/** Источник главы из рассказов персонажа: текст рассказа — ответ и ответы на уточнения, каждый своим абзацем. */
export function chapterSource(p: LangPersona, ch: LangChapterSource): ChapterSource {
  const stories: SourceStory[] = ch.stories.map((s, i) => ({
    id: `${p.key}:${s.questionId}`,
    questionId: s.questionId,
    question: s.question,
    title: s.title,
    text: [s.answer, ...s.followups.map((f) => f.answer)].join("\n\n"),
    quote: "",
    facts: [],
    answers: [s.answer, ...s.followups.map((f) => f.answer)],
    followups: s.followups.map((f) => ({ question: f.question, answer: f.answer })),
    createdAt: new Date(Date.UTC(2026, 11, 1, 10, i)).toISOString(),
  }));
  return { block: ch.block, storytellerName: p.name, gender: p.gender, packs: ["general"], stories, entities: [], ...(p.birthYear ? { birthYear: p.birthYear } : {}) };
}

// ---------------- метрики ----------------

const plain = (s: string) => fold(s).replace(/['’ʼ`"«»“”]/g, "").replace(/\s+/g, " ");

/** Факты эталона, которых нет в главе: сверка подстрокой, без регистра, кавычек и апострофов. */
export function lostEtalon(facts: readonly string[], text: string): string[] {
  const t = plain(text);
  return facts.filter((f) => !t.includes(plain(f)));
}

// ---------------- стоимость ----------------

interface Spend {
  usd: number;
  calls: number;
}

/** Роутер-счётчик: оценка стоимости вызова по длине промпта, входа и выхода (вызов из кэша считается так же — это цена прода). */
function metered(ai: Ai, model: () => string, into: () => Spend): Ai {
  return {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<AiRouter["run"]>[2]): Promise<AiOutput<S>> {
      const out = await ai.run(step, input, opts);
      let prompt = 0;
      try {
        prompt = (await loadPrompt(step, promptVariant(step, input), promptAddenda(step, input))).text.length;
      } catch {
        prompt = 0;
      }
      const price = priceOf(model());
      const spend = into();
      spend.calls += 1;
      spend.usd += ((prompt + JSON.stringify(input).length) / 3 / 1e6) * (price.inPerM ?? 0) + (JSON.stringify(out).length / 3 / 1e6) * (price.outPerM ?? 0);
      return out;
    },
  };
}

// ---------------- два пути ----------------

export type PathStatus = "ok" | "rejected" | "ai-failed" | "unavailable";

export interface PathResult {
  status: PathStatus;
  /** Почему не «ok»: замечания проверок, сбой ИИ, «пути нет» */
  reason: string;
  /** Глава на языке рассказа, как её читает читатель (у отклонённой — тоже: для сравнения) */
  text: string;
  /** «Голос»: доля предложений почти дословно из ответов; null — главы нет */
  voice: number | null;
  /** Слов в главе / слов в рассказах */
  lengthRatio: number | null;
  factsLost: string[];
  attempts: number;
  costUsd: number;
  calls: number;
}

export interface PairwiseOutcome {
  /** native — глава на языке рассказа живее и точнее; via-ru — глава через русский; tie — равно */
  verdict: "native" | "via-ru" | "tie";
  agreed: boolean;
  reason: string;
  judge: string;
}

export interface LangChapterResult {
  persona: string;
  lang: AssembleLang;
  block: LifeBlock;
  title: string;
  stories: number;
  factsTotal: number;
  native: PathResult;
  viaRu: PathResult;
  /** null — сравнивать нечего (нет одного из путей) или судья не ответил (pairwiseNote) */
  pairwise: PairwiseOutcome | null;
  pairwiseNote: string;
  /** Та же глава на языке рассказа запасной моделью — только если основная на главе проиграла */
  alt: PathResult | null;
  /** Судья о главе запасной модели против главы через русский — только если основная проиграла судье */
  altPairwise: PairwiseOutcome | null;
  /**
   * Л4a: что редактор исказил в рассказах главы (editDamage: год словами → цифры, слово семьи «нормализовано», ответ на
   * уточнение переведён или пропал) — такие рассказы ушли в сборку словами рассказчика. Нет поля — отчёт до Л4a.
   */
  editor?: { stories: number; damaged: number; notes: string[] };
  /** Л4a: где потерян каждый факт эталона главы на языке рассказа: «факт — вход сборки | сборка» */
  lostAt?: string[];
}

export interface LangPathAi {
  /** edit, translate и сборка моделью маршрута */
  main: Ai;
  /** Сборка запасной моделью (Flash); нет — модели не сравниваем */
  alt?: Ai;
  /** Попарный судья (шаг judge_pairwise); нет — без судьи */
  judge?: Parameters<typeof judgeSides>[0];
  models: { main: string; alt?: string; judge?: string };
}

const emptyPath = (status: PathStatus, reason: string): PathResult => ({ status, reason, text: "", voice: null, lengthRatio: null, factsLost: [], attempts: 0, costUsd: 0, calls: 0 });
const words = (s: string) => fold(s).match(/[\p{L}\p{N}]+/gu)?.length ?? 0;

function measured(text: string, src: ChapterSource, lang: AssembleLang, facts: readonly string[]): Pick<PathResult, "text" | "voice" | "lengthRatio" | "factsLost"> {
  const answers = src.stories.flatMap((s) => s.answers);
  const srcWords = words(src.stories.map((s) => s.text).join("\n"));
  return { text, voice: text.trim() ? voiceMetric(text, answers, rulesOf(lang)?.stemOf).share : null, lengthRatio: srcWords ? words(text) / srcWords : null, factsLost: lostEtalon(facts, text) };
}

const failReason = (e: unknown) => (e instanceof AiUnavailableError ? `сбой ИИ: ${e.attempts.map((a) => `${a.model} — ${a.reason}`).join("; ").slice(0, 200) || e.message}` : `ошибка: ${e instanceof Error ? e.message : String(e)}`.slice(0, 240));

type Edited = AiOutput<"edit">;

/** Редактор, как в конвейере (edit v2: ответ и уточнения) — общий шаг обоих путей. */
export async function editStories(ai: Ai, src: ChapterSource): Promise<Edited[]> {
  const out: Edited[] = [];
  for (const s of src.stories) {
    out.push(
      await ai.run("edit", {
        transcript: s.answers[0] ?? s.text,
        storytellerName: src.storytellerName,
        questionText: s.question,
        block: src.block,
        followups: s.followups.map((f) => ({ followupQuestion: f.question, answer: f.answer })),
      }),
    );
  }
  return out;
}

/**
 * Источник главы на языке рассказа — как у сервера (origin.ts → originalText): текст редактора, если он остался на языке
 * рассказчика (редактор вплёл уточнения, язык не тронул), иначе сами слова рассказчика — ответ и ответы на уточнения.
 */
export function nativeSource(src: ChapterSource, lang: AssembleLang, edits: readonly Edited[] | null): ChapterSource {
  if (!edits) return src;
  return {
    ...src,
    stories: src.stories.map((s, i) => {
      const own = originalText({ answers: s.answers, textRu: edits[i]?.text_ru ?? s.text }, lang as BookLang);
      return own.lang === lang ? { ...s, text: own.text } : s;
    }),
  };
}

/** Путь 1: глава на языке рассказа — assemble с `lang`, проверки правилами языка, один повтор по замечанию. */
export async function pathNative(ai: Ai, src: ChapterSource, lang: AssembleLang, facts: readonly string[]): Promise<PathResult> {
  try {
    const a = await assembleWithRetry(ai, { ...src, lang, langRules: true });
    const fails = a.checks.issues.filter((i) => i.severity === "fail").map((i) => i.detail);
    return { ...measured(readerText(a.composed), src, lang, facts), status: a.checks.ok ? "ok" : "rejected", reason: fails.join("; ").slice(0, 400), attempts: a.attempts, costUsd: 0, calls: 0 };
  } catch (e) {
    return emptyPath("ai-failed", failReason(e));
  }
}

/** Есть ли путь «через русский» обратно на язык рассказа: пара перевода ru → язык и её промпт. */
export function viaRuAvailable(lang: AssembleLang, root = process.cwd()): { ok: boolean; reason: string } {
  const book = (BOOK_LANGS as readonly string[]).includes(lang);
  if (!book || !isTranslatePair("ru", lang as BookLang)) return { ok: false, reason: `пути нет: нет перевода ru → ${lang} (пары в TRANSLATE_PAIRS и prompts/translate.${lang}.md)` };
  if (!existsSync(path.join(root, "prompts", `translate.${lang}.md`))) return { ok: false, reason: `пути нет: нет prompts/translate.${lang}.md` };
  return { ok: true, reason: "" };
}

/**
 * Путь 2: через русский, как конвейер без флага. Текст редактора (text_ru: русский перевод рассказа или, если редактор
 * язык не тронул, рассказ как есть) → сборщик с базовым промптом и русскими проверками → перевод главы на язык рассказа.
 */
export async function pathViaRu(ai: Ai, src: ChapterSource, lang: AssembleLang, facts: readonly string[], edits: readonly Edited[]): Promise<PathResult> {
  const can = viaRuAvailable(lang);
  if (!can.ok) return emptyPath("unavailable", can.reason);
  try {
    const stories: SourceStory[] = src.stories.map((s, i) => {
      const edited = edits[i]!;
      return { ...s, text: edited.text_ru, title: edited.title, quote: edited.quote, facts: edited.facts, answers: [edited.text_ru], followups: [] };
    });
    const a = await assembleWithRetry(ai, { ...src, stories });
    const fails = a.checks.issues.filter((i) => i.severity === "fail").map((i) => i.detail);
    const back = await ai.run("translate", translateInput("ru", lang as BookLang, { text_ru: readerText(a.composed), title: "", quote: "", chapter: true as const }));
    return { ...measured(back.text_ko, src, lang, facts), status: a.checks.ok ? "ok" : "rejected", reason: fails.join("; ").slice(0, 400), attempts: a.attempts, costUsd: 0, calls: 0 };
  } catch (e) {
    return emptyPath("ai-failed", failReason(e));
  }
}

/** Основная модель на главе проиграла: глава отклонена или не собрана, потерян факт эталона, судья предпочёл путь через русский. */
export const nativeLoses = (native: PathResult, pairwise: PairwiseOutcome | null): boolean => native.status !== "ok" || native.factsLost.length > 0 || pairwise?.verdict === "via-ru";

export async function runLangChapter(ai: LangPathAi, p: LangPersona, ch: LangChapterSource): Promise<LangChapterResult> {
  const src = chapterSource(p, ch);
  const bucket = (): Spend => ({ usd: 0, calls: 0 });
  const spend = { native: bucket(), viaRu: bucket(), alt: bucket() };
  const timed = async (into: Spend, model: string, run: (m: Ai) => Promise<PathResult>, router: Ai): Promise<PathResult> => {
    const r = await run(metered(router, () => model, () => into));
    return { ...r, costUsd: into.usd, calls: into.calls };
  };
  // редактор — общий шаг; не ответил — глава на языке рассказа идёт из самих ответов, пути через русский нет
  let edits: Edited[] | null = null;
  let editFail = "";
  try {
    edits = await editStories(ai.main, src);
  } catch (e) {
    editFail = failReason(e);
  }
  const own = nativeSource(src, p.lang, edits);
  // Л4a: что редактор исказил (такие рассказы сборка получает словами рассказчика — speakerSource внутри assembleOnce)
  const notes = own.stories.flatMap((s) => editDamage(s, p.lang).map((d) => `${s.questionId ?? s.id}: ${d}`));
  const editor = { stories: own.stories.length, damaged: own.stories.filter((s) => editDamage(s, p.lang).length > 0).length, notes: notes.slice(0, 12) };
  const fedText = speakerSource(own, p.lang).stories.map((s) => s.text).join("\n");
  const native = await timed(spend.native, ai.models.main, (m) => pathNative(m, own, p.lang, ch.facts), ai.main);
  // где потерян факт: его не было уже во входе сборки (редактор исказил, страж не заметил) или его потеряла сборка
  const lostAt = native.factsLost.map((f) => `${f} — ${lostEtalon([f], fedText).length ? "вход сборки (редактор)" : "сборка"}`);
  const viaRu = edits ? await timed(spend.viaRu, ai.models.main, (m) => pathViaRu(m, src, p.lang, ch.facts, edits!), ai.main) : emptyPath(viaRuAvailable(p.lang).ok ? "ai-failed" : "unavailable", editFail);

  const base = { id: src.block, title: chapterTitle(src.block), stories: src.stories.map((s) => ({ id: s.id, question: s.question, answer: s.answers[0] ?? "", followups: s.followups.map((f) => ({ question: f.question, answer: f.answer })) })) };
  const judgePair = async (nativeText: string): Promise<PairwiseOutcome> => {
    // роль «chapter» — то, что проверяем (глава на языке рассказа), «stories» — то, с чем сравниваем (глава через русский)
    const r = await judgeSides(ai.judge!, base, { chapter: nativeText, stories: viaRu.text });
    return { verdict: r.verdict === "chapter" ? "native" : r.verdict === "stories" ? "via-ru" : "tie", agreed: r.agreed, reason: r.reason.replace(/«глава»/g, "«на языке рассказа»").replace(/«рассказы»/g, "«через русский»"), judge: r.judge || ai.models.judge || "" };
  };
  let pairwise: PairwiseOutcome | null = null;
  let pairwiseNote = "";
  if (!native.text.trim() || !viaRu.text.trim()) pairwiseNote = viaRu.status === "unavailable" ? "сравнивать не с чем: пути через русский нет" : "сравнивать нечего: одна из глав не собрана";
  else if (!ai.judge) pairwiseNote = "судья не задан";
  else {
    try {
      pairwise = await judgePair(native.text);
    } catch (e) {
      pairwiseNote = `судья не ответил: ${failReason(e)}`;
    }
  }

  const alt = ai.alt && nativeLoses(native, pairwise) ? await timed(spend.alt, ai.models.alt ?? "", (m) => pathNative(m, own, p.lang, ch.facts), ai.alt) : null;
  // основная проиграла судье — «исправила ли запасная» решает тоже судья, а не только проверки кодом
  let altPairwise: PairwiseOutcome | null = null;
  if (alt?.text.trim() && viaRu.text.trim() && ai.judge && pairwise?.verdict === "via-ru") {
    try {
      altPairwise = await judgePair(alt.text);
    } catch {
      altPairwise = null;
    }
  }
  return { persona: p.key, lang: p.lang, block: ch.block, title: chapterTitle(ch.block), stories: ch.stories.length, factsTotal: ch.facts.length, native, viaRu, pairwise, pairwiseNote, alt, altPairwise, editor, lostAt };
}

// ---------------- итог по языкам ----------------

export type ModelAdvice = "main" | "alt" | "none" | "no-data";

export interface LangSummary {
  lang: AssembleLang;
  chapters: number;
  /** Попарный судья: глава на языке рассказа против главы через русский */
  pairwise: { wins: number; ties: number; losses: number; unrated: number };
  native: { assembled: number; rejected: number; failed: number; voiceAvg: number | null; factsLost: number; factsTotal: number };
  viaRu: { available: boolean; reason: string; assembled: number; rejected: number; failed: number; voiceAvg: number | null; factsLost: number; factsTotal: number };
  /** 🔴 по фактам: глава на языке рассказа (рекомендованной моделью) потеряла факт эталона */
  factsRed: boolean;
  model: { advice: ModelAdvice; name: string; reason: string; mainLost: number; altTried: number; altFixed: number };
  /** Стоимость сборки книги (8 глав), USD: на языке рассказа основной и запасной моделью, через русский */
  costUsd: { nativeBook: number | null; altBook: number | null; viaRuBook: number | null };
  /**
   * Ступень «eval» ворот языка — Л5b (#1372, решение Данила 17.12) одно правило с карточкой /admin/languages
   * (lib/book/lang-gate.ts): pass — 0 потерь фактов на языке рассказа и доля побед по всему набору с нижней границей
   * 95 % интервала ≥ 50 %; fail; no-data. Проигранная судье глава язык не закрывает — gateNote.
   */
  gate: "pass" | "fail" | "no-data";
  /** Л5b: почему ворота такие — одной строкой */
  gateReason?: string;
  /** Л5b: замечание, которое ворота не закрывает (глава, где судья выбрал путь через русский) */
  gateNote?: string | null;
  /** Л4a (#1335): доля побед судьи с 95 % интервалом, как у ОТК (lib/otk/stats.ts); меньше PAIRWISE_MIN_CHAPTERS глав — «мало данных» */
  interval?: WinInterval;
  /** Л4a: сколько рассказов языка редактор исказил (они ушли в сборку словами рассказчика) */
  editor?: { stories: number; damaged: number };
}

/** Доля побед главы на языке рассказа: (победы + ½ ничьих) / n, 95 % интервал bootstrap и вердикт ОТК. */
export interface WinInterval {
  n: number;
  share: number;
  lo: number;
  hi: number;
  verdict: Verdict;
}

/** #1335: при меньшем числе оценённых глав интервал слишком широк — «мало данных». Л5b: константа — в правиле ворот. */
export { PAIRWISE_MIN_CHAPTERS };

export function winInterval(verdicts: readonly PairwiseOutcome["verdict"][]): WinInterval {
  const p = preference(verdicts.map((v) => (v === "native" ? "chapter" : v === "via-ru" ? "stories" : "tie")), { minChapters: PAIRWISE_MIN_CHAPTERS });
  return { n: p.n, share: p.share, lo: p.lo, hi: p.hi, verdict: p.verdict };
}

export interface LangPathsReport {
  schema: typeof LANG_PATHS_SCHEMA;
  generatedAt: string;
  commit: string | null;
  /** Ответы и главы из заглушки: цифры не показательны */
  mock: boolean;
  flag: "book_any_lang";
  models: LangPathAi["models"];
  costNote: string;
  langs: LangSummary[];
  chapters: LangChapterResult[];
  /** Главы, до которых прогон не дошёл за отведённое время («персонаж:раздел»): повтор прогона продолжит из кэша */
  skipped: string[];
  /** Л4a (#1335): доля побед судьи по всем главам набора (32) с 95 % интервалом */
  overall?: WinInterval;
  /** Л4a (#1335): смешанная речь (ru + kk) — куда ушла глава и что с «Голосом»; в ворота языков не входит */
  mixed?: MixedChapterResult[];
  /** Л4e (#1323): те же персонажи на уровне историй — история на языке рассказа против истории через русский */
  stories?: StoryPathsReport;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const okPath = (p: PathResult | null): p is PathResult => !!p && p.status === "ok" && p.factsLost.length === 0;

/**
 * Сводка языка. `overall` — доля побед по всему набору (ворота считаются по ней, lib/book/lang-gate.ts); нет — по главам
 * этого языка (прогон одного языка: обычно «мало данных»).
 */
export function summarizeLang(lang: AssembleLang, chapters: readonly LangChapterResult[], models: LangPathAi["models"], overall?: WinInterval): LangSummary {
  const own = chapters.filter((c) => c.lang === lang);
  const side = (pick: (c: LangChapterResult) => PathResult) => {
    const ps = own.map(pick);
    const withText = ps.filter((p) => p.text.trim());
    return {
      assembled: ps.filter((p) => p.status === "ok").length,
      rejected: ps.filter((p) => p.status === "rejected").length,
      failed: ps.filter((p) => p.status === "ai-failed").length,
      voiceAvg: avg(withText.map((p) => p.voice ?? 0)),
      factsLost: withText.reduce((n, p) => n + p.factsLost.length, 0),
      factsTotal: own.filter((c) => pick(c).text.trim()).reduce((n, c) => n + c.factsTotal, 0),
    };
  };
  const native = side((c) => c.native);
  const via = side((c) => c.viaRu);
  const unavailable = own.find((c) => c.viaRu.status === "unavailable");
  // модель: основная проиграла на главе → исправила ли запасная: собрала без потерь фактов, а если основная проиграла
  // судье — судья больше не выбирает главу через русский
  const lost = own.filter((c) => nativeLoses(c.native, c.pairwise));
  const tried = lost.filter((c) => c.alt);
  const altFixes = (c: LangChapterResult) => okPath(c.alt) && (c.pairwise?.verdict !== "via-ru" || (!!c.altPairwise && c.altPairwise.verdict !== "via-ru"));
  const fixed = tried.filter(altFixes);
  let advice: ModelAdvice;
  let reason: string;
  if (!own.length || own.every((c) => c.native.status === "ai-failed")) [advice, reason] = ["no-data", "главы не собраны: сбой ИИ"];
  else if (!lost.length) [advice, reason] = ["main", `${models.main} не проиграла ни на одной главе`];
  else if (!tried.length) [advice, reason] = ["no-data", `${models.main} проиграла на ${lost.length} из ${own.length} глав, запасную модель не пробовали`];
  else if (fixed.length === lost.length) [advice, reason] = ["alt", `${models.main} проиграла на ${lost.length} из ${own.length} глав; ${models.alt ?? "запасная"} исправила их все (факты без потерь, судья не выбирает путь через русский)`];
  else if (fixed.length > 0) [advice, reason] = ["alt", `${models.main} проиграла на ${lost.length} из ${own.length} глав; ${models.alt ?? "запасная"} исправила ${fixed.length} из ${tried.length}`];
  else [advice, reason] = ["none", `${models.main} проиграла на ${lost.length} из ${own.length} глав, ${models.alt ?? "запасная"} не исправила ни одной — дело в промпте, проверках или в самих рассказах, а не в модели`];

  // итог — по главам рекомендованной модели: там, где запасная исправила, берём её главу и её сравнение
  const eff = own.map((c) => (advice === "alt" && altFixes(c) ? { path: c.alt!, pw: c.altPairwise ?? c.pairwise } : { path: c.native, pw: c.pairwise }));
  const pairwise = {
    wins: eff.filter((e) => e.pw?.verdict === "native").length,
    ties: eff.filter((e) => e.pw?.verdict === "tie").length,
    losses: eff.filter((e) => e.pw?.verdict === "via-ru").length,
    unrated: own.filter((c) => !c.pairwise && c.native.text.trim() && c.viaRu.text.trim()).length,
  };
  const factsRed = eff.some((e) => e.path.text.trim() && e.path.factsLost.length > 0);
  const bookCost = (ps: PathResult[]) => (ps.length && ps.some((p) => p.calls > 0) ? ((ps.reduce((n, p) => n + p.costUsd, 0) / ps.length) * BOOK_CHAPTERS) : null);
  const nativeRun = own.map((c) => c.native).filter((p) => p.calls > 0);
  const altRun = own.map((c) => c.alt).filter((p): p is PathResult => !!p && p.calls > 0);
  const viaRun = own.map((c) => c.viaRu).filter((p) => p.calls > 0);
  // Л5b (#1372): ворота — по сумме (lib/book/lang-gate.ts): факты на языке рассказа + доля побед по всему набору;
  // глава, где судья выбрал путь через русский у обеих моделей, — замечание, не закрытие
  const interval = winInterval(effectiveVerdicts(own, advice));
  const g = gateOf({ factsLost: eff.reduce((n, e) => n + (e.path.text.trim() ? e.path.factsLost.length : 0), 0), assembled: eff.filter((e) => e.path.status === "ok").length, losses: pairwise.losses }, overall ?? interval);
  return {
    lang,
    chapters: own.length,
    pairwise,
    native,
    viaRu: { available: !unavailable, reason: unavailable?.viaRu.reason ?? "", ...via },
    factsRed,
    model: { advice, name: advice === "alt" ? (models.alt ?? "") : advice === "main" ? models.main : "", reason, mainLost: lost.length, altTried: tried.length, altFixed: fixed.length },
    costUsd: { nativeBook: bookCost(nativeRun), altBook: bookCost(altRun), viaRuBook: bookCost(viaRun) },
    gate: g.state,
    interval,
    editor: { stories: own.reduce((n, c) => n + (c.editor?.stories ?? 0), 0), damaged: own.reduce((n, c) => n + (c.editor?.damaged ?? 0), 0) },
    gateReason: g.reason,
    gateNote: g.note,
  };
}

function gateOf(i: { factsLost: number; assembled: number; losses: number }, overall: WinInterval | undefined): LangGateResult {
  return langGate({ ...i, overall: overall ?? null });
}

/** Вердикты судьи по главам рекомендованной модели (где запасная исправила главу — её сравнение) — те же, что в «победы / ничьи / поражения». */
function effectiveVerdicts(own: readonly LangChapterResult[], advice: ModelAdvice): PairwiseOutcome["verdict"][] {
  const altFixes = (c: LangChapterResult) => okPath(c.alt) && (c.pairwise?.verdict !== "via-ru" || (!!c.altPairwise && c.altPairwise.verdict !== "via-ru"));
  return own.map((c) => (advice === "alt" && altFixes(c) ? (c.altPairwise ?? c.pairwise) : c.pairwise)).filter((pw): pw is PairwiseOutcome => !!pw).map((pw) => pw.verdict);
}

export interface RunLangPathsOptions {
  /** Языки набора; по умолчанию все ASSEMBLE_LANGS, у которых есть персонажи */
  langs?: readonly AssembleLang[];
  personas?: readonly string[];
  dir?: string;
  mock?: boolean;
  commit?: string | null;
  now?: () => Date;
  log?: (line: string) => void;
  /**
   * Сколько минут можно начинать новые главы (eval на PR идёт в общей задаче с лимитом времени). Не успели — главы в
   * `skipped`; ответы ИИ уже в кэше, повтор прогона продолжит с того же места. Нет — без ограничения.
   */
  maxMinutes?: number;
  /** Л4a: сколько глав считаем сразу (mapLimit; темп запросов держит роутер). По умолчанию 1 — по очереди. */
  concurrency?: number;
  /** Л4a: персонажи смешанной речи (eval/personas/langs/mixed); по умолчанию — все, если набор идёт целиком; [] — не гонять */
  mixed?: readonly string[];
  mixedDir?: string;
  /** Л4e: истории двумя путями (eval/story-paths.ts); по умолчанию — нет (их включает прогон eval: runLangPathsEval) */
  stories?: boolean;
  /** Л6b: в историях — перевод с оригинала по правилам языка назначения; false — без него (EVAL_STORY_PAIR=0) */
  storyPair?: boolean;
}

export async function runLangPaths(ai: LangPathAi, o: RunLangPathsOptions = {}): Promise<LangPathsReport> {
  const keys = (o.personas?.length ? [...o.personas] : listLangPersonas(o.dir)).sort();
  const personas = keys.map((k) => loadLangPersona(k, o.dir)).filter((p) => !o.langs?.length || o.langs.includes(p.lang));
  const skipped: string[] = [];
  const started = Date.now();
  const late = () => o.maxMinutes !== undefined && Date.now() - started > o.maxMinutes * 60_000;
  // Л4a: главы — по нескольку сразу (32 главы по очереди не укладывались в отведённое время), результат — в порядке набора
  const jobs = personas.flatMap((p) => p.chapters.map((ch) => ({ p, ch })));
  const done = await mapLimit(jobs, o.concurrency ?? 1, async ({ p, ch }) => {
    if (late()) {
      skipped.push(`${p.key}:${ch.block}`);
      return null;
    }
    const r = await runLangChapter(ai, p, ch);
    o.log?.(
      `[lang-paths] ${p.key} · ${r.title}: на языке — ${r.native.status}${r.native.factsLost.length ? `, потеряно ${r.lostAt?.join(", ")}` : ""}; через русский — ${r.viaRu.status}${r.viaRu.factsLost.length ? `, потеряно ${r.viaRu.factsLost.length}` : ""}; судья — ${r.pairwise?.verdict ?? r.pairwiseNote}${r.alt ? `; запасная модель — ${r.alt.status}` : ""}${r.editor?.damaged ? `; редактор исказил ${r.editor.damaged} из ${r.editor.stories} рассказов (${r.editor.notes.slice(0, 3).join(" | ")})` : ""}`,
    );
    return r;
  });
  const chapters = done.filter((c): c is LangChapterResult => !!c);
  skipped.sort((a, b) => jobs.findIndex((j) => `${j.p.key}:${j.ch.block}` === a) - jobs.findIndex((j) => `${j.p.key}:${j.ch.block}` === b));
  const perLang = ASSEMBLE_LANGS.filter((l) => chapters.some((c) => c.lang === l)).map((l) => summarizeLang(l, chapters, ai.models));
  const overall = winInterval(perLang.flatMap((l) => effectiveVerdicts(chapters.filter((c) => c.lang === l.lang), l.model.advice)));
  // Л5b (#1372): ворота каждого языка — по доле побед всего набора
  const langs = perLang.map((l) => summarizeLang(l.lang, chapters, ai.models, overall));
  // смешанная речь — только когда набор идёт целиком (или персонажи названы явно)
  const mixedKeys = o.mixed ?? (o.personas?.length || o.langs?.length ? [] : listLangPersonas(o.mixedDir ?? LANG_MIXED_DIR));
  const mixed: MixedChapterResult[] = [];
  for (const k of mixedKeys) {
    const p = loadLangPersona(k, o.mixedDir ?? LANG_MIXED_DIR);
    for (const ch of p.chapters) {
      if (late()) {
        skipped.push(`${p.key}:${ch.block}`);
        continue;
      }
      const r = await runMixedChapter(ai.main, p, ch);
      mixed.push(r);
      o.log?.(`[lang-paths] смешанная речь · ${p.key} · ${r.title}: глава — ${r.origin} (доля kk ${Math.round(r.share.kk * 100)} %), ${r.status}, голос ${r.voice === null ? "—" : `${Math.round(r.voice * 100)} %`}${r.factsLost.length ? `, потеряно ${(r.lostAt ?? r.factsLost).join(", ")}` : ""}`);
    }
  }
  // Л4e (#1323): те же персонажи — истории двумя путями (редактор на языке рассказа против редактора по-русски + перевода)
  const stories = !o.stories ? undefined : await runStoryPaths(ai.main, personas, { concurrency: o.concurrency ?? 1, late, ...(o.log ? { log: o.log } : {}), ...(o.storyPair === false ? { pair: false } : {}) });
  if (stories) skipped.push(...stories.skipped.map((k) => `истории ${k}`));
  return { schema: LANG_PATHS_SCHEMA, generatedAt: (o.now?.() ?? new Date()).toISOString(), commit: o.commit ?? null, mock: o.mock ?? false, flag: "book_any_lang", models: ai.models, costNote: COST_NOTE, langs, chapters, skipped, overall, mixed, ...(stories ? { stories } : {}) };
}

// ---------------- Л4a (#1335): смешанная речь ----------------

/** Персонажи смешанной речи (ru + kk): отдельная папка — в 32 главы набора и в ворота языков они не входят. */
export const LANG_MIXED_DIR = path.join(LANG_PATHS_DIR, "mixed");

export interface MixedChapterResult {
  persona: string;
  block: LifeBlock;
  title: string;
  /** Доля слов языка в ответах главы (origin.ts → langShare) */
  share: { kk: number; ru: number };
  /** Куда ушла глава: язык оригинала, как его решает сервер (detectOrigin: большинство слов, порог ORIGIN_SHARE) */
  origin: BookLang;
  status: PathStatus;
  reason: string;
  voice: number | null;
  factsLost: string[];
  factsTotal: number;
  /** Сколько рассказов главы редактор исказил (только у главы на языке рассказа) */
  editorDamaged: number;
  /** Где потерян каждый факт: «факт — редактор | вход сборки (редактор) | сборка» */
  lostAt?: string[];
}

/**
 * Глава рассказчика со смешанной речью. Язык главы решает detectOrigin, как у сервера: ответы в основном казахские —
 * глава на казахском из слов рассказчика (как путь 1 набора, русские вставки остаются как сказаны); в основном русские —
 * обычная русская глава (текст редактора, русские проверки), казахские слова остаются как сказаны. «Голос» — против
 * ответов рассказчика, факты — эталон персонажа.
 */
export async function runMixedChapter(ai: Ai, p: LangPersona, ch: LangChapterSource): Promise<MixedChapterResult> {
  const src = chapterSource(p, ch);
  const said = src.stories.flatMap((s) => s.answers).join("\n");
  const share = { kk: langShare(said, "kk"), ru: langShare(said, "ru") };
  const origin = detectOrigin(src.stories, { spokenLangs: ["ru", "kk"], known: [...BOOK_LANGS] });
  const base = { persona: p.key, block: ch.block, title: chapterTitle(ch.block), share, origin, factsTotal: ch.facts.length };
  try {
    const edits = await editStories(ai, src);
    if (origin !== "ru") {
      const own = nativeSource(src, origin as AssembleLang, edits);
      const fed = speakerSource(own, origin as AssembleLang).stories.map((s) => s.text).join("\n");
      const r = await pathNative(ai, own, origin as AssembleLang, ch.facts);
      const lostAt = r.factsLost.map((f) => `${f} — ${lostEtalon([f], fed).length ? "вход сборки (редактор)" : "сборка"}`);
      return { ...base, status: r.status, reason: r.reason, voice: r.voice, factsLost: r.factsLost, editorDamaged: own.stories.filter((s) => editDamage(s, origin as AssembleLang).length > 0).length, lostAt };
    }
    // русская глава — обычный путь прода: текст редактора, русские проверки (страж слов рассказчика здесь не работает)
    const stories: SourceStory[] = src.stories.map((s, i) => ({ ...s, text: edits[i]!.text_ru, title: edits[i]!.title, quote: edits[i]!.quote, facts: edits[i]!.facts }));
    const a = await assembleWithRetry(ai, { ...src, stories });
    const text = readerText(a.composed);
    const fails = a.checks.issues.filter((i) => i.severity === "fail").map((i) => i.detail);
    const factsLost = lostEtalon(ch.facts, text);
    const edited = stories.map((s) => s.text).join("\n");
    const lostAt = factsLost.map((f) => `${f} — ${lostEtalon([f], edited).length ? "редактор" : "сборка"}`);
    return { ...base, status: a.checks.ok ? "ok" : "rejected", reason: fails.join("; ").slice(0, 400), voice: text.trim() ? voiceMetric(text, src.stories.flatMap((s) => s.answers)).share : null, factsLost, editorDamaged: 0, lostAt };
  } catch (e) {
    return { ...base, status: "ai-failed", reason: failReason(e), voice: null, factsLost: [], editorDamaged: 0 };
  }
}

// ---------------- отчёт ----------------

const LANG_RU: Record<AssembleLang, string> = { kk: "казахский (kk)", ko: "корейский (ko)", en: "английский (en)", uk: "украинский (uk)", tr: "турецкий (tr)" };
const pct = (x: number | null) => (x === null ? "—" : `${Math.round(x * 100)} %`);
const usd = (x: number | null) => (x === null ? "—" : `$${x < 0.01 ? x.toFixed(4) : x.toFixed(3)}`);
/** Ячейка «доля побед [95 %]»: 81 % [62–100 %] · лучше | мало данных */
const intervalCell = (i: WinInterval | undefined) => (!i || !i.n ? "—" : `${Math.round(i.share * 100)} % [${Math.round(i.lo * 100)}–${Math.round(i.hi * 100)} %] · ${i.n < PAIRWISE_MIN_CHAPTERS ? `мало данных (${i.n} < ${PAIRWISE_MIN_CHAPTERS})` : VERDICT_RU[i.verdict]}`);
const STATUS_RU: Record<PathStatus, string> = { ok: "собрана", rejected: "отклонена проверками", "ai-failed": "сбой ИИ", unavailable: "пути нет" };

/** Блок отчёта и комментария PR: таблица по языкам — победы / ничьи / поражения, 🔴 по фактам, модель, стоимость книги. */
export function renderLangPaths(r: LangPathsReport): string {
  const out: string[] = ["### 🌐 Языки двумя путями (Л2b-2 · флаг `book_any_lang`)", ""];
  out.push("Каждая глава собрана **на языке рассказа** (из слов рассказчика, `prompts/assemble.<lang>.md`) и **через русский** (редактор → русская глава → перевод обратно). Судья сравнивает две главы попарно на языке главы; факты — эталон персонажа (0 потерь); «Голос» — доля предложений почти дословно из ответов.");
  if (r.mock) out.push("", "⚠️ **mock, оценка не показательна** — главы из заглушки, судья не судит; прогон проверяет, что набор и отчёт работают.");
  out.push("", "| Язык | Глав | Судья: победы / ничьи / поражения | Доля побед [95 %] | Факты: на языке | Факты: через русский | Голос: на языке → через русский | Собрано: на языке · через русский | Модель сборки | Ворота eval |", "| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const l of r.langs) {
    const judged = l.pairwise.wins + l.pairwise.ties + l.pairwise.losses;
    const pair = !l.viaRu.available ? "⚪ пути через русский нет" : judged ? `**${l.pairwise.wins} / ${l.pairwise.ties} / ${l.pairwise.losses}**${l.pairwise.unrated ? ` (не оценено ${l.pairwise.unrated})` : ""}` : `⚪ не оценено${l.pairwise.unrated ? ` (${l.pairwise.unrated})` : ""}`;
    const facts = !l.native.factsTotal ? "⚪ глав нет" : l.factsRed ? `🔴 потеряно ${l.native.factsLost} из ${l.native.factsTotal}` : l.native.factsLost ? `🟢 0 потерь у ${r.models.alt ?? "запасной модели"} (у ${r.models.main} — ${l.native.factsLost})` : `🟢 0 потерь из ${l.native.factsTotal}`;
    const viaFacts = !l.viaRu.available ? "—" : !l.viaRu.factsTotal ? "глав нет" : `потеряно ${l.viaRu.factsLost} из ${l.viaRu.factsTotal}`;
    const model = l.model.advice === "main" ? `${l.model.name}` : l.model.advice === "alt" ? `**${l.model.name}** (вместо ${r.models.main})` : l.model.advice === "none" ? "⚠️ ни одна не исправила (замечание)" : "⚪ нет данных";
    const gate = (l.gate === "pass" ? "🟢 пройдены" : l.gate === "fail" ? "🔴 нет" : "⚪ нет данных") + (l.gateNote ? ` · ⚠️ ${l.gateNote}` : "");
    out.push(`| ${LANG_RU[l.lang]} | ${l.chapters} | ${pair} | ${intervalCell(l.interval)} | ${facts} | ${viaFacts} | ${pct(l.native.voiceAvg)} → ${l.viaRu.available ? pct(l.viaRu.voiceAvg) : "—"} | ${l.native.assembled} из ${l.chapters} · ${l.viaRu.available ? `${l.viaRu.assembled} из ${l.chapters}` : "—"} | ${model} | ${gate} |`);
  }
  out.push("", `**Ворота eval** (решение Данила 17.12, #1372; то же правило — на карточке \`/admin/languages\`): 🟢 — на языке рассказа не потерян ни один факт эталона **и** доля побед по всему набору — нижняя граница 95 % интервала не ниже 50 %. Глава, где судья выбрал путь через русский, язык не закрывает — она в воротах замечанием ⚠️.`);
  out.push("", `Модели: сборка — ${r.models.main}${r.models.alt ? `, запасная — ${r.models.alt}` : ""}; судья — ${r.models.judge ?? "нет"}. Победа — судья выбрал главу на языке рассказа; поражение — главу через русский.`);
  if (r.overall?.n) out.push("", `**Весь набор (${r.overall.n} глав с ответом судьи):** доля побед главы на языке рассказа — ${intervalCell(r.overall)}. Доля — (победы + ½ ничьих) / главы; интервал — 95 % bootstrap, как у ОТК; 50 % — паритет с путём через русский; меньше ${PAIRWISE_MIN_CHAPTERS} глав — «мало данных».`);
  const edited = r.langs.filter((l) => l.editor?.stories);
  if (edited.length) out.push("", `**Редактор (шаг edit, общий для обоих путей):** исказил слова рассказчика — ${edited.map((l) => `${l.lang} ${l.editor!.damaged} из ${l.editor!.stories} рассказов`).join(", ")}. Такие рассказы идут в сборку на языке рассказа словами рассказчика (ответ и ответы на уточнения), а не текстом редактора — что именно исказил, в таблице глав.`);
  out.push("", "**Модель и стоимость книги по языкам**", "", `| Язык | Решение | Книга на языке: ${r.models.main} | Книга на языке: ${r.models.alt ?? "запасная"} | Книга через русский |`, "| --- | --- | ---: | ---: | ---: |");
  for (const l of r.langs) out.push(`| ${LANG_RU[l.lang]} | ${l.model.reason} | ${usd(l.costUsd.nativeBook)} | ${usd(l.costUsd.altBook)} | ${usd(l.costUsd.viaRuBook)} |`);
  out.push("", `Стоимость — ${r.costNote}. Через русский дороже на вызовы редактора и перевода главы.`);
  const noPath = r.langs.filter((l) => !l.viaRu.available);
  if (r.skipped.length) out.push("", `⏳ Не успели за отведённое время: ${r.skipped.join(", ")} — ответы ИИ в кэше, повтор прогона (снять и поставить метку \`eval\`) продолжит с этого места.`);
  if (noPath.length) out.push("", `⚪ ${noPath.map((l) => LANG_RU[l.lang]).join(", ")}: пути через русский нет — нет перевода ru → язык (пары в TRANSLATE_PAIRS и prompts/translate.<lang>.md). Сравнить не с чем — у языка только главы на языке рассказа (факты, «Голос», проверки); попарный судья появится вместе с переводом ru → язык.`);

  if (r.mixed?.length) {
    out.push("", "**Смешанная речь (ru + kk)** — куда уходит глава и что с «Голосом» (в ворота языков не входит):", "", "| Персонаж · глава | Доля слов kk / ru | Глава ушла | Итог | Голос | Факты |", "| --- | --- | --- | --- | --- | --- |");
    for (const m of r.mixed) {
      // глава на языке рассказа — тот же путь, что у ворот (🔴); русская глава — обычный русский путь прода: его потери
      // считает основной набор eval («Факты потеряны»), здесь — ⚠️ и шаг, на котором факт пропал
      const lost = (m.lostAt?.length ? m.lostAt : m.factsLost).join(", ");
      const facts = m.factsLost.length ? (m.origin === "ru" ? `⚠️ русский путь, потеряно: ${lost}` : `🔴 потеряно: ${lost}`) : m.status === "ai-failed" ? "—" : `🟢 0 потерь из ${m.factsTotal}`;
      out.push(`| ${m.persona} · ${m.title} | ${pct(m.share.kk)} / ${pct(m.share.ru)} | ${m.origin === "ru" ? "русская глава (через редактора)" : `на языке рассказа (${m.origin})`} | ${STATUS_RU[m.status]}${m.status !== "ok" && m.reason ? ` · ${m.reason.replace(/\|/g, "/").replace(/\n/g, " ").slice(0, 160)}` : ""} | ${pct(m.voice)} | ${facts} |`);
    }
  }
  if (r.stories?.chapters.length) out.push("", renderStoryPaths(r.stories, r.mock));
  out.push("", "<details><summary>Главы: что потеряно, что сказал судья</summary>", "", "| Персонаж · глава | На языке рассказа | Через русский | Судья | Запасная модель | Редактор исказил |", "| --- | --- | --- | --- | --- | --- |");
  const cell = (p: PathResult, lostAt?: readonly string[]) => `${STATUS_RU[p.status]}${p.text.trim() ? ` · голос ${pct(p.voice)} · длина ${p.lengthRatio?.toFixed(2) ?? "—"}` : ""}${p.factsLost.length ? ` · потеряно: ${(lostAt?.length ? lostAt : p.factsLost).join(", ")}` : ""}${p.status !== "ok" && p.reason ? ` · ${p.reason.replace(/\|/g, "/").replace(/\n/g, " ").slice(0, 220)}` : ""}`;
  for (const c of r.chapters) {
    const judge = c.pairwise ? `${c.pairwise.verdict === "native" ? "на языке рассказа" : c.pairwise.verdict === "via-ru" ? "через русский" : "равно"}${c.pairwise.agreed ? "" : " (порядки не согласились)"} — ${c.pairwise.reason.replace(/\|/g, "/").replace(/\n/g, " ").slice(0, 240)}` : c.pairwiseNote;
    const edit = !c.editor ? "—" : c.editor.damaged ? `${c.editor.damaged} из ${c.editor.stories}: ${c.editor.notes.join("; ").replace(/\|/g, "/").slice(0, 260)}` : `0 из ${c.editor.stories}`;
    out.push(`| ${c.persona} · ${c.title} | ${cell(c.native, c.lostAt)} | ${cell(c.viaRu)} | ${judge} | ${c.alt ? `${cell(c.alt)}${c.altPairwise ? ` · судья: ${c.altPairwise.verdict === "native" ? "на языке рассказа" : c.altPairwise.verdict === "via-ru" ? "через русский" : "равно"}` : ""}` : "—"} | ${edit} |`);
  }
  out.push("", "</details>");
  // начало каждой главы на языке рассказа — посмотреть глазами (носителю): стиль речи, связки, слова рассказчика
  const shown = r.chapters.filter((c) => c.native.text.trim());
  if (shown.length && !r.mock) {
    out.push("", "<details><summary>Главы на языке рассказа: начало (вымышленные персонажи)</summary>", "");
    for (const c of shown) out.push(`- **${c.persona} · ${c.title}** (${STATUS_RU[c.native.status]}): ${c.native.text.replace(/\s+/g, " ").trim().slice(0, 260)}…`);
    out.push("", "</details>");
  }
  return out.join("\n");
}

/** Короткая строка в журнал прогона. */
export function langPathsLine(r: LangPathsReport): string {
  return `[lang-paths] ${r.langs.map((l) => `${l.lang}: судья ${l.pairwise.wins}/${l.pairwise.ties}/${l.pairwise.losses}, факты ${l.factsRed ? "🔴" : "ок"} (${l.native.factsLost} из ${l.native.factsTotal}), голос ${pct(l.native.voiceAvg)}, модель ${l.model.advice}, ворота ${l.gate}${l.editor?.stories ? `, редактор исказил ${l.editor.damaged}/${l.editor.stories}` : ""}`).join(" · ")}${r.overall?.n ? ` · весь набор: ${intervalCell(r.overall)}` : ""}`;
}

/**
 * Отчёт для карточки ворот Л2e (`/admin/languages`): формат `LangReport` версии 1 из app/admin/languages/_lib/model.ts —
 * по языку: победы / ничьи / поражения судьи, число потерянных фактов (🔴, если > 0) и число глав. Считается по главам
 * рекомендованной модели — те же цифры, что в таблице отчёта. Формат — контракт с Л2e: поля не переименовывать.
 */
export interface LangGateReport {
  version: 1;
  at: string;
  sha: string | null;
  langs: Partial<Record<AssembleLang, { wins: number; ties: number; losses: number; factsRed: number; chapters: number }>>;
  /** Л5b (#1372): доля побед по всему набору с 95 % интервалом — по ней ворота карточки (lib/book/lang-gate.ts) */
  overall?: { n: number; share: number; lo: number; hi: number };
}

export function langGateReport(r: LangPathsReport): LangGateReport {
  const langs: LangGateReport["langs"] = {};
  for (const l of r.langs) {
    // потери фактов у глав рекомендованной модели: где запасная исправила главу, её потери — ноль
    const lost = r.chapters.filter((c) => c.lang === l.lang).reduce((n, c) => n + (l.model.advice === "alt" && c.alt && c.alt.status === "ok" && !c.alt.factsLost.length ? 0 : c.native.factsLost.length), 0);
    langs[l.lang] = { wins: l.pairwise.wins, ties: l.pairwise.ties, losses: l.pairwise.losses, factsRed: l.factsRed ? Math.max(1, lost) : 0, chapters: l.chapters };
  }
  const o = r.overall;
  return { version: 1, at: r.generatedAt, sha: r.commit, langs, ...(o?.n ? { overall: { n: o.n, share: o.share, lo: o.lo, hi: o.hi } } : {}) };
}

/** Куда карточка ворот смотрит локально (папка в .gitignore) и снимок в репозитории. */
export const LANG_GATE_LOCAL = path.join("eval", "reports", "langs-two-ways.json");
export const LANG_GATE_BASELINE = path.join("eval", "baseline", "langs-two-ways.json");
/** Файл для карточки ворот рядом с JSON прогона: report.json → report.langs-two-ways.json */
export const langGateFile = (json: string) => json.replace(/\.json$/, "") + ".langs-two-ways.json";

/** Файл результата рядом с JSON прогона: report.json → report.lang-paths.json (полный отчёт набора). */
export const langPathsFile = (json: string) => json.replace(/\.json$/, "") + ".lang-paths.json";

/** Форма файла для чтения (карточка ворот, сравнение прогонов): только знакомая схема, иначе null. */
export function parseLangPathsReport(raw: unknown): LangPathsReport | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<LangPathsReport>;
  if (o.schema !== LANG_PATHS_SCHEMA || !Array.isArray(o.langs) || !Array.isArray(o.chapters)) return null;
  return { ...(o as LangPathsReport), skipped: Array.isArray(o.skipped) ? o.skipped : [] };
}
