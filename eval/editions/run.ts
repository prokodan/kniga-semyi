// В2c (#1507, флаг book_editions): прогон eval версий книги — интервью вымышленного рассказчика на настоящем движке
// (lib/interview, ИИ — заглушка проекта mock) и сборка глав настоящим сборщиком (lib/book/assemble/job.ts) на базе в памяти.
// ИИ сборщика — «честный» сценарий: абзац на рассказ дословно. Значит, прогон меряет код версий (какие вопросы звучат,
// сколько уточнений, как рассказы раскладываются по главам и доходят до книги), а не качество модели — это отдельный
// живой прогон (eval/assembler*.ts). Модуль без vi.mock: подмены (версия семьи, platformStore) ставит тест.
import type { SupabaseClient } from "@supabase/supabase-js";
import { EDITION_PROFILES, profileOf, questionInEdition, type Edition } from "@/content/editions";
import { isKinAnswer } from "@/content/questions/kin";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiRouter } from "@/lib/ai/router";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { bookGroups, editionRows, profileFor, staleHeads } from "@/lib/book/assemble/edition";
import { runChapterUnit, type ChapterKey } from "@/lib/book/assemble/job";
import { readyChaptersAny, type ChapterPiece } from "@/lib/book/chapters";
import { bankForEdition, bankForPacks } from "@/lib/interview/bank";
import { createInterview, type AnswerResult } from "@/lib/interview/engine";
import type { KinAsk } from "@/lib/interview/kin";
import type { PhraseLang } from "@/lib/interview/phrases";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import type { BookChapter, BookLang, LifeBlock, Story } from "@/lib/types";
import { spokenOf } from "../parity/dims";
import { fakeDb, type Row } from "./fake-db";
import { kinYearOf, numOf, yearOf, type EditionPersona } from "./personas";

export const FAM = "5d0c2a8e-3f41-4b6a-9e1d-7c2f0b8a4e11";
export const ST = "8b7e1f20-64d3-4c59-a0b2-1e9d3c5f7a62";
const REPO_FAM = "fam-eval";
const REPO_ST = "st-eval";

/** id вопроса родных j — постоянный (uuid v4 по форме), чтобы прогон воспроизводился. */
export const kinRowId = (j: number) => `00000000-0000-4000-8000-${String(j + 1).padStart(12, "0")}`;

/** Полный банк семьи (флаг book_assembler) — номер вопроса в нём = номер ответа персонажа, у всех версий один. */
export function legacyBank(p: EditionPersona) {
  return bankForPacks(p.packs, spokenOf(p.lang)[0] as never, { bookAssembler: true });
}

/** Обязательные вопросы (то, что звучит в Короткой: must-пункты костяка + «Корни») — их ждём в книге любой версии. */
export function mustIds(p: EditionPersona): string[] {
  return legacyBank(p)
    .all()
    .filter((q) => questionInEdition(EDITION_PROFILES.short, q, p.packs))
    .map((q) => q.id);
}

export interface Anchor {
  /** id вопроса банка или kin-<uuid> */
  question: string;
  block: LifeBlock | null;
  /** что ищем в книге (год основного ответа, число уточнения, год ответа родным) */
  value: string;
  kind: "main" | "followup" | "kin";
}

export interface InterviewRun {
  asked: string[];
  /** вопросы, на которые ответили (без вопросов родных) */
  answered: string[];
  followups: Map<string, number>;
  anchors: Anchor[];
  kinAsked: string[];
  kinAnswered: [string, string | null][];
  stories: Story[];
  upgrade: { at: string; edition: Edition; added: { block: LifeBlock; count: number }[]; message: string } | null;
  /** «Глава N из M»: M по ходу интервью */
  totals: number[];
  /** Апгрейд: снимок рассказов в момент апгрейда (что было записано до него) */
  beforeUpgrade: Story[] | null;
  finished: boolean;
}

type Ai = { run<S extends AiStep>(step: S, input: AiInput<S>, opt?: unknown): Promise<AiOutput<S>> };

function mockAi(): Ai {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  return { run: (step, input, opt) => router.run(step, input, opt as never) };
}

const nextId = (r: AnswerResult): string | null => (r.type === "nextQuestion" ? r.question.id : r.type === "blockDone" ? (r.nextQuestion?.id ?? null) : null);

/**
 * Интервью персонажа: отвечает на каждый вопрос своим ответом, на каждое уточнение — своим (с якорем). edition — версия
 * (null — семья без версии); upgradeAt — раздел, на первом вопросе которого семья докупает Полную (симуляция апгрейда).
 */
export async function interview(p: EditionPersona, edition: Edition | null, o: { upgradeAt?: LifeBlock; upgradeTo?: Edition } = {}): Promise<InterviewRun> {
  let current = edition;
  const repo = new MemoryInterviewRepo();
  repo.addFamily(REPO_FAM, "tok-eval", [REPO_ST]);
  repo.packs.set(REPO_FAM, p.packs);
  repo.paid.add(REPO_FAM);
  const kinAnswered: [string, string | null][] = [];
  // правило продукта (lib/interview/index.ts kinAsks): вопросы родных звучат только у версии с новой главой «Внуки спрашивают»
  const kinAsks = async (): Promise<KinAsk[]> =>
    profileOf(current)?.newChapters.includes("grandkids_ask")
      ? p.kin.map((k, j) => ({ id: kinRowId(j), text: k.text, by: k.by, age: k.age, storytellerId: null, verdict: k.verdict })).filter((k) => !kinAnswered.some(([id]) => id === k.id))
      : [];
  const engine = createInterview({
    ai: mockAi() as never,
    repo,
    questionLang: async () => p.lang as PhraseLang,
    ...(edition ? { edition: async () => ({ on: true, edition: current }) } : {}),
    kinAsks,
    kinAnswered: async (_f, id, story) => void kinAnswered.push([id, story]),
  });
  const bank = legacyBank(p);
  const indexOf = (id: string) => bank.all().findIndex((q) => q.id === id);
  const out: InterviewRun = { asked: [], answered: [], followups: new Map(), anchors: [], kinAsked: [], kinAnswered, stories: [], upgrade: null, totals: [], beforeUpgrade: null, finished: false };

  const s = await engine.startSession({ familyId: REPO_FAM, storytellerId: REPO_ST });
  out.totals.push(s.progress.blocksTotal);
  let q: { id: string; block: LifeBlock | null } | null = { id: s.question.id, block: s.question.block as LifeBlock };
  for (let step = 0; step < 400 && q; step++) {
    if (o.upgradeAt && !out.upgrade && current !== (o.upgradeTo ?? "full") && q.block === o.upgradeAt) {
      out.beforeUpgrade = [...repo.stories.values()].map((x) => structuredClone(x));
      current = o.upgradeTo ?? "full";
    }
    out.asked.push(q.id);
    const kin = isKinAnswer(q.id);
    const j = kin ? p.kin.findIndex((_, n) => q!.id === `kin-${kinRowId(n)}`) : -1;
    const i = kin ? -1 : indexOf(q.id);
    if (kin) out.kinAsked.push(q.id);
    const text = kin ? p.kinAnswer(j) : p.answer(Math.max(i, 0));
    out.anchors.push({ question: q.id, block: q.block, value: kin ? kinYearOf(j) : yearOf(Math.max(i, 0)), kind: kin ? "kin" : "main" });
    let r = await engine.submitAnswer(s.sessionId, { text });
    let k = 0;
    while (r.type === "followup") {
      const t = p.followup(Math.max(i, 0), k);
      out.anchors.push({ question: q.id, block: q.block, value: numOf(Math.max(i, 0), k), kind: "followup" });
      k += 1;
      r = await engine.submitAnswer(s.sessionId, { text: t });
    }
    if (!kin) out.followups.set(q.id, (out.followups.get(q.id) ?? 0) + k);
    if (r.upgrade && !out.upgrade) out.upgrade = { at: q.id, edition: r.upgrade.edition, added: r.upgrade.added.map((a) => ({ block: a.block, count: a.count })), message: r.upgrade.message };
    out.totals.push(r.progress.blocksTotal);
    if (r.type === "finished") {
      out.finished = true;
      break;
    }
    const id = nextId(r);
    const view = r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null;
    q = id && view ? { id, block: (view.block as LifeBlock) ?? null } : null;
  }
  const state = repo.sessions.get(s.sessionId)!.state as { answered_question_ids?: string[] };
  out.answered = (state.answered_question_ids ?? []).filter((x) => !isKinAnswer(x));
  out.stories = [...repo.stories.values()].map((x) => structuredClone(x));
  return out;
}

/** Текст рассказа после конвейера (транскрипт и ответы на уточнения — шаг edit «честный», без потерь). */
export const storyText = (s: Pick<Story, "transcript" | "followups">) =>
  [s.transcript ?? "", ...(s.followups ?? []).map((f) => f.answer)].map((x) => x.trim()).filter(Boolean).join(" ");

/** База семьи: рассказы интервью как строки stories (ru — text_ru, остальные — оригинал в story_texts, как конвейер Л4e). */
export function familyDb(p: EditionPersona, stories: readonly Story[]) {
  const main = stories.filter((s) => !s.parent_story_id && s.question_id);
  const rows: Row[] = [];
  const texts: Row[] = [];
  main.forEach((s, n) => {
    const kin = isKinAnswer(s.question_id);
    const t = storyText(s);
    rows.push({
      ...s,
      family_id: FAM,
      storyteller_id: ST,
      status: "ready",
      // ответ родным и рецепт — только расшифровка (lib/pipeline/engine.ts: шага edit нет), голос — есть
      text_ru: p.lang === "ru" && !kin ? t : null,
      audio_url: kin ? `audio/${s.id}.webm` : s.audio_url,
      title: p.lang === "ru" && !kin ? `Рассказ ${n + 1}` : null,
      quote: "",
      facts: [],
      created_at: new Date(Date.parse("2026-12-01T09:00:00Z") + n * 60_000).toISOString(),
      updated_at: "2026-12-17T11:00:00Z",
    });
    if (p.lang !== "ru" && !kin) texts.push({ story_id: s.id, lang: p.lang, title: `#${n + 1}`, text: t, quote: "", origin: "ai", status: "ready", is_original: true });
  });
  return fakeDb({
    families: [{ id: FAM, source: "family", labs: [], book_langs: [p.lang], culture_packs: p.packs }],
    storytellers: [{ id: ST, family_id: FAM, name: "Рассказчик", gender: p.gender, spoken_langs: spokenOf(p.lang) }],
    stories: rows,
    story_texts: texts,
    family_entities: [],
    book_chapters: [],
  });
}

type Router = Pick<AiRouter, "run" | "runWithMeta">;

/** ИИ сборщика по сценарию: абзац на рассказ дословно, судьи без замечаний, литературная запись — тот же текст. */
export function faithfulAi(calls: { step: string }[] = []): Router {
  const run = async (step: string, input: Record<string, unknown>) => {
    calls.push({ step });
    if (step === "assemble" && input.link) return { parts: [{ stories: [], text: "", ladder: false }], epigraph: "", subtitle: "" };
    if (step === "assemble") {
      const stories = input.stories as { id: string; text: string }[];
      return { parts: stories.map((s) => ({ stories: [s.id], text: s.text, ladder: false })), epigraph: "", subtitle: "" };
    }
    if ((step === "judge" || step === "judge_pairwise") && input.polish) return { scores: [], polish: { issues: [], restored: [], comment: "сверено" } };
    if (step === "judge_pairwise") return { scores: [], pairwise: { winner: "tie", axes: { coherence: "tie", order: "tie", voice: "tie", repeats: "tie" }, reason: "ровно" } };
    if (step === "polish") return { text: String(input.text) };
    if (step === "judge") {
      const id = (input.coherence as { chapters: { id: string }[] }).chapters[0]!.id;
      return { scores: [], coherence: [{ id, seams: 4, flow: 4, order: 4, consistency: 4, repeats: 4, comment: "ровно" }] };
    }
    if (step === "back_translate") return { chapters: (input.chapters as { id: string; text_ru: string }[]).map((c) => ({ id: c.id, back_ru: c.text_ru, meaning: 5, flags: [] })) };
    if (step === "translate") return { text_ko: String(input.text_ru), title_ko: "", quote_ko: "", names: [] };
    if (step === "align") return { text: "", words: [] };
    throw new Error(`не ждали шага ${step}`);
  };
  return { run, runWithMeta: async (step: string, input: Record<string, unknown>) => ({ output: await run(step, input), model: `mock-${step}`, provider: "mock", cached: false }) } as unknown as Router;
}

const key = (block: LifeBlock): ChapterKey => ({ familyId: FAM, storytellerId: ST, block });

/** Все главы версии: «головы» групп, затем разбуженные разделы и проход по всем (как таймер /api/cron/assemble). */
export async function assembleAll(db: SupabaseClient, ai: Router, edition: Edition | null) {
  const heads = bookGroups(profileFor(edition)).map((g) => g.head);
  const order: LifeBlock[] = [...heads];
  const seen = new Set<LifeBlock>();
  while (order.length) {
    const b = order.shift()!;
    for (let i = 0; i < 25; i++) {
      const res = await runChapterUnit(db, ai as never, key(b));
      for (const w of res.wake ?? []) if (!seen.has(w.block)) order.push(w.block);
      if (!res.more) break;
    }
    seen.add(b);
  }
}

export interface BookView {
  /** главы книги по порядку групп версии: текст главы (если показана главой) или рассказы раздела */
  chapters: { head: LifeBlock; blocks: readonly LifeBlock[]; shownAsChapter: boolean; text: string; sourceWords: number; words: number; storyIds: string[] }[];
  stale: LifeBlock[];
}

const piecesText = (pieces: readonly ChapterPiece[]) => pieces.map((p) => (p.kind === "ladder" ? p.lines.join(" ") : p.text)).join("\n\n");
export const wordsOf = (t: string) => t.split(/\s+/).filter(Boolean).length;

/** Книга глазами семьи: по группам версии — глава (готовая) или рассказы раздела (как показ книги без главы). */
export function bookView(tables: Record<string, Row[]>, p: EditionPersona, edition: Edition | null): BookView {
  const profile = profileFor(edition);
  const rows = (tables.book_chapters ?? []) as unknown as BookChapter[];
  const shown = readyChaptersAny(editionRows(rows, profile), ST, [p.lang as BookLang]);
  const stories = (tables.stories ?? []).filter((s) => s.status === "ready" && !s.parent_story_id && !isKinAnswer(s.question_id as string));
  const textOf = (s: Row) => (p.lang === "ru" ? String(s.text_ru ?? "") : String((tables.story_texts ?? []).find((t) => t.story_id === s.id && t.is_original)?.text ?? ""));
  const chapters = bookGroups(profile).map((g) => {
    const own = stories.filter((s) => g.blocks.includes(s.block as LifeBlock));
    const sourceWords = own.reduce((n, s) => n + wordsOf(textOf(s)), 0);
    const ch = shown.get(g.head);
    const text = ch ? piecesText(ch.texts[p.lang as BookLang]!.pieces) : own.map(textOf).join("\n\n");
    return { head: g.head, blocks: g.blocks, shownAsChapter: Boolean(ch), text, sourceWords, words: wordsOf(text), storyIds: ch ? ch.storyOrder : own.map((s) => String(s.id)) };
  });
  return { chapters, stale: staleHeads(rows, profile) };
}

/** Якорь найден в тексте как отдельное число (1945 ≠ 19456). */
export const hasAnchor = (text: string, value: string) => new RegExp(`(^|[^\\d])${value}([^\\d]|$)`).test(text);

/** Номера вопросов версии в порядке банка (что должно прозвучать). */
export const editionIds = (p: EditionPersona, e: Edition | null) => bankForEdition(legacyBank(p), e, p.packs).all().map((q) => q.id);
