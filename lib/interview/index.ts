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
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { flagFor } from "@/lib/source-flag";
import { type FamilySource, type SourceCtx } from "@/lib/source-rules";
import { familyPacks } from "./bank";
import { createInterview, type Interview } from "./engine";
import type { LineLang } from "./question-line";
import { MemoryInterviewRepo, SupabaseInterviewRepo, type InterviewRepo } from "./repo";

const g = globalThis as { __interviewMemoryRepo?: MemoryInterviewRepo };
let instance: Interview | null = null;

function getRepo(): InterviewRepo {
  const db = getDbOrNull();
  // #233: банк вопросов по культурным пакетам семьи — только с флагом culture_packs (labs или окружение)
  if (db) return new SupabaseInterviewRepo(db, (f) => flag("culture_packs", { familyId: f.id, labs: f.labs }));
  g.__interviewMemoryRepo ??= new MemoryInterviewRepo(); // переживает hot-reload в dev
  g.__interviewMemoryRepo.resume = true; // #413: как в базе — продолжаем открытую сессию
  g.__interviewMemoryRepo.packsResolver ??= memoryPacks;
  // #488: локально без базы — стена «Корней» и демо-оплата как в базе: книга оплачена, если в памяти есть демо-заказ
  // (MemoryDemoOrderStore из app/api/checkout/orders живёт в том же процессе). Без этого локально стены не было.
  g.__interviewMemoryRepo.bookPaid = async (familyId) => {
    const orders = (globalThis as { __demoOrderStore?: { latestPaid(id: string): Promise<unknown> } }).__demoOrderStore;
    return Boolean(orders && (await orders.latestPaid(familyId)));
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
  return family ? familyPacks(family, flag("culture_packs", { familyId, labs: family.labs ?? null })) : null;
}

/** #105 п. 1–2: меньше вызовов ИИ на ответ — за флагом lang_kk (окружение или labs семьи; киоск — правило по источнику). */
async function fewerCalls(familyId: string): Promise<boolean> {
  return flagFor("lang_kk", await sourceCtxOf(familyId));
}

/**
 * Контекст флага семьи с источником (2C-5): labs и families.source. Ошибка / нет семьи — источник «family», labs нет:
 * решает окружение. В памяти — из локального хранилища.
 */
async function sourceCtxOf(familyId: string): Promise<SourceCtx> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore();
    const f = store instanceof MemoryFamilyStore ? store.families.get(familyId) : undefined;
    return { familyId, labs: f?.labs ?? null, source: f?.source ?? "family" };
  }
  // "*": labs — колонка из миграции #223; ошибка / нет семьи — решает окружение
  const { data } = await db.from("families").select("*").eq("id", familyId).maybeSingle();
  const f = data as { labs?: string[]; source?: FamilySource } | null;
  return { familyId, labs: f?.labs ?? null, source: f?.source ?? "family" };
}

/** #446: интервью по костяку глав (банк v2, слоты, бесплатная глава «Корни») — за флагом book_assembler. */
async function bookAssembler(familyId: string): Promise<boolean> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore();
    const family = store instanceof MemoryFamilyStore ? store.families.get(familyId) : undefined;
    return flag("book_assembler", { familyId, labs: family?.labs ?? null });
  }
  // "*": labs — колонка из миграции #223; ошибка / нет семьи — решает окружение
  const { data } = await db.from("families").select("*").eq("id", familyId).maybeSingle();
  return flag("book_assembler", { familyId, labs: (data as { labs?: string[] } | null)?.labs ?? null });
}

/**
 * #492: вопросы по пробелам собранных глав — подфлаг gap_questions, только вместе с book_assembler (без сборщика глав
 * и пробелов нет). Решается на старте сессии.
 */
async function gapQuestions(familyId: string): Promise<boolean> {
  const labs = await labsOf(familyId);
  return flag("book_assembler", { familyId, labs }) && flag("gap_questions", { familyId, labs });
}

/**
 * #677: «один ответ — несколько историй» — флаг multi_topic, только вместе с book_assembler (разметка — по костяку глав).
 * Решается на старте сессии.
 */
async function multiTopic(familyId: string): Promise<boolean> {
  const labs = await labsOf(familyId);
  return flag("book_assembler", { familyId, labs }) && flag("multi_topic", { familyId, labs });
}

/**
 * #851: мама, папа, бабушки и дедушки, супруг закрываются разметкой только с именем — флаг touch_name_guard, только вместе
 * с multi_topic (движок спрашивает его, лишь когда multi_topic уже включён). Решается на старте сессии.
 */
async function touchNameGuard(familyId: string): Promise<boolean> {
  const labs = await labsOf(familyId);
  return flag("touch_name_guard", { familyId, labs });
}

/** #894: закрытие петли записи — флаг record_loop (наследование пропусков, выбор главы). Решается на старте сессии. */
async function recordLoop(familyId: string): Promise<boolean> {
  const labs = await labsOf(familyId);
  return flag("record_loop", { familyId, labs });
}

/** families.labs семьи (в памяти — из локального хранилища). Ошибка / нет семьи — null: решает окружение. */
async function labsOf(familyId: string): Promise<string[] | null> {
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore();
    return (store instanceof MemoryFamilyStore ? store.families.get(familyId)?.labs : null) ?? null;
  }
  // "*": labs — колонка из миграции #223
  const { data } = await db.from("families").select("*").eq("id", familyId).maybeSingle();
  return (data as { labs?: string[] } | null)?.labs ?? null;
}

/**
 * #553: на какие языки переводить строку под вопросом. Только с флагом book_assembler; корейский — как просит экран
 * (он показывает строку у книги с корейским), казахский — только с флагом spoken_kk.
 */
async function lineLangs(familyId: string, wanted: readonly LineLang[]): Promise<LineLang[]> {
  const ctx = await sourceCtxOf(familyId);
  if (!flag("book_assembler", ctx)) return [];
  return wanted.filter((l) => l === "ko" || flagFor("spoken_kk", ctx));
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
  instance ??= createInterview({ ai, repo: getRepo(), fewerCalls, bookAssembler, gapQuestions, multiTopic, touchNameGuard, recordLoop, lineLangs, background });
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
