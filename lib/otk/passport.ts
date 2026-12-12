// ОТК: «Паспорт качества» (docs/v2/QUALITY_OTK.md §7) — сводка по любому числу книг одной формой.
//   passport(results)      — цифры: доля глав, показанных главой (по языкам), «глава против рассказов», факты, голос…
//   criterionRows(p)       — строка на каждый критерий спецификации: значение и «прошёл / не прошёл / отчёт / нет данных»
//   runVerdict(rows, p)    — вердикт прогона: лучше / не хуже / хуже / мало данных
// Одни и те же функции считают паспорт прогона eval (eval/otk/report.ts) и «Паспорт книги» семьи в /admin/chapters.
// Чистые, без server-only.
import type { OtkPersonaResult, PairwiseVerdict } from "./result";
import { OTK_SPEC, OTK_THRESHOLDS, type EvalMetric, type OtkCriterion } from "./spec";
import { VERDICT_RU, preference, type Calibration, type Preference, type Verdict } from "./stats";

export type LangWhy = "base_stories" | "rules" | "major" | "meaning" | "error" | "other";

export interface LangShare {
  lang: string;
  /** story — язык рассказа (что показано читателю); translation — перевод главы на язык книги */
  kind: "story" | "translation";
  /** Разделов с историями на этом языке книги */
  total: number;
  /** Из них показано главой */
  chapter: number;
  share: number;
  /**
   * #615, перевод: разделов, показанных главой на языке рассказа, — только их и можно показать главой в переводе.
   * `share` считает от всех разделов (в знаменателе и разделы, показанные рассказами по-русски), `shareOfBase` — от этих.
   * У языка рассказа base = total.
   */
  base: number;
  shareOfBase: number | null;
  /** #615, перевод: почему не главой — по причинам (ChapterLang.why); без причины — «other» */
  why: Partial<Record<LangWhy, number>>;
  /** #600, перевод: глав, которым нужен был повтор перевода / у скольких он состоялся / у скольких не состоялся (сбой, лимит) */
  retry: { needed: number; done: number; failed: number };
  /** Смысл перевода 1–5 (средний по измеренным главам); null — не мерили */
  meaning: number | null;
  /** major обратного перевода у показанных глав; null — не мерили */
  major: number | null;
  /** Имён не по словарю; null — не мерили */
  namesWrong: number | null;
}

export interface Passport {
  books: number;
  /** Разделов с историями */
  chapters: number;
  /** Что видит читатель на языке рассказа */
  /**
   * unrated — разделов «не оценено» из-за сбоя ИИ (#576): aiFailed.assemble — глава не собрана, aiFailed.judge — судья не
   * ответил. Это не отклонённые: `shareDecided` — доля глав среди разделов, по которым решение есть (chapter + stories).
   */
  shown: { chapter: number; stories: number; unrated: number; share: number; shareDecided: number | null; aiFailed: { assemble: number; judge: number } };
  /** Разделов, которые не собирались вовсе (рассказчик отвечает одним-двумя словами) */
  thin: number;
  /** По языкам книги: сначала языки рассказа, потом переводы */
  byLang: LangShare[];
  /** «Глава против рассказов»; null — судья не сравнил ни одной главы */
  preference: Preference | null;
  /** По осям — сколько раз предпочли главу / рассказы / равно */
  axes: Record<string, { chapter: number; stories: number; tie: number }>;
  /** Эталонные факты личностей в том, что видит читатель; null — эталона нет (продукт) */
  facts: { found: number; distorted: number; lost: number } | null;
  lostInAssembly: string[];
  /** «Голос» показанного: доля почти дословных предложений; null — не меряем */
  voice: { sentences: number; verbatim: number; share: number } | null;
  /** «Перечень имён» в показанном; where — в каких разделах («saule · Корни (рассказами)») */
  names: { paragraphs: number; flagged: number; where: string[] };
  /** Отказы проверок кодом по именам проверок */
  codeFails: Record<string, number>;
  /** Рубрика-диагностика собранных глав: средняя и по осям; null — не оценивали */
  rubric: { n: number; avg: number; seams: number; flow: number; order: number; consistency: number; repeats: number } | null;
  book: {
    /** «Читается как книга»: средняя по книгам; null — не оценивали */
    readable: { n: number; avg: number; thread: number; transitions: number; repeats: number; voice: number } | null;
    links: { total: number; made: number; violations: string[]; aiFailed?: number; /** Q3 (#1162); нет — прогон до Q3 */ echo?: string[]; host?: string[]; /** Q4 (#1174); нет — прогон до Q4 */ agree?: string[] };
    conflicts: { found: number; seeded: number; seededFound: number; missed: string[] };
    inserts: { behest: number; behestVerbatim: number; words: number; wordsInText: number; missingWords: number };
  } | null;
  calls: { live: number; cached: number; usd: number | null };
  durationMs: number;
  errors: number;
  /** Хотя бы одна книга прогона — на заглушке ИИ: оценка не показательна */
  mock: boolean;
}

const mean = (xs: readonly number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

export function passport(results: readonly OtkPersonaResult[], o: { calibration?: Calibration | null } = {}): Passport {
  const chapters = results.flatMap((r) => r.chapters);
  const count = (k: "chapter" | "stories" | "unrated") => chapters.filter((c) => c.shown === k).length;

  // по языкам: язык рассказа — что показано; переводы — что показано на этом языке
  const langs = new Map<string, { lang: string; kind: LangShare["kind"]; total: number; chapter: number; base: number; why: Partial<Record<LangWhy, number>>; retry: LangShare["retry"]; meaning: number[]; major: number[]; namesWrong: number[] }>();
  const at = (lang: string, kind: LangShare["kind"]) =>
    langs.get(`${kind}:${lang}`) ?? langs.set(`${kind}:${lang}`, { lang, kind, total: 0, chapter: 0, base: 0, why: {}, retry: { needed: 0, done: 0, failed: 0 }, meaning: [], major: [], namesWrong: [] }).get(`${kind}:${lang}`)!;
  for (const r of results) {
    const own = r.langs[0] ?? "ru";
    for (const c of r.chapters) {
      const a = at(own, "story");
      a.total += 1;
      a.base += 1;
      if (c.shown === "chapter") a.chapter += 1;
      for (const t of c.langs) {
        const b = at(t.lang, "translation");
        b.total += 1;
        // #615: главой в переводе можно показать только раздел, показанный главой на языке рассказа
        if (c.shown === "chapter") b.base += 1;
        if (t.shown === "chapter") b.chapter += 1;
        else {
          const w: LangWhy = t.why ?? (c.shown !== "chapter" ? "base_stories" : "other");
          b.why[w] = (b.why[w] ?? 0) + 1;
        }
        if (t.rounds || t.retryError) {
          b.retry.needed += 1;
          if (t.rounds) b.retry.done += 1;
          else b.retry.failed += 1;
        }
        if (t.meaning !== null) b.meaning.push(t.meaning);
        if (t.major !== null && t.shown === "chapter") b.major.push(t.major);
        if (t.namesWrong !== null) b.namesWrong.push(t.namesWrong);
      }
    }
  }
  const byLang: LangShare[] = [...langs.values()].sort((x, y) => Number(x.kind === "translation") - Number(y.kind === "translation")).map((v) => ({
    lang: v.lang,
    kind: v.kind,
    total: v.total,
    chapter: v.chapter,
    share: v.total ? v.chapter / v.total : 0,
    base: v.base,
    shareOfBase: v.base ? Math.min(1, v.chapter / v.base) : null,
    why: v.why,
    retry: v.retry,
    meaning: v.meaning.length ? mean(v.meaning) : null,
    major: v.major.length ? sum(v.major) : null,
    namesWrong: v.namesWrong.length ? sum(v.namesWrong) : null,
  }));

  const judged = chapters.filter((c) => c.pairwise);
  const verdicts = judged.map((c) => c.pairwise!.verdict as PairwiseVerdict);
  const axes: Passport["axes"] = {};
  for (const k of ["coherence", "order", "voice", "repeats"] as const) {
    axes[k] = { chapter: 0, stories: 0, tie: 0 };
    for (const c of judged) axes[k]![c.pairwise!.axes[k]] += 1;
  }

  const withFacts = results.filter((r) => r.facts);
  const voiced = chapters.filter((c) => c.reader.voice);
  const vs = sum(voiced.map((c) => c.reader.voice!.sentences));
  const vv = sum(voiced.map((c) => c.reader.voice!.verbatim));
  const codeFails: Record<string, number> = {};
  for (const c of chapters) for (const f of new Set(c.code.failed)) codeFails[f] = (codeFails[f] ?? 0) + 1;
  const rub = chapters.filter((c) => c.rubric).map((c) => c.rubric!);
  const books = results.filter((r) => r.book).map((r) => r.book!);
  const read = books.filter((b) => b.readable).map((b) => b.readable!);
  const usd = results.map((r) => r.calls.usd).filter((x): x is number => x !== null);

  return {
    books: results.length,
    chapters: chapters.length,
    shown: {
      chapter: count("chapter"),
      stories: count("stories"),
      unrated: count("unrated"),
      share: chapters.length ? count("chapter") / chapters.length : 0,
      shareDecided: count("chapter") + count("stories") ? count("chapter") / (count("chapter") + count("stories")) : null,
      aiFailed: { assemble: chapters.filter((c) => c.shown === "unrated" && c.aiFailure === "assemble").length, judge: chapters.filter((c) => c.shown === "unrated" && c.aiFailure !== "assemble").length },
    },
    thin: chapters.filter((c) => c.thin).length,
    byLang,
    preference: verdicts.length ? preference(verdicts, { calibration: o.calibration }) : null,
    axes,
    facts: withFacts.length ? { found: sum(withFacts.map((r) => r.facts!.found)), distorted: sum(withFacts.map((r) => r.facts!.distorted)), lost: sum(withFacts.map((r) => r.facts!.lost)) } : null,
    lostInAssembly: results.flatMap((r) => (r.facts?.lostInAssembly ?? []).map((f) => `${r.persona}: ${f}`)),
    voice: vs ? { sentences: vs, verbatim: vv, share: vv / vs } : null,
    names: {
      paragraphs: sum(chapters.map((c) => c.reader.names.paragraphs)),
      flagged: sum(chapters.map((c) => c.reader.names.flagged)),
      where: results.flatMap((r) => r.chapters.filter((c) => c.reader.names.flagged > 0).map((c) => `${r.persona} · ${c.title} (${c.shown === "chapter" ? "главой" : "рассказами"}) — ${c.reader.names.flagged}`)),
    },
    codeFails,
    rubric: rub.length
      ? { n: rub.length, avg: mean(rub.map((x) => x.avg)), seams: mean(rub.map((x) => x.seams)), flow: mean(rub.map((x) => x.flow)), order: mean(rub.map((x) => x.order)), consistency: mean(rub.map((x) => x.consistency)), repeats: mean(rub.map((x) => x.repeats)) }
      : null,
    book: books.length
      ? {
          readable: read.length ? { n: read.length, avg: mean(read.map((x) => x.avg)), thread: mean(read.map((x) => x.thread)), transitions: mean(read.map((x) => x.transitions)), repeats: mean(read.map((x) => x.repeats)), voice: mean(read.map((x) => x.voice)) } : null,
          links: { total: sum(books.map((b) => b.links.total)), made: sum(books.map((b) => b.links.made)), violations: books.flatMap((b) => b.links.violations), aiFailed: sum(books.map((b) => b.links.aiFailed ?? 0)), ...(books.some((b) => b.links.echo || b.links.host) ? { echo: books.flatMap((b) => b.links.echo ?? []), host: books.flatMap((b) => b.links.host ?? []) } : {}), ...(books.some((b) => b.links.agree) ? { agree: books.flatMap((b) => b.links.agree ?? []) } : {}) },
          conflicts: { found: sum(books.map((b) => b.conflicts.found)), seeded: sum(books.map((b) => b.conflicts.seeded)), seededFound: sum(books.map((b) => b.conflicts.seededFound)), missed: books.flatMap((b) => b.conflicts.missed) },
          inserts: {
            behest: sum(books.map((b) => b.inserts.behest)),
            behestVerbatim: sum(books.map((b) => b.inserts.behestVerbatim)),
            words: sum(books.map((b) => b.inserts.words)),
            wordsInText: sum(books.map((b) => b.inserts.wordsInText)),
            missingWords: sum(books.map((b) => b.inserts.missingWords)),
          },
        }
      : null,
    calls: { live: sum(results.map((r) => r.calls.live)), cached: sum(results.map((r) => r.calls.cached)), usd: usd.length ? sum(usd) : null },
    durationMs: sum(results.map((r) => r.durationMs)),
    errors: sum(results.map((r) => r.errors.length)),
    mock: results.some((r) => r.aiMode === "mock"),
  };
}

// ---------------- метрики и критерии ----------------

export interface MetricValue {
  /** Число для сравнения с порогом; null — нет данных */
  value: number | null;
  /** Как показать человеку */
  text: string;
  /** Для попарного — вердикт */
  verdict?: Verdict;
}

export const pct = (x: number | null | undefined) => (x === null || x === undefined ? "—" : `${Math.round(x * 100)} %`);
const f2 = (x: number | null | undefined) => (x === null || x === undefined ? "—" : x.toFixed(2).replace(".", ","));
const fails = (p: Passport, check: string): MetricValue => ({ value: p.codeFails[check] ?? 0, text: `${p.codeFails[check] ?? 0} из ${p.chapters} глав` });
const translated = (p: Passport) => p.byLang.filter((l) => l.kind === "translation");
const langLabel = (l: LangShare) => (l.kind === "translation" ? `→ ${l.lang}` : l.lang);

const WHY_RU: Record<LangWhy, string> = {
  base_stories: "раздел рассказами на языке рассказа",
  rules: "правила без ИИ",
  major: "major обратного перевода",
  meaning: "смысл ≤ порога",
  error: "перевод не состоялся",
  other: "другое",
};

/** #576: «сбой ИИ, не оценено — 2 (сборка 1, судья 1); среди оценённых главой 89 %» — пусто, если сбоев не было. */
export function aiFailureText(p: Pick<Passport, "shown">): string {
  const { unrated, aiFailed, shareDecided } = p.shown;
  if (!unrated) return "";
  return `сбой ИИ, не оценено — ${unrated} (сборка ${aiFailed.assemble}, судья ${aiFailed.judge}): это не отклонённые главы${shareDecided === null ? "" : `; среди оценённых главой ${pct(shareDecided)}`}`;
}

/** #615: «ko 57 % глав (4 из 7) · 50 % разделов (4 из 8)» — две доли перевода главой, знаменатели названы. */
export function langShareText(l: LangShare): string {
  if (l.kind !== "translation") return `${l.lang} ${pct(l.share)} (${l.chapter} из ${l.total})`;
  const ofBase = l.shareOfBase === null ? "глав, показанных главой на языке рассказа, нет" : `${pct(l.shareOfBase)} глав (${l.chapter} из ${l.base})`;
  return `${l.lang} ${ofBase} · ${pct(l.share)} разделов (${l.chapter} из ${l.total})`;
}

/** #615: «не главой: раздел рассказами на языке рассказа 1 · смысл ≤ порога 2; повтор перевода: нужен 3, состоялся 2, не состоялся 1». */
export function langWhyText(l: LangShare): string {
  const order: LangWhy[] = ["base_stories", "rules", "major", "meaning", "error", "other"];
  const parts = order.filter((w) => l.why[w]).map((w) => `${WHY_RU[w]} ${l.why[w]}`);
  const retry = l.retry.needed ? `повтор перевода: нужен ${l.retry.needed}, состоялся ${l.retry.done}, не состоялся ${l.retry.failed}` : "";
  return [parts.length ? `не главой: ${parts.join(" · ")}` : "", retry].filter(Boolean).join("; ");
}

/** Реестр метрик eval: ключи — ровно EVAL_METRICS спецификации (тест паритета). */
export const METRICS: Record<EvalMetric, (p: Passport) => MetricValue> = {
  key_facts: (p) => (p.facts ? { value: p.facts.lost, text: `✅ ${p.facts.found} · ⚠️ ${p.facts.distorted} · ❌ ${p.facts.lost}` } : { value: null, text: "эталона нет" }),
  code_structure: (p) => fails(p, "structure"),
  lost_in_assembly: (p) => (p.facts ? { value: p.lostInAssembly.length, text: p.lostInAssembly.length ? `${p.lostInAssembly.length}: ${p.lostInAssembly.slice(0, 3).join("; ")}` : "0" } : { value: p.codeFails.facts ?? 0, text: `${p.codeFails.facts ?? 0} глав с отказом по фактам` }),
  voice_share: (p) => (p.voice ? { value: p.voice.share, text: `${pct(p.voice.share)} (${p.voice.verbatim} из ${p.voice.sentences} предложений)` } : { value: null, text: "не меряем" }),
  length_ratio: (p) => fails(p, "length"),
  family_words: (p) => fails(p, "words"),
  names_list: (p) => ({ value: p.names.flagged, text: `${p.names.flagged} из ${p.names.paragraphs} абзацев${p.names.where.length ? `: ${p.names.where.slice(0, 4).join("; ")}` : ""}` }),
  clean: (p) => fails(p, "clean"),
  pairwise_preference: (p) =>
    p.preference
      ? {
          value: p.preference.share,
          verdict: p.preference.verdict,
          text: `${VERDICT_RU[p.preference.verdict]}: глава ${pct(p.preference.share)} [${pct(p.preference.lo)}–${pct(p.preference.hi)}] · глава ${p.preference.wins} / равно ${p.preference.ties} / рассказы ${p.preference.losses} из ${p.preference.n}`,
        }
      : { value: null, verdict: "insufficient", text: "судья не сравнил ни одной главы" },
  rubric_coherence: (p) => (p.rubric ? { value: p.rubric.avg, text: `${f2(p.rubric.avg)} · швы ${f2(p.rubric.seams)} · ход ${f2(p.rubric.flow)} · порядок ${f2(p.rubric.order)} · противоречия ${f2(p.rubric.consistency)} · повторы ${f2(p.rubric.repeats)}` } : { value: null, text: "не оценивали" }),
  shown_share: (p) => ({ value: p.chapters ? p.shown.share : null, text: p.byLang.map((l) => `${langLabel(l)} ${pct(l.share)} (${l.chapter} из ${l.total})`).join(" · ") || "—" }),
  book_readable: (p) => (p.book?.readable ? { value: p.book.readable.avg, text: `${f2(p.book.readable.avg)} · ход ${f2(p.book.readable.thread)} · переходы ${f2(p.book.readable.transitions)} · повторы ${f2(p.book.readable.repeats)} · голос ${f2(p.book.readable.voice)}` } : { value: null, text: "не оценивали" }),
  link_violations: (p) => (p.book ? { value: p.book.links.violations.length, text: `${p.book.links.violations.length} · связок показано ${p.book.links.made} из ${p.book.links.total}${p.book.links.aiFailed ? ` (сбой ИИ — ${p.book.links.aiFailed})` : ""}${p.book.links.violations.length ? ` · ${p.book.links.violations.slice(0, 2).join("; ")}` : ""}${p.book.links.echo ? ` · повтор начала главы ${p.book.links.echo.length}, голос ведущего ${p.book.links.host?.length ?? 0}` : ""}${p.book.links.agree ? `, не согласовано ${p.book.links.agree.length}` : ""}` } : { value: null, text: "уровень книги не считали" }),
  conflicts_recall: (p) =>
    p.book ? { value: p.book.conflicts.seeded ? p.book.conflicts.seededFound / p.book.conflicts.seeded : null, text: `посев: найдено ${p.book.conflicts.seededFound} из ${p.book.conflicts.seeded}${p.book.conflicts.missed.length ? ` (не найдено: ${p.book.conflicts.missed.slice(0, 3).join("; ")})` : ""} · в книгах найдено ${p.book.conflicts.found}` } : { value: null, text: "уровень книги не считали" },
  inserts_verbatim: (p) => {
    if (!p.book) return { value: null, text: "уровень книги не считали" };
    const i = p.book.inserts;
    const all = i.behest + i.words;
    return { value: all ? (i.behestVerbatim + i.wordsInText) / all : 1, text: `«Наказ» ${i.behestVerbatim} из ${i.behest} фраз · слова ${i.wordsInText} из ${i.words} · без значения ${i.missingWords}` };
  },
  // #615: главное число — от глав, показанных главой на языке рассказа (то, что зависит от перевода); от всех разделов — рядом
  translation_shown: (p) => {
    const t = translated(p);
    const base = sum(t.map((l) => l.base));
    return t.length ? { value: base ? sum(t.map((l) => l.chapter)) / base : null, text: t.map(langShareText).join(" · ") } : { value: null, text: "переводов в прогоне нет" };
  },
  translation_meaning: (p) => {
    const t = translated(p).filter((l) => l.meaning !== null);
    return t.length ? { value: Math.min(...t.map((l) => l.meaning!)), text: t.map((l) => `${l.lang} ${f2(l.meaning)}`).join(" · ") } : { value: null, text: "нет данных" };
  },
  translation_major: (p) => {
    const t = translated(p).filter((l) => l.major !== null);
    return t.length ? { value: sum(t.map((l) => l.major!)), text: t.map((l) => `${l.lang} ${l.major}`).join(" · ") } : { value: null, text: "нет данных" };
  },
  translation_names: (p) => {
    const t = translated(p).filter((l) => l.namesWrong !== null);
    return t.length ? { value: sum(t.map((l) => l.namesWrong!)), text: t.map((l) => `${l.lang} ${l.namesWrong}`).join(" · ") } : { value: null, text: "нет данных" };
  },
};

export type RowStatus = "pass" | "fail" | "report" | "nodata";
export const STATUS_ICON: Record<RowStatus, string> = { pass: "🟢", fail: "🔴", report: "▫️", nodata: "⚪" };

export interface CriterionRow {
  criterion: OtkCriterion;
  metric: MetricValue;
  status: RowStatus;
  /** Порог словами: «≥ 55 %», «= 0», «не хуже» */
  target: string;
}

function target(c: OtkCriterion): string {
  const e = c.eval;
  if (e.op === "verdict") return "«лучше» или «не хуже»";
  if (e.op === "report" || e.threshold === undefined) return e.threshold !== undefined ? `ориентир ≥ ${e.threshold}` : "—";
  const share = ["voice_share", "inserts_verbatim"].includes(e.metric);
  const t = share ? pct(e.threshold) : String(e.threshold).replace(".", ",");
  return `${e.op === "==" ? "=" : e.op === ">=" ? "≥" : "≤"} ${t}`;
}

/** Строка на каждый критерий спецификации. Ворота (`gate`) дают pass / fail; остальные — report; нет числа — nodata. */
export function criterionRows(p: Passport): CriterionRow[] {
  return OTK_SPEC.map((criterion) => {
    const metric = METRICS[criterion.eval.metric](p);
    const e = criterion.eval;
    let status: RowStatus;
    if (metric.value === null && !metric.verdict) status = "nodata";
    else if (e.op === "verdict") status = metric.verdict === "better" || metric.verdict === "not_worse" ? "pass" : metric.verdict === "worse" ? "fail" : "nodata";
    else if (!e.gate || e.op === "report" || e.threshold === undefined) status = "report";
    else if (metric.value === null) status = "nodata";
    else {
      const ok = e.op === ">=" ? metric.value >= e.threshold : e.op === "<=" ? metric.value <= e.threshold : Math.abs(metric.value - e.threshold) < 1e-9;
      status = ok ? "pass" : "fail";
    }
    return { criterion, metric, status, target: target(criterion) };
  });
}

/**
 * Вердикт прогона — ответ на главный вопрос «глава против рассказов» (lib/otk/stats.ts): лучше / не хуже / хуже /
 * мало данных. Остальные критерии-ворота в вердикт НЕ подмешиваются: «хуже» из-за одного абзаца-перечня читалось бы как
 * «глава хуже рассказов». Они — отдельной строкой: gateStatus().
 */
export function runVerdict(rows: readonly CriterionRow[]): Verdict {
  const pair = rows.find((r) => r.criterion.eval.gate && r.criterion.eval.op === "verdict");
  return pair?.metric.verdict ?? "insufficient";
}

export interface GateStatus {
  /** Критериев-ворот всего (вместе с главным вопросом) / пройдено */
  total: number;
  passed: number;
  /** Не пройдены и без данных — названия критериев */
  failed: string[];
  nodata: string[];
  /** Ворота флага пройдены: вердикт «лучше» или «не хуже» и ни одного красного критерия */
  ok: boolean;
}

/** Ворота флага: все критерии с `gate` спецификации. Перевод без данных (quick его не считает) воротам не мешает. */
export function gateStatus(rows: readonly CriterionRow[]): GateStatus {
  const gates = rows.filter((r) => r.criterion.eval.gate);
  const failed = gates.filter((r) => r.status === "fail").map((r) => r.criterion.title);
  const nodata = gates.filter((r) => r.status === "nodata" && r.criterion.level !== "translation").map((r) => r.criterion.title);
  return { total: gates.length, passed: gates.filter((r) => r.status === "pass").length, failed, nodata, ok: gates.length > 0 && failed.length === 0 && nodata.length === 0 };
}

/**
 * По чему считать «Полную книгу»: без флага multi_topic — историй в разделе; с флагом (#727) — пунктов костяка раздела,
 * рассказанных или задетых (spinePerBlock): рассказанное в чужом ответе заново не спрашивают, историй меньше по замыслу.
 */
export function fullBookCounts(r: Pick<OtkPersonaResult, "storiesPerBlock" | "spinePerBlock">): { per: Record<string, number>; unit: "stories" | "items" } {
  return r.spinePerBlock ? { per: r.spinePerBlock, unit: "items" } : { per: r.storiesPerBlock, unit: "stories" };
}

/** Полная ли книга: в каждом из восьми разделов не меньше OTK_THRESHOLDS.fullBookMinStories историй (с флагом multi_topic — пунктов костяка). */
export function isFullBook(r: Pick<OtkPersonaResult, "storiesPerBlock" | "spinePerBlock">, blocks: readonly string[]): boolean {
  const { per } = fullBookCounts(r);
  return blocks.every((b) => (per[b] ?? 0) >= OTK_THRESHOLDS.fullBookMinStories);
}
