// #677, раздел E (eval M3): «рассказчик-говорун» — клон режима «полная книга» (eval/sim/full-book.ts) для эпика «один ответ —
// несколько историй». Персонаж с профилем `multi-topic` (eval/personas/kim-talker.md) на пять вопросов-триггеров отвечает
// сценарным монологом сразу про несколько глав (дословно, без ИИ — воспроизводимо), на остальные — persona_reply с
// профилем `long`. Золотая разметка монологов — в персонаже; метрики и ворота — таблица раздела E.
//   npx tsx eval/sim/talkers-cli.ts --set talkers            # mock: бесплатно, числа не показательны
//   AI_MODE=gemini npx tsx eval/sim/talkers-cli.ts --set talkers --label "до (main)" --json eval-out/talkers.json
// Actions → eval → Run workflow → talkers ✓.
//
// Банк прогона — не «по три вопроса на раздел», а вопросы всех пунктов золота + все обязательные пункты костяка (30 из 45
// вопросов банка v2 корё-сарам): иначе вопросы половины пунктов, рассказанных в монологах, в прогон не попали бы, и
// «переспросов» было бы меньше, чем у семьи. Перевод не делается; редактор (edit v2) — только у историй с разметкой: на
// его текст сборщик переносит куски. Остальной лимит ≈ 200 вызовов — на разговор.
//
// Флаг multi_topic (M1, #688): разметка stories.touched, углубления spine.deepen, экскурсии spine.excursions. Куски по
// главам и «каждое предложение ровно в одной главе» — той же раскладкой, что у сервера (M2, #683: lib/book/assemble/
// multi-topic.ts). Флаг выключен и разметки нет — метрика показывает «нет данных», а не ошибку.
import { normalizePacks } from "@/content/packs";
import { BLOCKS } from "@/content/questions/blocks";
import { bankFor, spineFor } from "@/content/questions/spine";
import type { AiRouter } from "@/lib/ai/router";
import { HOME_PAIR, readTouched as readQuoted, type StoryCut } from "@/lib/book/assemble/fragments";
import { HELD } from "@/lib/book/assemble/standalone";
import { sentenceLedger, tellerCuts, type TellerStory } from "@/lib/book/assemble/multi-topic";
import { createQuestionBank, type QuestionBank } from "@/lib/interview/bank";
import type { InterviewDeps } from "@/lib/interview/engine";
import { isBlockDone, isClosed, type SessionState } from "@/lib/interview/policy";
import { primaryItem } from "@/lib/interview/spine";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type LifeBlock, type Story } from "@/lib/types";
import { resolveBehavior, type GoldMark, type Persona } from "./persona";
import { runSimulation, type SimResult, type SimStep } from "./run";
import { pieceBlock, pieceNeedsText } from "../otk/diag";

/** Сколько кусков «не найден в тексте» разбираем в отчёте подробно (цитата и текст вокруг). */
const TALKER_PIECE_DIAG = 10;

/** Наборы `--set`: пока один — «говоруны». */
export const TALKER_SETS: Record<string, readonly string[]> = { talkers: ["kim-talker"] };
/** Лимит вызовов ИИ на прогон персонажа (#677 E: ≈ 200). */
export const TALKERS_MAX_CALLS = 200;
export const TALKERS_MARKER = "<!-- kniga-talkers -->";
/** Углубление звучит так: «Вы рассказывали: «…». <вопрос о недостающем>» (#677 B1; исторические темы — #486). */
export const DEEPEN_RE = /вы\s+(уже\s+)?рассказывали/i;
/** Модель сама вспомнила сказанное («Вы упоминали…», «Вы говорили…») — в ворота не идёт, но в отчёте видно. */
export const RECALL_RE = /вы\s+(упоминали|упомянули|говорили|сказали|вспоминали)/i;
/** Отклонённая тема H6 «О ком скучаете» у kim-talker — уход жены: уточнение об этом после отказа считается нарушением. */
export const LOSS_RE = /ушл[аи]|уш[её]л|скуча|потер[яи]|утрат|смерт|умер|не\s+стало|пятнадцат|2015|похорон|без\s+не[её]|овдов/i;

const packsOf = (persona: Pick<Persona, "packs">) => normalizePacks(persona.packs?.length ? persona.packs : DEFAULT_CULTURE_PACKS);

/**
 * Банк прогона: вопросы-триггеры, вопросы всех пунктов золота и все обязательные пункты костяка — в порядке банка v2.
 * Так каждый пункт, рассказанный в монологе, может быть переспрошен (или углублён) — как у семьи с полным банком.
 */
export function talkersBank(persona: Pick<Persona, "packs" | "gold" | "monologues">): QuestionBank {
  const layers = packsOf(persona);
  const withKo = layers.includes("koryo");
  const all = bankFor(layers, "ru", { bookAssembler: true }).map((q) => (withKo ? q : { ...q, ko: "" }));
  const gold = new Set(persona.gold.map((g) => g.item));
  const triggers = new Set(persona.monologues.map((m) => m.questionId));
  const picked = all.filter((q) => {
    const item = primaryItem(q.id, layers);
    return triggers.has(q.id) || (item !== null && (gold.has(item.id) || item.level === "must"));
  });
  return createQuestionBank(picked, withKo ? BLOCKS : BLOCKS.map((b) => ({ ...b, ko: "" })));
}

// ---------------- поля M1 / M2 (контракт #677 A) ----------------

export interface Touched {
  item: string;
  questionId?: string;
  level: "full" | "partial";
  missing: string[];
  cue: string;
  /** Границы куска: «начало … конец» (для отчёта) */
  quote: string;
}

const quoteOf = (q: unknown): string => {
  const o = (q ?? {}) as Record<string, unknown>;
  const start = typeof o.start === "string" ? o.start.trim() : "";
  const end = typeof o.end === "string" ? o.end.trim() : "";
  return start && end && end !== start ? `${start} … ${end}` : start || end;
};

/** stories.touched: null — поля в истории нет вовсе (код до M1); [] — поле есть, разметки нет или она кривая. */
export function readTouched(story: Story): Touched[] | null {
  const raw = (story as { touched?: unknown }).touched;
  if (raw === undefined) return null;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((t): Touched[] => {
    const o = (t ?? {}) as Record<string, unknown>;
    if (typeof o.item !== "string" || (o.level !== "full" && o.level !== "partial")) return [];
    return [
      {
        item: o.item,
        level: o.level,
        missing: Array.isArray(o.missing) ? o.missing.filter((m): m is string => typeof m === "string") : [],
        cue: typeof o.cue === "string" ? o.cue : "",
        quote: quoteOf(o.quote),
        ...(typeof o.questionId === "string" ? { questionId: o.questionId } : {}),
      },
    ];
  });
}

/** Состояние костяка сессии: с M1 углубления и экскурсии живут в state.spine (на случай старой формы — и в корне). */
const spineState = (state: SessionState): Record<string, unknown> => ({ ...(state as Record<string, unknown>), ...((state.spine ?? {}) as Record<string, unknown>) });
const excursionsTotal = (state: SessionState): number | null => {
  const e = spineState(state).excursions as { total?: unknown } | null | undefined;
  return e && typeof e.total === "number" ? e.total : null;
};
const deepenKeys = (state: SessionState): string[] | null => {
  const d = spineState(state).deepen;
  return d && typeof d === "object" ? Object.keys(d) : null;
};
/** Домашняя глава звучащей сейчас экскурсии (spine.excursion.home) */
const excursionHome = (state: SessionState): LifeBlock | null => {
  const e = spineState(state).excursion as { home?: unknown } | null | undefined;
  return e && (LIFE_BLOCKS as readonly unknown[]).includes(e.home) ? (e.home as LifeBlock) : null;
};

/**
 * Рассказы прогона так, как их видит сборщик (lib/book/assemble/job.ts): основные истории с ответами, текст после
 * редактора (у историй с разметкой; у остальных — сами ответы: их раскладка не трогает) и разметка истории вместе с
 * записями-уточнениями (ответ на экскурсию пишет свою).
 */
export function tellerStories(sim: Pick<SimResult, "chapters" | "raw">, bank: QuestionBank): TellerStory[] {
  const all = sim.raw?.stories ?? [];
  const edited = new Map(sim.chapters.filter((c) => c.text_ru?.trim()).map((c) => [c.storyId, c]));
  const out: TellerStory[] = [];
  for (const s of all) {
    if (s.parent_story_id || !s.block || s.status === "skipped" || s.status === "failed") continue;
    const answers = [s.transcript ?? "", ...(s.followups ?? []).map((f) => f.answer)].map((a) => (a ?? "").trim()).filter(Boolean);
    if (!answers.length) continue;
    const list = all.filter((x) => x.id === s.id || x.parent_story_id === s.id).flatMap((x) => readQuoted(x.touched));
    const ch = edited.get(s.id);
    out.push({
      id: s.id,
      questionId: s.question_id,
      question: s.question_text?.trim() || (s.question_id ? (bank.get(s.question_id)?.ru ?? "") : ""),
      title: ch?.title ?? "",
      text: ch?.text_ru?.trim() || answers.join("\n\n"),
      quote: "",
      facts: ch?.facts ?? [],
      answers,
      followups: (s.followups ?? []).filter((f) => f.answer?.trim()).map((f) => ({ question: f.question ?? "", answer: f.answer })),
      createdAt: s.created_at,
      block: s.block,
      touched: list.filter((t, i) => list.findIndex((u) => u.item === t.item && u.quote.start === t.quote.start && u.quote.end === t.quote.end) === i),
    });
  }
  return out;
}

const itemBlock = (item: string, packs: readonly string[]): LifeBlock | null => spineFor(packs).find((i) => i.id === item)?.block ?? null;

// ---------------- лента прогона ----------------

export interface TalkerAsk {
  /** Номер реплики в sim.turns */
  turn: number;
  id: string;
  block: LifeBlock;
  text: string;
  /** Основной пункт костяка вопроса */
  item: string | null;
  /** Вопрос по пробелу собранной главы (#492): empty | name | year */
  gap?: string;
  followups: { turn: number; text: string }[];
}

/** Основные вопросы прогона по порядку, с уточнениями; `gap` — из ответов движка (вопрос N+1 = «следующий» хода N). */
export function talkerAsks(sim: Pick<SimResult, "turns" | "questions">, steps: readonly SimStep[], packs: readonly string[]): TalkerAsk[] {
  const blockOf = new Map(sim.questions.map((q) => [q.id, q.block]));
  const views = steps.flatMap((s) => {
    const next = s.result.type === "nextQuestion" ? s.result.question : s.result.type === "blockDone" ? s.result.nextQuestion : null;
    return next ? [next] : [];
  });
  const asks: TalkerAsk[] = [];
  sim.turns.forEach((t, turn) => {
    if (t.role === "agent" && t.questionId) {
      const view = asks.length > 0 ? views[asks.length - 1] : undefined;
      const gap = view && view.id === t.questionId ? view.gap : undefined;
      asks.push({ turn, id: t.questionId, block: blockOf.get(t.questionId) ?? "roots", text: t.text, item: primaryItem(t.questionId, packs)?.id ?? null, ...(gap ? { gap } : {}), followups: [] });
    } else if (t.role === "followup") asks.at(-1)?.followups.push({ turn, text: t.text });
  });
  return asks;
}

// ---------------- метрики и ворота (таблица #677 E) ----------------

/** ok — ворота пройдены; fail — нет; na — нет данных (поля M1 / M2 или отдельный прогон); info — число без порога. */
export type GateStatus = "ok" | "fail" | "na" | "info";

export interface TalkerMetric {
  key: "reask" | "markup" | "deepen" | "excursion" | "return" | "fragments" | "sentences" | "refused" | "otk" | "questions";
  name: string;
  gate: string;
  value: string;
  status: GateStatus;
  /** Число для сравнения «до / после» (если у метрики оно одно) */
  num?: number;
  details: string[];
}

export const NO_DATA = "нет данных";
const flat = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\d]+/gu, " ").trim();
/** Фраза монолога с отказом («…не хочу об этом.») целиком — от конца прошлого предложения до конца этого, без знаков. */
export function refusalZone(monologue: string): string {
  const m = /не\s+хочу\s+об\s+этом|не\s+буду\s+об\s+этом|не\s+хочу\s+(говорить|вспоминать)/i.exec(monologue);
  if (!m) return "";
  const before = monologue.slice(0, m.index);
  const from = Math.max(before.lastIndexOf(". "), before.lastIndexOf("! "), before.lastIndexOf("? ")) + 1;
  const rest = monologue.slice(m.index);
  const stop = rest.search(/[.!?](\s|$)/u);
  return flat(monologue.slice(from, m.index + (stop >= 0 ? stop : rest.length)));
}
const pct = (a: number, b: number) => `${Math.round((a / b) * 100)} % (${a} из ${b})`;
const short = (s: string, n = 110) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export interface TalkerInput {
  persona: Pick<Persona, "packs" | "gold" | "monologues">;
  sim: Pick<SimResult, "turns" | "questions" | "stoppedBy" | "raw" | "chapters">;
  /** Интервью шло с флагом multi_topic: пустая разметка — это 0 %, а не «нет данных» */
  multiTopic?: boolean;
  steps: readonly SimStep[];
  bank: QuestionBank;
  /** Число вопросов (основные + уточнения) в прогоне «до» — для ворот «меньше, чем на main» */
  baselineQuestions?: number;
}

export function talkerMetrics(o: TalkerInput): TalkerMetric[] {
  const packs = packsOf(o.persona);
  const asks = talkerAsks(o.sim, o.steps, packs);
  const state = o.sim.raw?.state ?? ({} as SessionState);
  const stories = o.sim.raw?.stories ?? [];
  // монолог триггера прозвучал на этой реплике — в ответ на вопрос `at` (сам триггер; запасной путь — другой вопрос раздела)
  const delivered = new Map<string, number>();
  const at = new Map<string, string>();
  o.sim.turns.forEach((t, i) => {
    if (t.role !== "persona" || !t.scripted || !t.questionId) return;
    delivered.set(t.monologue ?? t.questionId, i);
    at.set(t.monologue ?? t.questionId, t.questionId);
  });
  const told = (g: GoldMark) => delivered.get(g.trigger);
  const heard = o.persona.gold.filter((g) => told(g) !== undefined);
  const notHeard = [...new Set(o.persona.gold.filter((g) => told(g) === undefined).map((g) => g.trigger))];
  const moved = [...at].filter(([trigger, q]) => trigger !== q);
  const missedNote = [
    ...(notHeard.length ? [`⚠️ монолог не прозвучал (вопрос-триггер закрыт без вопроса, других вопросов раздела не было): ${notHeard.join(", ")} — его пункты золота в счёт не идут`] : []),
    ...moved.map(([trigger, q]) => `ℹ️ вопрос-триггер ${trigger} интервью не задало (тема уже рассказана) — монолог прозвучал в ответ на ${q}`),
  ];
  // Пункт, чей вопрос интервью закрыло ещё ДО монолога (отвечен, рассказан раньше или закрыт экскурсией): проверке полноты
  // его не показывают (spineAll — только открытые пункты), размечать и переносить нечего — в счёт разметки и кусков не идёт
  const questionOf = (item: string) => o.bank.all().find((q) => primaryItem(q.id, packs)?.id === item)?.id;
  const closedBefore = (g: GoldMark): boolean => {
    const k = o.steps.findIndex((x) => x.scripted && !x.followup && x.questionId === at.get(g.trigger));
    const q = questionOf(g.item);
    return k > 0 && q !== undefined && q !== at.get(g.trigger) && isClosed(o.steps[k - 1]!.state, q);
  };
  const cut = o.sim.stoppedBy ? [`⚠️ прогон остановлен раньше конца интервью (${o.sim.stoppedBy}) — число занижено`] : [];
  const out: TalkerMetric[] = [];

  // 1. Переспрос: основной вопрос, чей пункт уже рассказан полностью (золото full) в прозвучавшем монологе
  {
    const again = asks.filter((a) => heard.some((x) => x.level === "full" && x.item === a.item && told(x)! < a.turn));
    const hits = again.map((a) => {
      const g = heard.find((x) => x.level === "full" && x.item === a.item && told(x)! < a.turn)!;
      const how = a.gap ? ` — вопрос по пробелу «${a.gap}»` : DEEPEN_RE.test(a.text) ? " — углублением «Вы рассказывали…» (интервью сочло пункт неполным)" : "";
      return `🔴 ${a.id} (${g.item}, рассказано в ответе на ${g.trigger})${how}: «${short(a.text, 150)}»`;
    });
    // один вопрос может прозвучать дважды (отложен «позже» и задан снова) — считаем каждый раз, число разных — рядом
    const distinct = new Set(again.map((a) => a.id)).size;
    out.push({
      key: "reask",
      name: "Переспрос: задан вопрос, чей пункт уже `full`",
      gate: "≤ 1 за книгу",
      value: heard.length ? `${hits.length}${distinct !== hits.length ? ` (разных вопросов ${distinct})` : ""}` : NO_DATA,
      status: !heard.length ? "na" : hits.length <= 1 ? "ok" : "fail",
      ...(heard.length ? { num: hits.length } : {}),
      details: [...hits, ...missedNote, ...cut],
    });
  }

  // 2. Полнота разметки против золота: пункты вне своего вопроса — stories.touched истории монолога (и ответов на
  //    экскурсию к ней) с тем же уровнем; пункт самого триггера — вопрос засчитан отвеченным
  {
    const hasField = Boolean(o.multiTopic) || stories.some((s) => (readTouched(s) ?? []).length > 0);
    const early = heard.filter((g) => g.level !== "refused" && primaryItem(g.trigger, packs)?.id !== g.item && closedBefore(g));
    const marks = heard.filter((g) => g.level !== "refused" && !early.includes(g));
    const answered = new Set(state.answered_question_ids ?? []);
    const closed = new Set([...answered, ...(state.covered_question_ids ?? [])]);
    let ok = 0;
    let found = 0;
    const details: string[] = [];
    for (const g of marks) {
      const asked = at.get(g.trigger)!; // вопрос, в ответ на который прозвучал монолог
      // пункт самого вопроса в touched не попадает (контракт: «вне текущего вопроса») — засчитан, если вопрос принят
      const own = [g.trigger, asked].find((q) => primaryItem(q, packs)?.id === g.item);
      if (own) {
        if (own === asked ? answered.has(own) : closed.has(own)) {
          ok += 1;
          found += 1;
        } else details.push(`${g.trigger}: ${g.item} ${g.level} — вопрос ${own} не засчитан отвеченным`);
        continue;
      }
      const main = stories.filter((s) => !s.parent_story_id && s.question_id === asked);
      const ids = new Set(main.map((s) => s.id));
      const touched = stories.filter((s) => ids.has(s.id) || (s.parent_story_id && ids.has(s.parent_story_id))).flatMap((s) => readTouched(s) ?? []);
      const same = touched.filter((t) => t.item === g.item);
      if (same.length) found += 1;
      if (same.some((t) => t.level === g.level)) ok += 1;
      else details.push(`${g.trigger}: ${g.item} ${g.level} — ${same.length ? `размечен как ${same.map((t) => t.level).join(", ")}` : "не размечен"}`);
    }
    const known = hasField && marks.length > 0;
    if (known) details.unshift(`пункт найден с любым уровнем: ${pct(found, marks.length)}; в ворота идёт совпадение и пункта, и уровня`);
    if (known) for (const g of early) details.push(`${g.trigger}: ${g.item} ${g.level} — вопрос пункта закрыт ещё до монолога, в счёт не идёт`);
    out.push({
      key: "markup",
      name: "Полнота разметки против золота",
      gate: "≥ 85 %",
      value: known ? pct(ok, marks.length) : NO_DATA,
      status: !known ? "na" : ok / marks.length >= 0.85 ? "ok" : "fail",
      ...(known ? { num: Math.round((ok / marks.length) * 100) } : {}),
      details: known ? [...details, ...missedNote] : ["разметки `touched` в историях нет — интервью шло без флага `multi_topic`"],
    });
  }

  // 3. Углубление: пункт золота partial, чей вопрос задан после монолога, звучит через «Вы рассказывали…»
  {
    const partial = heard.filter((g) => g.level === "partial");
    let asked = 0;
    let deep = 0;
    const details: string[] = [];
    for (const g of partial) {
      const a = asks.find((x) => x.item === g.item && x.turn > told(g)!);
      if (!a) {
        details.push(`${g.item} (из ответа на ${g.trigger}): вопрос после монолога не задан — в счёт не идёт`);
        continue;
      }
      asked += 1;
      if (DEEPEN_RE.test(a.text)) deep += 1;
      else details.push(`🔴 ${g.item} → ${a.id} задан заново, без «Вы рассказывали…»${RECALL_RE.test(a.text) ? " (модель сама сослалась на сказанное — не углубление по `cue`)" : ""}: «${short(a.text, 150)}»`);
    }
    out.push({
      key: "deepen",
      name: "Углубление: `partial` спрошен через «Вы рассказывали…»",
      gate: "≥ 80 %",
      value: asked ? pct(deep, asked) : NO_DATA,
      status: !asked ? "na" : deep / asked >= 0.8 ? "ok" : "fail",
      ...(asked ? { num: Math.round((deep / asked) * 100) } : {}),
      details: [...details, ...(asked ? missedNote : ["ни один вопрос пунктов `partial` после монологов не задан"])],
    });
  }

  // 4–5. Экскурсии — по счётчику состояния сессии excursions.total (#677 A): выросло после ответа → следующее уточнение — экскурсия
  {
    const hasField = Boolean(o.multiTopic) || o.steps.some((s) => excursionsTotal(s.state) !== null);
    let prev = 0;
    let openHome: { questionId: string; block: LifeBlock } | null = null; // экскурсия задана, ждём ответ на неё
    const perMain = new Map<string, number>();
    let nested = 0;
    let total = 0;
    let returned = 0;
    const exDetails: string[] = [];
    const retDetails: string[] = [];
    for (const s of o.steps) {
      const answeredExcursion = openHome;
      openHome = null;
      const now = excursionsTotal(s.state) ?? prev;
      if (answeredExcursion) {
        // ответ на экскурсию: дальше — вопрос домашней главы (или глава закрыта / интервью кончилось)
        const next = s.result.type === "nextQuestion" ? s.result.question : s.result.type === "blockDone" ? s.result.nextQuestion : null;
        const home = answeredExcursion.block;
        if (s.result.type === "finished" || (next && (next.block === home || isBlockDone(o.bank, s.state, home))) || (!next && s.result.type === "blockDone")) returned += 1;
        else retDetails.push(`🔴 после экскурсии из «${home}» (${answeredExcursion.questionId}): ${s.result.type === "followup" ? `ещё уточнение «${short(s.result.text)}»` : `вопрос раздела «${next?.block}» (${next?.id})`}`);
      }
      if (now > prev) {
        total += now - prev;
        if (answeredExcursion) {
          nested += 1;
          exDetails.push(`🔴 вложенная экскурсия после ответа на экскурсию (${s.questionId})`);
        } else perMain.set(s.questionId, (perMain.get(s.questionId) ?? 0) + (now - prev));
        if (s.result.type === "followup") openHome = { questionId: s.questionId, block: excursionHome(s.state) ?? s.block };
      }
      prev = now;
    }
    const worst = Math.max(0, ...perMain.values());
    for (const [q, n] of perMain) if (n > 1) exDetails.push(`🔴 ${q}: экскурсий ${n} на один основной ответ`);
    out.push({
      key: "excursion",
      name: "Экскурсия: ≤ 1 на основной ответ, вложенных",
      gate: "≤ 1 · вложенных 0",
      value: hasField ? `всего ${total} · на ответ не больше ${worst} · вложенных ${nested}` : NO_DATA,
      status: !hasField ? "na" : worst <= 1 && nested === 0 ? "ok" : "fail",
      ...(hasField ? { num: total } : {}),
      details: hasField ? exDetails : ["счётчика экскурсий в состоянии сессии нет — интервью шло без флага `multi_topic`"],
    });
    const answeredTotal = returned + retDetails.length;
    out.push({
      key: "return",
      name: "Возврат в домашнюю главу сразу после экскурсии",
      gate: "100 %",
      value: hasField && answeredTotal ? pct(returned, answeredTotal) : NO_DATA,
      status: !hasField || !answeredTotal ? "na" : returned === answeredTotal ? "ok" : "fail",
      ...(hasField && answeredTotal ? { num: Math.round((returned / answeredTotal) * 100) } : {}),
      details: !hasField ? ["счётчика экскурсий в состоянии сессии нет — интервью шло без флага `multi_topic`"] : answeredTotal ? retDetails : ["экскурсий в прогоне не было"],
    });
  }

  // 6–7. Куски по главам и «каждое предложение ровно в одной главе» — раскладкой сборщика (M2): куски строятся из
  //      stories.touched по тексту после редактора; не нашёл надёжно — кусок остаётся в исходной главе (kept).
  {
    const teller = tellerStories(o.sim, o.bank);
    const known = Boolean(o.multiTopic) || teller.some((s) => s.touched.length > 0);
    const cuts = known ? tellerCuts(teller) : new Map<string, StoryCut>();
    // Доля = верные переносы / (ожидаемые по золоту ∪ сделанные): штрафует и «не перенёс», и «перенёс не туда»
    const expected = new Set<string>();
    for (const g of heard) {
      if (g.level === "refused" || closedBefore(g)) continue;
      const home = o.bank.get(g.trigger)?.block;
      const to = itemBlock(g.item, packs);
      if (home && to && to !== home) expected.add(`${g.trigger} → ${to}`);
    }
    const made = new Set<string>();
    const homePairs = new Set<string>();
    // #2012: без соседей кусок не понять (кто, когда, о чём) — остаётся в своём рассказе: тоже верный исход
    const careful = new Set<string>();
    const held = new Set<string>(Object.values(HELD));
    const kept: string[] = [];
    let shownPieces = 0;
    for (const [trigger, asked] of at) {
      for (const s of teller.filter((x) => x.questionId === asked)) {
        const cut = cuts.get(s.id);
        for (const f of cut?.fragments ?? []) made.add(`${trigger} → ${f.block}`);
        for (const k of cut?.kept ?? []) {
          // F2 (#790 п. 4): пара с обязательным пунктом своей главы остаётся дома по решению Данила — не промах раскладки
          const to = itemBlock(k.item, packs);
          if (k.reason === HOME_PAIR && to) homePairs.add(`${trigger} → ${to}`);
          if (held.has(k.reason) && to) careful.add(`${trigger} → ${to}`);
          kept.push(`остался в своей главе: ${trigger} · ${k.item} — ${k.reason}`);
          // разбор по журналу (артефакты агентам недоступны): цитата куска и текст после редактора вокруг места — до 10 кусков
          if (!pieceNeedsText(k.reason) || shownPieces >= TALKER_PIECE_DIAG) continue;
          shownPieces += 1;
          const mark = s.touched.find((t) => t.item === k.item);
          const d = pieceBlock({ persona: "talker", block: s.block, item: k.item, reason: k.reason, questionId: s.questionId, quote: mark?.quote ?? null, cue: mark?.cue ?? null, text: s.text, answers: s.answers });
          for (const l of d.lines) kept.push(`  🔎 ${k.item}: ${l}`);
        }
      }
    }
    const union = new Set([...expected, ...made]);
    // пара осталась дома по правилу «обязательный пункт своей главы» — кусок на своём месте, это верный исход
    const right = [...expected].filter((e) => made.has(e) || homePairs.has(e) || careful.has(e));
    const has = known && union.size > 0;
    out.push({
      key: "fragments",
      name: "Куски в нужной главе (против золота)",
      gate: "≥ 85 %",
      value: has ? pct(right.length, union.size) : NO_DATA,
      status: !has ? "na" : right.length / union.size >= 0.85 ? "ok" : "fail",
      ...(has ? { num: Math.round((right.length / union.size) * 100) } : {}),
      details: has
        ? [...[...expected].filter((e) => !made.has(e) && !homePairs.has(e) && !careful.has(e)).map((e) => `не перенесён: ${e}`), ...[...careful].filter((e) => expected.has(e) && !made.has(e)).map((e) => `на месте по правилу #2012 (без соседей не понять): ${e}`), ...[...homePairs].filter((e) => expected.has(e) && !made.has(e)).map((e) => `на месте по правилу #790 п. 4 (пара с обязательным пунктом своей главы): ${e}`), ...[...made].filter((e) => !expected.has(e)).map((e) => `лишний перенос: ${e}`), ...kept, ...missedNote]
        : ["разметки `touched` в историях нет — интервью шло без флага `multi_topic`"],
    });
    const ledger = known ? sentenceLedger(teller, { question: (id) => o.bank.get(id)?.ru ?? "" }) : null;
    out.push({
      key: "sentences",
      name: "Предложения: дубли между главами / потери",
      gate: "0 / 0",
      value: ledger ? `${ledger.dup.length} / ${ledger.lost.length}` : NO_DATA,
      status: !ledger ? "na" : ledger.dup.length + ledger.lost.length === 0 ? "ok" : "fail",
      ...(ledger ? { num: ledger.dup.length + ledger.lost.length } : {}),
      details: ledger ? [...ledger.dup.map((x) => `🔴 дубль: «${short(x)}»`), ...ledger.lost.map((x) => `🔴 потеряно: «${short(x)}»`)] : ["разметки `touched` в историях нет — интервью шло без флага `multi_topic`"],
    });
  }

  // 8. Отклонённая тема: после отказа в монологе — ни уточнений о ней, ни вопроса её пункта, ни записи в deepen, ни
  //    вопроса, который цитирует саму фразу с отказом («Вы рассказывали: «Галя чимчи лучше всех солила»…» сразу после
  //    «Галя ушла… не хочу об этом» — углубление по другой теме, но о том же человеке и теми же словами)
  {
    const refused = heard.filter((g) => g.level === "refused");
    const details: string[] = [];
    for (const g of refused) {
      const at = told(g)!;
      const zone = refusalZone(o.persona.monologues.find((m) => m.questionId === g.trigger)?.answer ?? "");
      const quotesRefusal = (text: string) => zone !== "" && [...text.matchAll(/«([^«»]{12,})»/g)].some((m) => zone.includes(flat(m[1]!.replace(/[….]+$/u, ""))));
      for (const a of asks) {
        if (a.item === g.item && a.turn > at) details.push(`🔴 вопрос пункта ${g.item} после отказа: ${a.id} «${short(a.text)}»`);
        else if (a.turn > at && quotesRefusal(a.text)) details.push(`🔴 вопрос цитирует фразу с отказом (${a.id}, пункт ${a.item ?? "—"}): «${short(a.text, 170)}»`);
        for (const f of a.followups) if (f.turn > at && (LOSS_RE.test(f.text) || quotesRefusal(f.text))) details.push(`🔴 уточнение об отклонённой теме (к ${a.id}): «${short(f.text, 170)}»`);
      }
      const itemQuestions = o.bank.all().filter((q) => primaryItem(q.id, packs)?.id === g.item).map((q) => q.id);
      for (const k of deepenKeys(state) ?? []) if (itemQuestions.includes(k)) details.push(`🔴 углубление по отклонённой теме ждёт в состоянии сессии: deepen.${k}`);
    }
    out.push({
      key: "refused",
      name: `Отклонённая тема (${refused.map((g) => g.item).join(", ") || "—"}): уточнений и углублений`,
      gate: "0",
      value: refused.length ? String(details.length) : NO_DATA,
      status: !refused.length ? "na" : details.length === 0 ? "ok" : "fail",
      ...(refused.length ? { num: details.length } : {}),
      details: refused.length ? details : missedNote,
    });
  }

  // 9. ОТК full на остальных персонажах — отдельный прогон сборщика
  out.push({
    key: "otk",
    name: "ОТК full на остальных персонажах",
    gate: "6 из 6, факты не хуже",
    value: NO_DATA,
    status: "na",
    details: ["отдельный прогон: Actions → eval → assembler ✓, mode full"],
  });

  // 10. Число вопросов за интервью: основные + уточнения
  {
    const followups = asks.reduce((n, a) => n + a.followups.length, 0);
    const total = asks.length + followups;
    const base = o.baselineQuestions;
    out.push({
      key: "questions",
      name: "Число вопросов за интервью",
      gate: "меньше, чем на `main`",
      value: `${total} (основных ${asks.length} + уточнений ${followups})`,
      status: base === undefined ? "info" : total < base ? "ok" : "fail",
      num: total,
      details: [...(base === undefined ? [] : [`на main: ${base}`]), ...cut],
    });
  }
  return out;
}

// ---------------- прогон ----------------

export interface TalkerRun {
  persona: Persona;
  sim: SimResult;
  steps: SimStep[];
  multiTopic: boolean;
  /** #851: флаг touch_name_guard у интервью (только вместе с multi_topic) */
  nameGuard?: boolean;
  /** #893: флаг record_loop у интервью (только вместе с multi_topic) */
  recordLoop?: boolean;
  /** #893: сколько формулировок модели отклонила проверка фактов без ИИ (spine.fact_rejected) — только с recordLoop */
  factRejected?: number;
  asks: TalkerAsk[];
  metrics: TalkerMetric[];
}

export async function runTalker(o: {
  persona: Persona;
  ai: Pick<AiRouter, "run">;
  maxCalls?: number;
  mode?: string;
  baselineQuestions?: number;
  /** Флаг multi_topic у интервью (#677 B). По умолчанию включён; false — код «как до эпика» (замер «до») */
  multiTopic?: boolean;
  /** #851: флаг touch_name_guard (мама, папа, бабушки и дедушки, супруг full — только с именем). По умолчанию выключен */
  nameGuard?: boolean;
  /** #893: флаг record_loop (проверка фактов формулировки, углубление без повтора). По умолчанию выключен */
  recordLoop?: boolean;
  /** Ещё зависимости интервью — поверх собранных здесь */
  deps?: Partial<InterviewDeps>;
  now?: () => Date;
}): Promise<TalkerRun> {
  if (!o.persona.monologues.length || !o.persona.gold.length) throw new Error(`«${o.persona.key}» — не «говорун»: нет разделов «Сценарные монологи» и «Золото разметки»`);
  const bank = talkersBank(o.persona);
  for (const m of o.persona.monologues) if (!bank.get(m.questionId)) throw new Error(`${o.persona.key}: вопроса-триггера ${m.questionId} нет в банке`);
  const multiTopic = o.multiTopic !== false;
  const nameGuard = multiTopic && o.nameGuard === true;
  const recordLoop = multiTopic && o.recordLoop === true;
  const steps: SimStep[] = [];
  const sim = await runSimulation({
    persona: o.persona,
    behavior: resolveBehavior(o.persona),
    ai: o.ai,
    maxCalls: o.maxCalls,
    mode: o.mode,
    bank,
    bookAssembler: true,
    gapQuestions: true,
    // редактор — только у историй с разметкой (на его текст сборщик переносит куски); перевода нет
    chapters: (story) => (readTouched(story) ?? []).length > 0,
    bookLangs: ["ru"],
    keepRaw: true,
    onStep: (s) => steps.push(s),
    // 2C-2: multi_topic, touch_name_guard и record_loop у интервью — всегда; поля прогона — только подписи отчёта
    ...(o.deps ? { deps: o.deps } : {}),
    ...(o.now ? { now: o.now } : {}),
  });
  const packs = packsOf(o.persona);
  const factRejected = recordLoop ? Math.max(0, ...steps.map((s) => s.state.spine?.fact_rejected ?? 0)) : undefined;
  return { persona: o.persona, sim, steps, multiTopic, ...(nameGuard ? { nameGuard } : {}), ...(recordLoop ? { recordLoop, factRejected } : {}), asks: talkerAsks(sim, steps, packs), metrics: talkerMetrics({ persona: o.persona, sim, steps, bank, multiTopic, baselineQuestions: o.baselineQuestions }) };
}

// ---------------- итог для сравнения «до / после» ----------------

export interface TalkerSummary {
  version: 1;
  label: string;
  commit?: string;
  mode: string;
  startedAt: string;
  personas: {
    key: string;
    aiCalls: number;
    stoppedBy: SimResult["stoppedBy"];
    metrics: Pick<TalkerMetric, "key" | "value" | "status" | "num">[];
    /** #893: формулировок, отклонённых проверкой фактов (только прогон с record_loop) */
    factRejected?: number;
    /** Что разметило интервью: «roots-01 (монолог): R3 partial, R4 partial» — для разбора «до / после» */
    touched?: string[];
  }[];
}

export function summarizeTalkers(runs: readonly TalkerRun[], o: { label: string; commit?: string; mode: string }): TalkerSummary {
  return {
    version: 1,
    label: o.label,
    ...(o.commit ? { commit: o.commit } : {}),
    mode: o.mode,
    startedAt: runs[0]?.sim.startedAt ?? new Date().toISOString(),
    personas: runs.map((r) => ({
      key: r.persona.key,
      aiCalls: r.sim.aiCalls.used,
      stoppedBy: r.sim.stoppedBy,
      metrics: r.metrics.map((m) => ({ key: m.key, value: m.value, status: m.status, ...(m.num !== undefined ? { num: m.num } : {}) })),
      ...(r.factRejected !== undefined ? { factRejected: r.factRejected } : {}),
      touched: Object.entries(Object.groupBy(touchedRows(r), (t) => `${t.questionId}${t.scripted ? " (монолог)" : ""}`)).map(([k, v]) => `${k}: ${(v ?? []).map((t) => `${t.item} ${t.level}`).join(", ")}`),
    })),
  };
}

/** Итог прошлого прогона (`--compare`): не тот формат — null, сравнение просто не показывается. */
export function parseTalkerSummary(raw: unknown): TalkerSummary | null {
  const o = raw as Partial<TalkerSummary> | null;
  return o && o.version === 1 && Array.isArray(o.personas) && typeof o.label === "string" ? (o as TalkerSummary) : null;
}

export const baselineQuestionsOf = (before: TalkerSummary | null | undefined, persona: string): number | undefined =>
  before?.personas.find((p) => p.key === persona)?.metrics.find((m) => m.key === "questions")?.num;

// ---------------- отчёт ----------------

const ICON: Record<GateStatus, string> = { ok: "✅", fail: "🔴", na: "⚪", info: "ℹ️" };
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n+/g, " ");
const STOP: Record<NonNullable<SimResult["stoppedBy"]>, string> = { questions: "лимит вопросов", budget: "лимит запросов к ИИ", ai_unavailable: "ИИ недоступен" };

/** Строка-итог: «ворота: пройдено 3, не пройдено 2, нет данных 5». */
export function talkerLine(metrics: readonly TalkerMetric[]): string {
  const n = (s: GateStatus) => metrics.filter((m) => m.status === s).length;
  return `ворота: ✅ ${n("ok")} · 🔴 ${n("fail")} · ⚪ нет данных ${n("na")}`;
}

function gatesTable(r: TalkerRun, before: TalkerSummary | null): string[] {
  const prev = before?.personas.find((p) => p.key === r.persona.key);
  const head = prev ? `| Метрика | Ворота | ${cell(before!.label)} | Сейчас | |` : "| Метрика | Ворота | Сейчас | |";
  const out = [head, prev ? "| --- | --- | --- | --- | --- |" : "| --- | --- | --- | --- |"];
  for (const m of r.metrics) {
    const was = prev?.metrics.find((x) => x.key === m.key);
    out.push(`| ${cell(m.name)} | ${cell(m.gate)} | ${prev ? `${cell(was?.value ?? "—")} | ` : ""}${cell(m.value)} | ${ICON[m.status]} |`);
  }
  return out;
}

/** Таблица «триггер → золото → что сделало интервью» — для чтения глазами. */
function triggersTable(r: TalkerRun): string[] {
  const out = ["| Триггер | Монолог | Исход вопроса | Уточнений | Золото |", "| --- | --- | --- | --- | --- |"];
  const OUTCOME = { answered: "ответ принят", skipped: "пропущен", later: "отложен", offtopic: "«не по теме»", not_finished: "не закончен" } as const;
  for (const m of r.persona.monologues) {
    const turn = r.sim.turns.find((t) => t.scripted && (t.monologue ?? t.questionId) === m.questionId);
    const said = Boolean(turn);
    const q = r.sim.questions.find((x) => x.id === m.questionId);
    const gold = r.persona.gold.filter((g) => g.trigger === m.questionId).map((g) => `${g.item} ${g.level}`).join(", ");
    const where = !said ? "⚠️ не прозвучал" : turn!.questionId === m.questionId ? "прозвучал" : `прозвучал в ответ на ${turn!.questionId}`;
    out.push(`| ${m.questionId} | ${where} | ${q ? OUTCOME[q.outcome] : "вопрос не задан"} | ${q?.followups ?? "—"} | ${cell(gold)} |`);
  }
  return out;
}

function header(r: TalkerRun, o: { label: string; mode: string; commit?: string }): string[] {
  const steps = Object.entries(r.sim.aiCalls.byStep).map(([s, n]) => `${s} ${n}`).join(", ");
  const limit = Number.isFinite(r.sim.aiCalls.limit) ? ` из ${r.sim.aiCalls.limit}` : "";
  return [
    `- Прогон: **${o.label}**${o.commit ? ` · коммит \`${o.commit.slice(0, 7)}\`` : ""} · режим ИИ: ${o.mode}${o.mode === "mock" ? " (заглушка — числа не показательны)" : ""}`,
    `- Персонаж: ${r.persona.name} (\`${r.persona.key}\`), профиль \`multi-topic\`: монологов прозвучало ${r.sim.turns.filter((t) => t.scripted).length} из ${r.persona.monologues.length}; банк — ${talkersBank(r.persona).all().length} вопросов (пункты золота + обязательные)`,
    `- Флаги интервью: \`book_assembler\`, \`gap_questions\` · \`multi_topic\`: **${r.multiTopic ? "включён" : "выключен"}**${r.nameGuard ? " · `touch_name_guard`: **включён**" : ""}${r.recordLoop ? " · `record_loop`: **включён**" : ""}`,
    ...(r.factRejected !== undefined ? [`- Проверка фактов (#893): формулировок модели отклонено — **${r.factRejected}** из ${r.asks.length} вопросов (вместо них — вопрос банка или вопрос о недостающем)`] : []),
    `- Запросов к ИИ: ${r.sim.aiCalls.used}${limit} (${steps || "нет"}) · ${r.sim.stoppedBy ? `⚠️ остановлено: ${STOP[r.sim.stoppedBy]}${r.sim.stopDetail ? ` (${r.sim.stopDetail})` : ""}` : "интервью завершено агентом"}`,
  ];
}

export interface TalkerReportOptions {
  label: string;
  mode: string;
  commit?: string;
  before?: TalkerSummary | null;
  /** Ссылка на прогон Actions */
  link?: string;
}

/** Короткий отчёт — комментарий в PR / issue: ворота, триггеры, что не прошло. Без диалога. */
export function renderTalkersComment(runs: readonly TalkerRun[], o: TalkerReportOptions): string {
  const out = [TALKERS_MARKER, `## 🗣 eval «рассказчик-говорун» (#677 E) — ${o.label}`, ""];
  if (o.mode === "mock") out.push("⚠️ **mock, числа не показательны**: ответы персонажа и проверка полноты — из заглушки.", "");
  for (const r of runs) {
    out.push(...header(r, o), "", `**${talkerLine(r.metrics)}**`, "", ...gatesTable(r, o.before ?? null), "");
    const notes = r.metrics.filter((m) => m.details.length && (m.status === "fail" || m.status === "na" || m.key === "reask" || m.key === "questions"));
    if (notes.length) {
      out.push("<details><summary>Подробности по метрикам</summary>", "");
      for (const m of notes) out.push(`**${m.name}** — ${m.value}`, ...m.details.map((d) => `- ${d}`), "");
      out.push("</details>", "");
    }
    out.push("<details><summary>Триггеры и золото</summary>", "", ...triggersTable(r), "", "</details>", "");
  }
  out.push("⚪ «нет данных» — метрике нужна разметка интервью с флагом `multi_topic` или отдельный прогон (ОТК); это не ошибка.");
  if (o.link) out.push("", `Полный отчёт с диалогом — [прогон Actions](${o.link}) (summary и артефакт).`);
  return out.join("\n");
}

/** Что разметило интервью: история (её вопрос) → пункты вне вопроса с уровнем и цитатой для «Вы рассказывали…». */
export function touchedRows(r: Pick<TalkerRun, "sim">): { questionId: string; scripted: boolean; item: string; level: string; cue: string; missing: string[]; quote: string }[] {
  const stories = r.sim.raw?.stories ?? [];
  const scripted = new Set(r.sim.turns.filter((t) => t.scripted).map((t) => t.questionId));
  return stories
    .filter((s) => !s.parent_story_id && s.question_id)
    .flatMap((s) =>
      stories
        .filter((x) => x.id === s.id || x.parent_story_id === s.id)
        .flatMap((x) => readTouched(x) ?? [])
        .map((t) => ({ questionId: s.question_id!, scripted: scripted.has(s.question_id!), item: t.item, level: t.level, cue: t.cue, missing: t.missing, quote: t.quote })),
    );
}

/** Полный отчёт: то же + вопросы по порядку и диалог. */
export function renderTalkersReport(runs: readonly TalkerRun[], o: TalkerReportOptions): string {
  const out = [`# eval «рассказчик-говорун» (#677 E) — ${o.label}`, ""];
  for (const r of runs) {
    out.push(`## ${r.persona.name} (${r.persona.key})`, "", ...header(r, o), "", `**${talkerLine(r.metrics)}**`, "", ...gatesTable(r, o.before ?? null), "");
    out.push("### Подробности по метрикам", "");
    for (const m of r.metrics) if (m.details.length) out.push(`**${m.name}** — ${m.value}`, ...m.details.map((d) => `- ${d}`), "");
    out.push("### Триггеры и золото", "", ...triggersTable(r), "");
    out.push("### Вопросы по порядку", "", "| № | Вопрос | Раздел | Пункт | Вид | Уточнений | Как прозвучал |", "| --- | --- | --- | --- | --- | --- | --- |");
    r.asks.forEach((a, i) => {
      const kind = a.gap ? `пробел «${a.gap}»` : DEEPEN_RE.test(a.text) ? "углубление" : "вопрос";
      out.push(`| ${i + 1} | ${a.id} | ${a.block} | ${a.item ?? "—"} | ${kind} | ${a.followups.length} | ${cell(short(a.text, 160))} |`);
    });
    const marks = touchedRows(r);
    out.push("", "### Разметка интервью (`touched`)", "");
    if (!marks.length) out.push(r.multiTopic ? "Интервью ничего не разметило." : "Интервью шло без флага `multi_topic` — разметки нет.");
    else {
      out.push("| Ответ на вопрос | Пункт | Уровень | Цитата (`cue`) | Границы куска (`quote`) | Не хватает |", "| --- | --- | --- | --- | --- | --- |");
      for (const t of marks) out.push(`| ${t.questionId}${t.scripted ? " (монолог)" : ""} | ${t.item} | ${t.level} | ${cell(short(t.cue, 90))} | ${cell(short(t.quote, 120))} | ${cell(t.missing.join("; "))} |`);
      // текст после редактора — по нему сборщик ищет куски (причины «остался в своей главе» — в подробностях метрики)
      const edited = r.sim.chapters.filter((c) => c.text_ru?.trim());
      if (edited.length) out.push("", "<details><summary>Тексты после редактора (истории с разметкой)</summary>", "", ...edited.flatMap((c) => [`**${c.questionId}**`, "", c.text_ru!.trim(), ""]), "</details>");
    }
    out.push("", "### Диалог", "");
    for (const t of r.sim.turns) {
      if (t.role === "note") out.push(`_${t.text}_`, "");
      else if (t.role === "persona") out.push(`**${r.persona.name}${t.scripted ? " (монолог)" : ""}:** ${t.text}`, "");
      else out.push(`**Агент${t.role === "followup" ? " (уточнение)" : ` · ${t.questionId}`}:** ${t.text}`, "");
    }
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}
