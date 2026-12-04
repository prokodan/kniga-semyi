import "server-only";
// #572 предзагрузка: пока рассказчик отвечает, клиент скачивает аудио того, что, скорее всего, прозвучит следующим, —
// следующий вопрос костяка и через одного (текст банка с бережной припиской), переход в следующую главу, частые мостики
// («Спасибо, рассказ сохранён…», «Хорошо, давайте о другом.»), переспрос имени. Только готовая библиотека: живое заранее
// не синтезируем. Движок интервью не трогаем — считаем кандидатов теми же чистыми функциями на копии состояния сессии.
// Модель next_question часто переформулирует вопрос (v2) — тогда он прозвучит живым синтезом; предзагрузка спасает
// первый вопрос, вопросы без формулировки модели, мостики и приписки.
import { getDbOrNull } from "@/lib/db";
import { bankForPacks, getQuestionBank } from "@/lib/interview/bank";
import { CONFIRM_TAIL } from "@/lib/interview/names";
import { blockTransition, candidateQuestions, type SessionState } from "@/lib/interview/policy";
import { bankText, spineCandidates, spineOf } from "@/lib/interview/spine";
import type { Session } from "@/lib/types";
import { ACKS, ENGINE_PHRASES, FILLERS, NEUTRAL_BRIDGES, SYNC_FILLERS } from "./library-texts";
import { libraryLinks } from "./synth";

/** Мостики, которые звучат чаще всего — их держим в кэше браузера с первой минуты. */
const COMMON = [ENGINE_PHRASES.saved!, ENGINE_PHRASES.skip!, ENGINE_PHRASES.later!, CONFIRM_TAIL, "Если не хочется — можно пропустить."];

async function sessionOf(id: string): Promise<Session | null> {
  const db = getDbOrNull();
  if (db) {
    const { data } = await db.from("sessions").select("id, family_id, state, ended_at").eq("id", id).maybeSingle();
    return (data as Session | null) ?? null;
  }
  const repo = (globalThis as { __interviewMemoryRepo?: { getSession(id: string): Promise<Session | null> } }).__interviewMemoryRepo;
  return repo ? repo.getSession(id) : null;
}

/** Тексты, которые прозвучат следующими (без мостиков модели и уточнений — их заранее не знает никто). */
export function upcomingTexts(state: SessionState, ahead = 2): string[] {
  const s = structuredClone(state); // кандидаты по костяку правят состояние (закрывают «не для этой семьи») — только копия
  const out: string[] = [];
  const sp = spineOf(s);
  if (sp) {
    const bank = bankForPacks(sp.packs, "ru", { bookAssembler: true });
    const cur = s.current_question_id ? bank.get(s.current_question_id) : undefined;
    const asks = spineCandidates(bank, s, sp, cur?.id, cur?.block).asks.slice(0, ahead);
    for (const a of asks) {
      if (cur && a.question.block !== cur.block) out.push(blockTransition(a.question.block));
      out.push(bankText(a));
    }
  } else {
    const bank = getQuestionBank();
    const cur = s.current_question_id ? bank.get(s.current_question_id) : undefined;
    for (const q of candidateQuestions(bank, s, cur?.id, cur?.block).slice(0, ahead)) {
      if (cur && q.block !== cur.block) out.push(blockTransition(q.block));
      out.push(q.ru);
    }
  }
  return out;
}

/**
 * Что предзагрузить для сессии семьи: { text, url } кусков библиотеки. Без сессии (страница только открылась) —
 * приветствие и частые мостики. Чужая или закрытая сессия — только частые мостики.
 */
/** #593: роль фразы на клиенте — отклик после ответа, фраза-ожидание, нейтральный мостик; U2 — фраза одной очереди звука */
export type VoiceRole = "ack" | "filler" | "neutral" | "wait";

export async function upcomingLinks(
  familyId: string,
  sessionId: string | null,
  /** U2: семье с флагом voice_sync — ещё фразы-ожидания одной очереди звука (роль "wait"); без флага — как было */
  opts: { sync?: boolean } = {},
): Promise<{ text: string; url: string; role?: VoiceRole }[]> {
  // #593: отклики, фразы-ожидания и нейтральные мостики — всегда, их держим в памяти браузера с открытия экрана
  const roles = new Map<string, VoiceRole>([
    ...ACKS.map((t) => [t, "ack"] as const),
    ...FILLERS.map((t) => [t, "filler"] as const),
    ...NEUTRAL_BRIDGES.map((t) => [t, "neutral"] as const),
  ]);
  const texts = [...ACKS, ...COMMON, ...FILLERS, ...NEUTRAL_BRIDGES];
  if (opts.sync) {
    for (const t of SYNC_FILLERS) roles.set(t, "wait");
    texts.push(...SYNC_FILLERS);
  }
  if (!sessionId) texts.unshift(ENGINE_PHRASES.greeting!, ENGINE_PHRASES.welcomeBack!);
  else {
    try {
      const s = await sessionOf(sessionId);
      if (s && s.family_id === familyId && !s.ended_at && s.state) texts.unshift(...upcomingTexts(s.state as unknown as SessionState));
    } catch (e) {
      console.warn("[voice] предзагрузка: сессия", (e as Error).message);
    }
  }
  return (await libraryLinks(texts)).map((l) => {
    const role = roles.get(l.text);
    return role ? { ...l, role } : l;
  });
}
