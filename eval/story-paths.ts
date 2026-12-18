// Л4e (#1323, флаг book_any_lang): набор «Языки двумя путями» на уровне ИСТОРИЙ.
//
// Глава уже собирается на языке рассказа (Л2b-1, Л4a). Здесь — отдельная история (ответ на вопрос): тот же персонаж набора
// (eval/personas/langs), каждая его история идёт двумя путями, как в конвейере:
//   1) на языке рассказа (Л4e): редактор с `lang` (prompts/edit.native.md) пишет историю на языке рассказа, правила без ИИ
//      и сторож Л4a (finishNative: исказил слова рассказчика — история его словами) — это и есть текст истории;
//   2) через русский (как до Л4e): редактор пишет русский текст (тот же вызов, что у глав набора, — из кэша), перевод
//      истории ru → язык рассказа (translate, как перевод истории в книге с этим языком).
// Л6b (#1382): 3) перевод истории с оригинала на второй язык книги (ko; у корейского рассказа — kk) по правилам языка
//   назначения (lib/pipeline/pair-rules.ts — тот же путь, что в конвейере): годы оригинала — 0 потерь, сколько замечаний
//   осталось после правил и сколько раз понадобился повтор. Одна история на главу (первая с годом цифрами) — лимит задания
//   eval 30 мин. EVAL_STORY_PAIR=0 — без него.
// Метрики — по тексту истории на языке рассказа против слов рассказчика: факты эталона главы (имя, место, год, число —
// как сказаны) по всем историям главы вместе; «Голос» — доля предложений почти дословно из ответов. Плюс «русский одним
// шагом»: сколько вызовов нужно книге с русским — на языке рассказа 1 перевод (язык → ru), через русский 0 (редактор),
// но язык рассказа — ещё 1 перевод назад. Судьи нет (дорого): решение по фактам и «Голосу».
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, isTranslatePair, translateInput, type AiInput, type AiOutput } from "@/lib/ai/types";
import { rulesOf, type AssembleLang } from "@/lib/book/assemble/lang-rules";
import { voiceMetric } from "@/lib/book/assemble/metrics";
import { finishNative } from "@/lib/pipeline/steps/edit";
import { lostYears, translatePair } from "@/lib/pipeline/pair-rules";
import type { BookLang, LifeBlock } from "@/lib/types";
import { mapLimit } from "./concurrency";
import { lostEtalon, type LangChapterSource, type LangPersona } from "./lang-paths";

type Ai = Pick<AiRouter, "run">;

export interface StoryPathResult {
  status: "ok" | "ai-failed" | "unavailable";
  reason: string;
  /** Тексты историй главы на языке рассказа, через пустую строку */
  text: string;
  voice: number | null;
  factsLost: string[];
  /** Историй, где сторож Л4a заменил текст редактора словами рассказчика (только путь на языке рассказа) */
  guarded: number;
  /** Л6b: тексты историй по одной (путь на языке рассказа) — для перевода с оригинала */
  parts?: string[];
}

/** Л6b: перевод историй главы с оригинала на второй язык (правила языка назначения). */
export interface StoryPairResult {
  status: "ok" | "ai-failed" | "skipped";
  to: BookLang | null;
  /** Годы оригинала цифрами, пропавшие в переводе после правил */
  yearsLost: string[];
  /** Замечаний major после правил (старшинство, родство, год) */
  majorLeft: number;
  /** Историй, где понадобился повтор с замечанием */
  retried: number;
}

export interface StoryChapterResult {
  persona: string;
  lang: AssembleLang;
  block: LifeBlock;
  stories: number;
  factsTotal: number;
  native: StoryPathResult;
  viaRu: StoryPathResult;
  /** Л6b: перевод с оригинала; нет — замер выключен */
  pair?: StoryPairResult;
}

export interface StoryLangSummary {
  lang: AssembleLang;
  chapters: number;
  stories: number;
  factsTotal: number;
  native: { factsLost: number; voiceAvg: number | null; guarded: number; failed: number };
  viaRu: { available: boolean; factsLost: number; voiceAvg: number | null; failed: number };
  /** Л6b: перевод с оригинала — на какой язык, сколько годов потеряно, замечаний major, повторов; null — замера нет */
  pair: { to: BookLang | null; yearsLost: number; majorLeft: number; retried: number; failed: number } | null;
  /** 🟢 на языке рассказа (и в переводе с оригинала — годы) не потеряно ни одного факта; 🔴 — потеряно; ⚪ — нет данных */
  gate: "pass" | "fail" | "no-data";
}

export interface StoryPathsReport {
  langs: StoryLangSummary[];
  chapters: StoryChapterResult[];
  skipped: string[];
}

const failReason = (e: unknown) => (e instanceof AiUnavailableError ? `сбой ИИ: ${e.message}` : `ошибка: ${e instanceof Error ? e.message : String(e)}`).slice(0, 200);
const avg = (xs: readonly (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

/** Вход редактора истории — как в конвейере (edit v2: основной ответ и пары «уточнение → ответ»). */
export function storyEditInput(p: LangPersona, block: LifeBlock, s: LangChapterSource["stories"][number]): AiInput<"edit"> {
  return {
    transcript: s.answer,
    storytellerName: p.name,
    questionText: s.question,
    block,
    followups: s.followups.map((f) => ({ followupQuestion: f.question, answer: f.answer })),
  };
}

function measured(texts: readonly string[], answers: readonly string[], lang: AssembleLang, facts: readonly string[]): Pick<StoryPathResult, "text" | "voice" | "factsLost"> {
  const text = texts.filter((t) => t.trim()).join("\n\n");
  return { text, voice: text.trim() ? voiceMetric(text, [...answers], rulesOf(lang)?.stemOf).share : null, factsLost: lostEtalon(facts, text) };
}

/** Путь 1 (Л4e): история на языке рассказа — редактор с `lang`, finishNative (правила без ИИ + сторож Л4a). */
export async function storiesNative(ai: Ai, p: LangPersona, ch: LangChapterSource): Promise<StoryPathResult> {
  const answers = ch.stories.flatMap((s) => [s.answer, ...s.followups.map((f) => f.answer)]);
  try {
    const texts: string[] = [];
    let guarded = 0;
    for (const s of ch.stories) {
      const raw: AiOutput<"edit"> = await ai.run("edit", { ...storyEditInput(p, ch.block, s), lang: p.lang as BookLang });
      const own = finishNative(raw, { lang: p.lang as Exclude<BookLang, "ru">, parts: [s.answer, ...s.followups.map((f) => f.answer)], questions: s.followups.map((f) => f.question) });
      if (own.damage.length) guarded += 1;
      texts.push(own.text);
    }
    return { status: "ok", reason: "", guarded, parts: texts, ...measured(texts, answers, p.lang, ch.facts) };
  } catch (e) {
    return { status: "ai-failed", reason: failReason(e), text: "", voice: null, factsLost: [], guarded: 0 };
  }
}

/** Путь 2 (до Л4e): редактор пишет русский текст, история переводится ru → язык рассказа. */
export async function storiesViaRu(ai: Ai, p: LangPersona, ch: LangChapterSource): Promise<StoryPathResult> {
  if (!isTranslatePair("ru", p.lang as BookLang)) return { status: "unavailable", reason: `нет перевода ru → ${p.lang}`, text: "", voice: null, factsLost: [], guarded: 0 };
  const answers = ch.stories.flatMap((s) => [s.answer, ...s.followups.map((f) => f.answer)]);
  try {
    const texts: string[] = [];
    for (const s of ch.stories) {
      const ru = await ai.run("edit", storyEditInput(p, ch.block, s));
      const back = await ai.run("translate", translateInput("ru", p.lang as BookLang, { text_ru: ru.text_ru, title: ru.title, quote: ru.quote ?? "" }));
      texts.push(back.text_ko);
    }
    return { status: "ok", reason: "", guarded: 0, ...measured(texts, answers, p.lang, ch.facts) };
  } catch (e) {
    return { status: "ai-failed", reason: failReason(e), text: "", voice: null, factsLost: [], guarded: 0 };
  }
}

/** Второй язык книги для замера Л6b: корейский (самые строгие правила: старшинство, годы 년, имена), у корейского — kk. */
export const pairTarget = (lang: string): BookLang => (lang === "ko" ? "kk" : "ko");

/** Путь 3 (Л6b): истории на языке рассказа → второй язык, по правилам языка назначения (как конвейер). */
export async function storiesPair(ai: Ai, p: LangPersona, native: StoryPathResult): Promise<StoryPairResult> {
  const from = p.lang as BookLang;
  const to = pairTarget(p.lang);
  if (native.status !== "ok" || !native.parts?.length || !isTranslatePair(from, to)) return { status: "skipped", to: null, yearsLost: [], majorLeft: 0, retried: 0 };
  try {
    const yearsLost: string[] = [];
    let majorLeft = 0;
    let retried = 0;
    // экономия прогона (лимит задания eval — 30 мин): одна история главы — первая, где есть год цифрами (ворота — по годам)
    const withYear = native.parts.find((t) => /(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/.test(t));
    if (!withYear) return { status: "ok", to, yearsLost: [], majorLeft: 0, retried: 0 };
    for (const text of [withYear]) {
      const src = { text, title: "", quote: "" };
      const t = await translatePair((input) => ai.run("translate", input), from, to, src, { names: [], required: [] });
      yearsLost.push(...lostYears(src, t.out));
      majorLeft += t.left.filter((l) => l.severity === "major").length;
      if (t.retry) retried += 1;
    }
    return { status: "ok", to, yearsLost, majorLeft, retried };
  } catch {
    return { status: "ai-failed", to, yearsLost: [], majorLeft: 0, retried: 0 };
  }
}

export function summarizeStoryLang(lang: AssembleLang, chapters: readonly StoryChapterResult[]): StoryLangSummary {
  const own = chapters.filter((c) => c.lang === lang);
  const ok = own.filter((c) => c.native.status === "ok");
  const via = own.filter((c) => c.viaRu.status === "ok");
  const lost = ok.reduce((n, c) => n + c.native.factsLost.length, 0);
  const pairDone = own.map((c) => c.pair).filter((x): x is StoryPairResult => x?.status === "ok");
  const pairFailed = own.filter((c) => c.pair?.status === "ai-failed").length;
  const pairLost = pairDone.reduce((n, x) => n + x.yearsLost.length, 0);
  return {
    lang,
    chapters: own.length,
    stories: own.reduce((n, c) => n + c.stories, 0),
    factsTotal: own.reduce((n, c) => n + c.factsTotal, 0),
    native: { factsLost: lost, voiceAvg: avg(ok.map((c) => c.native.voice)), guarded: ok.reduce((n, c) => n + c.native.guarded, 0), failed: own.length - ok.length },
    viaRu: { available: own.some((c) => c.viaRu.status !== "unavailable"), factsLost: via.reduce((n, c) => n + c.viaRu.factsLost.length, 0), voiceAvg: avg(via.map((c) => c.viaRu.voice)), failed: own.filter((c) => c.viaRu.status === "ai-failed").length },
    pair: pairDone.length || pairFailed
      ? {
          to: pairDone[0]?.to ?? null,
          yearsLost: pairLost,
          majorLeft: pairDone.reduce((n, x) => n + x.majorLeft, 0),
          retried: pairDone.reduce((n, x) => n + x.retried, 0),
          failed: pairFailed,
        }
      : null,
    gate: !ok.length ? "no-data" : lost || pairLost ? "fail" : "pass",
  };
}

export async function runStoryPaths(
  ai: Ai,
  personas: readonly LangPersona[],
  /** pair: false — без замера Л6b (перевод с оригинала) */
  o: { concurrency?: number; late?: () => boolean; log?: (line: string) => void; pair?: boolean } = {},
): Promise<StoryPathsReport> {
  const jobs = personas.flatMap((p) => p.chapters.map((ch) => ({ p, ch })));
  const skipped: string[] = [];
  const done = await mapLimit(jobs, o.concurrency ?? 1, async ({ p, ch }) => {
    if (o.late?.()) {
      skipped.push(`${p.key}:${ch.block}`);
      return null;
    }
    const [native, viaRu] = [await storiesNative(ai, p, ch), await storiesViaRu(ai, p, ch)];
    const pair = o.pair === false ? undefined : await storiesPair(ai, p, native);
    const r: StoryChapterResult = { persona: p.key, lang: p.lang, block: ch.block, stories: ch.stories.length, factsTotal: ch.facts.length, native, viaRu, ...(pair ? { pair } : {}) };
    o.log?.(`[story-paths] ${p.key} · ${ch.block}: на языке — ${native.status}${native.factsLost.length ? `, потеряно ${native.factsLost.join(", ")}` : ""}${native.guarded ? `, сторож ${native.guarded}` : ""}; через русский — ${viaRu.status}${viaRu.factsLost.length ? `, потеряно ${viaRu.factsLost.length}` : ""}`);
    return r;
  });
  const chapters = done.filter((c): c is StoryChapterResult => !!c);
  const langs = [...new Set(chapters.map((c) => c.lang))].map((l) => summarizeStoryLang(l, chapters));
  return { langs, chapters, skipped };
}

const LANG_RU: Record<string, string> = { kk: "казахский", ko: "корейский", en: "английский", uk: "украинский", tr: "турецкий" };
const pct = (x: number | null) => (x === null ? "—" : `${Math.round(x * 100)} %`);

export function renderStoryPaths(r: StoryPathsReport, mock = false): string {
  const out = ["#### 📄 Истории двумя путями (Л4e · флаг `book_any_lang`)", ""];
  out.push("Каждая история персонажа — **на языке рассказа** (редактор с `lang`, `prompts/edit.native.md`, сторож Л4a) и **через русский** (редактор пишет по-русски → перевод истории обратно). Факты — эталон главы по всем её историям (0 потерь); «Голос» — доля предложений почти дословно из ответов.");
  if (mock) out.push("", "⚠️ **mock, оценка не показательна** — проверка, что набор и отчёт работают.");
  out.push("", "| Язык | Историй | Факты: на языке | Факты: через русский | Голос: на языке → через русский | Сторож Л4a | Ворота |", "| --- | ---: | --- | --- | --- | ---: | --- |");
  for (const l of r.langs) {
    // все главы языка упали (сбой ИИ) — данных нет, не «0 потерь»
    const none = l.native.failed >= l.chapters;
    const facts = !l.factsTotal ? "⚪ эталона нет" : none ? "⚪ нет данных" : l.native.factsLost ? `🔴 потеряно ${l.native.factsLost} из ${l.factsTotal}` : `🟢 0 из ${l.factsTotal}`;
    const via = !l.viaRu.available ? "⚪ пути нет" : l.viaRu.failed >= l.chapters ? "⚪ нет данных" : `${l.viaRu.factsLost} из ${l.factsTotal}`;
    const gate = l.gate === "pass" ? "🟢" : l.gate === "fail" ? "🔴" : "⚪";
    out.push(`| ${LANG_RU[l.lang] ?? l.lang} | ${l.stories} | ${facts}${l.native.failed ? ` (сбой ИИ: ${l.native.failed} гл.)` : ""} | ${via} | ${pct(l.native.voiceAvg)} → ${l.viaRu.available ? pct(l.viaRu.voiceAvg) : "—"} | ${l.native.guarded} | ${gate} |`);
  }
  // Л6b: перевод истории с оригинала по правилам языка назначения
  const pairs = r.langs.filter((l) => l.pair);
  if (pairs.length) {
    out.push("", "**Перевод истории с оригинала** (Л6b · правила языка назначения: годы, старшинство, родство, имена — `lib/pipeline/pair-rules.ts`). Годы оригинала — 0 потерь (входят в ворота).", "", "| Пара | Годы | Замечаний после правил | Повторов |", "| --- | --- | ---: | ---: |");
    for (const l of pairs) {
      const x = l.pair!;
      const years = x.failed && !x.to ? "⚪ нет данных" : x.yearsLost ? `🔴 потеряно ${x.yearsLost}` : "🟢 0";
      out.push(`| ${l.lang} → ${x.to ?? "—"} | ${years}${x.failed ? ` (сбой ИИ: ${x.failed} гл.)` : ""} | ${x.majorLeft} | ${x.retried} |`);
    }
  }
  if (r.skipped.length) out.push("", `⏳ Не успели: ${r.skipped.join(", ")} — повтор прогона продолжит из кэша.`);
  const yl = r.chapters.filter((c) => c.pair?.yearsLost.length);
  if (yl.length) out.push("", "<details><summary>Где перевод с оригинала потерял год</summary>", "", ...yl.map((c) => `- ${c.persona} · ${c.block} → ${c.pair!.to}: ${c.pair!.yearsLost.join(", ")}`), "", "</details>");
  const lost = r.chapters.filter((c) => c.native.factsLost.length);
  if (lost.length) out.push("", "<details><summary>Где история на языке рассказа потеряла факт</summary>", "", ...lost.map((c) => `- ${c.persona} · ${c.block}: ${c.native.factsLost.join(", ")}`), "", "</details>");
  return out.join("\n");
}
