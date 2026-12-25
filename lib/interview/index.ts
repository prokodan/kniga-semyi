import "server-only";
// Публичный вход интервью-агента (I10) для API-ручек:
//   import { interview } from "@/lib/interview";
//   await interview.startSession({ familyId, storytellerId, mode, token });
//   await interview.submitAnswer(sessionId, { text } | { storyId }, { token });
//   await interview.skip(sessionId, "skip" | "later", { token });
//   await interview.leave(sessionId, { token });   // #321: закрыли страницу на уточнении
//   await interview.questionLine(sessionId, { token, langs: ["ko"] });   // #553: перевод формулировки вопроса
// ИИ — только через роутер (@/lib/ai). Без Supabase — память процесса (локальная разработка).
import { after } from "next/server";
import { ai } from "@/lib/ai";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { interviewRepo } from "@/lib/db/interview";
import { editionOf, editionRefunded, profileOf, type Edition } from "@/content/editions";
import { hasRight, paymentsV2, serverPayments } from "@/lib/payments/server";
import { flagFor } from "@/lib/source-flag";
import type { KinAsk } from "./kin";
import { type SourceCtx } from "@/lib/source-rules";
import { familyPacks } from "./bank";
import { createInterview, type Interview } from "./engine";
import { allowedQuestionLangs, questionLangOf } from "./phrases/lang";
import type { PhraseLang } from "./phrases";
import type { LineLang } from "./question-line";
import { MemoryInterviewRepo, type InterviewRepo } from "./repo";

const g = globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo };
let instance: Interview | null = null;

function getRepo(): InterviewRepo {
  // #233: банк вопросов по культурным пакетам семьи. А3-4: база — Kysely (флаг repo_sql + DATABASE_URL) или supabase-js
  const dbRepo = interviewRepo();
  if (dbRepo) return dbRepo;
  g.__interviewMemoryRepo ??= new MemoryInterviewRepo(); // переживает hot-reload в dev
  g.__interviewMemoryRepo.resume = true; // #413: как в базе — продолжаем открытую сессию
  g.__interviewMemoryRepo.packsResolver ??= memoryPacks;
  // #488: локально без базы — стена «Корней» и демо-оплата как в базе: книга оплачена, если в памяти есть демо-заказ
  // (MemoryDemoOrderStore из app/api/checkout/orders живёт в том же процессе). Без этого локально стены не было.
  g.__interviewMemoryRepo.bookPaid = async (familyId) => {
    const orders = (globalThis as { __demoOrderStore?: { latestPaid(id: string): Promise<unknown> } }).__demoOrderStore;
    const legacy = async () => Boolean(orders && (await orders.latestPaid(familyId)));
    // S1а (флаг payments_v2): права — entitlements в памяти процесса (lib/db/payments), иначе старый путь
    return paymentsV2() ? hasRight(familyId, "book", legacy) : legacy();
  };
  // локально без базы — пол и год рождения из карточки /start (как storytellers в базе), иначе «мужа или жену» мужчине
  g.__interviewMemoryRepo.storytellerCard = async (storytellerId) => {
    const store = getFamilyStore();
    const st = store instanceof MemoryFamilyStore ? store.storytellers.get(storytellerId) : undefined;
    if (!st) return null;
    const birthPlace = st.birth_place?.trim() || null;
    return { gender: st.gender === "f" || st.gender === "m" ? st.gender : null, birthYear: typeof st.birth_year === "number" ? st.birth_year : null, ...(birthPlace ? { birthPlace } : {}) };
  };
  return g.__interviewMemoryRepo;
}

/** #233, локально без Supabase: пакеты семьи из памяти (семья создана на /start в этом же процессе). */
function memoryPacks(familyId: string): string[] | null {
  const store = getFamilyStore();
  const family = store instanceof MemoryFamilyStore ? store.families.get(familyId) : undefined;
  return family ? familyPacks(family, true) : null;
}

/**
 * Контекст флага семьи с источником (2C-5): labs и families.source. Ошибка / нет семьи — источник «family», labs нет:
 * решает окружение. В памяти — из локального хранилища.
 */
async function sourceCtxOf(familyId: string): Promise<SourceCtx> {
  const dbRepo = interviewRepo();
  if (!dbRepo) {
    const store = getFamilyStore();
    const f = store instanceof MemoryFamilyStore ? store.families.get(familyId) : undefined;
    return { familyId, labs: f?.labs ?? null, source: f?.source ?? "family" };
  }
  // labs — колонка из миграции #223; ошибка / нет семьи — решает окружение
  const f = (await dbRepo.familySource?.(familyId)) ?? null;
  return { familyId, labs: f?.labs ?? null, source: f?.source ?? "family" };
}

/**
 * #553: на какие языки переводить строку под вопросом. Корейский — как просит экран (он показывает строку у книги с
 * корейским), казахский — только с флагом spoken_kk (киоск и центр — без казахского по правилу источника, 2C-5).
 */
async function lineLangs(familyId: string, wanted: readonly LineLang[]): Promise<LineLang[]> {
  if (!wanted.includes("kk")) return [...wanted];
  const ctx = await sourceCtxOf(familyId);
  return wanted.filter((l) => l === "ko" || flagFor("spoken_kk", ctx));
}

/**
 * Л1a (флаг interview_lang_full): язык фраз движка — язык вопросов рассказчика (рассказ целиком не по-русски).
 * Казахский — только вместе с spoken_kk (киоск и центр — без казахского по правилу источника). Флаг выключен,
 * ошибка, нет рассказчика — ru: всё как до Л1a.
 */
async function questionLang(familyId: string, storytellerId: string): Promise<PhraseLang> {
  const ctx = await sourceCtxOf(familyId);
  if (!flagFor("interview_lang_full", ctx)) return "ru";
  const view = await getFamilyStore().getFamilyById(familyId);
  const st = view?.storytellers.find((s) => s.id === storytellerId);
  // Л2d: en / uk — только с флагами spoken_en / spoken_uk (выключили флаг — вопросы снова по-русски)
  // Л9b (#1423): «По-корейски» (spoken_langs = ["ko"]) — только с флагом spoken_ko; корё мар целиком (["koryo"]) → ko, как раньше
  const koryo = Boolean(st?.spoken_langs?.includes("koryo"));
  return questionLangOf(st?.spoken_langs, allowedQuestionLangs((flag) => flagFor(flag, ctx), koryo));
}

/** Л1d (флаг lang_live): язык вопросов читаем на каждом вопросе, а не раз на старте сессии. */
async function langLive(familyId: string): Promise<boolean> {
  return flagFor("lang_live", await sourceCtxOf(familyId));
}

/** [И1] #1697 (флаг interview_kin): чужое родство не принимаем за своё — «отец мужа Иван» не муж, «у сестры детей не было» не о рассказчике. */
async function ownKin(familyId: string): Promise<boolean> {
  return flagFor("interview_kin", await sourceCtxOf(familyId));
}

/** [Ф2] (флаг careful_talk): «хватит», «не помню», голое «нет» и горе — без расспросов, другая тема. */
async function careful(familyId: string): Promise<boolean> {
  return flagFor("careful_talk", await sourceCtxOf(familyId));
}

/** В2a (#1487, флаг book_editions): вопросы родных, которые ещё могут прозвучать, — только у Полной версии. Иначе пусто, как до В2a. */
async function kinAsks(familyId: string, storytellerId: string): Promise<KinAsk[]> {
  const e = await edition(familyId);
  if (!e.on || !profileOf(e.edition)?.newChapters.includes("grandkids_ask")) return []; // только Полная
  const { pendingKinAsks } = await import("@/lib/db/kin");
  return pendingKinAsks(familyId, storytellerId);
}

/** В2a: ответ (или отказ) на вопрос родных — в kin_questions. */
async function kinAnswered(familyId: string, kinId: string, storyId: string | null): Promise<void> {
  const { markKinAnswered } = await import("@/lib/db/kin");
  await markKinAnswered(familyId, kinId, storyId);
}

/**
 * В1a (флаг book_editions): флаг у семьи и версия книги из права на заказ (entitlements: book.<версия>, upgrade.<от>.<до> —
 * каталог В1c). Флаг выключен — версии нет, интервью как до В1. Сбой чтения прав — версии нет (как до оплаты: «Корни»
 * одинаковы для всех, дальше стена оплаты решает по праву book), флаг остаётся.
 */
async function edition(familyId: string): Promise<{ on: boolean; edition: Edition | null; refunded?: boolean }> {
  if (!flagFor("book_editions", await sourceCtxOf(familyId))) return { on: false, edition: null };
  try {
    const rights = { entitlements: await serverPayments().store.entitlementsOf(familyId) };
    // Х3 (#1534): старшее право снято возвратом — открытая сессия понижает версию
    return { on: true, edition: editionOf(rights), refunded: editionRefunded(rights) };
  } catch (e) {
    console.warn("[interview] версия книги:", e instanceof Error ? e.message : e);
    return { on: true, edition: null };
  }
}

/**
 * #711: вызов ИИ, которого ответ интервью не ждёт (разметка шага touch), — держим функцию живой через after(), чтобы он
 * доработал и лёг в кэш ИИ: на следующем ходу разметка берётся оттуда. Вне запроса (скрипты) after() бросает — тогда
 * вызов просто дорабатывает в этом процессе.
 */
function background(work: Promise<unknown>): void {
  try {
    after(() => work);
  } catch {
    void work;
  }
}

function get(): Interview {
  instance ??= createInterview({ ai, repo: getRepo(), lineLangs, background, questionLang, langLive, ownKin, careful, edition, kinAsks, kinAnswered });
  return instance;
}

export const interview: Pick<Interview, "startSession" | "submitAnswer" | "skip" | "leave" | "questionLine"> = {
  startSession: (input) => get().startSession(input),
  submitAnswer: (id, input, opts) => get().submitAnswer(id, input, opts),
  skip: (id, action, opts) => get().skip(id, action, opts),
  leave: (id, opts) => get().leave(id, opts),
  questionLine: (id, opts) => get().questionLine(id, opts),
};

export { InterviewError, type AnswerResult, type StartResult, type QuestionView } from "./engine";
export { MAX_FOLLOWUPS } from "./policy";
