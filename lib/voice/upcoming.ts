import "server-only";
// #572 предзагрузка: пока рассказчик отвечает, клиент скачивает аудио того, что, скорее всего, прозвучит следующим, —
// следующий вопрос костяка и через одного (текст банка с бережной припиской), переход в следующую главу, частые мостики
// («Спасибо, рассказ сохранён…», «Хорошо, давайте о другом.»), переспрос имени. Только готовая библиотека: живое заранее
// не синтезируем. Движок интервью не трогаем — считаем кандидатов теми же чистыми функциями на копии состояния сессии.
// Модель next_question часто переформулирует вопрос (v2) — тогда он прозвучит живым синтезом; предзагрузка спасает
// первый вопрос, вопросы без формулировки модели, мостики и приписки.
import { voiceReads } from "@/lib/db/voice";
import { bankForPacks, getQuestionBank } from "@/lib/interview/bank";
import { CONFIRM_TAIL } from "@/lib/interview/names";
import { blockTransition, candidateQuestions, type SessionState } from "@/lib/interview/policy";
import { group, phrase, type PhraseLang } from "@/lib/interview/phrases";
import { bankText, spineCandidates, spineOf } from "@/lib/interview/spine";
import type { Session } from "@/lib/types";
import { ACKS, ENGINE_PHRASES, FILLERS, NEUTRAL_BRIDGES, SYNC_FILLERS } from "./library-texts";
import { libraryLinks } from "./synth";

/** Мостики, которые звучат чаще всего — их держим в кэше браузера с первой минуты. */
const COMMON = [ENGINE_PHRASES.saved!, ENGINE_PHRASES.skip!, ENGINE_PHRASES.later!, CONFIRM_TAIL, "Если не хочется — можно пропустить."];

async function sessionOf(id: string): Promise<Session | null> {
  const db = voiceReads();
  if (db) return (await db.sessionBrief(id)) as Session | null;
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

/**
 * #1277 (Л2a, флаг interview_lang_full): отклики, фразы-ожидания и нейтральные мостики — на языке вопросов сессии
 * (sessions.state.phrase_lang) из каталога фраз: kk — клипы библиотеки (ref `kk:<id>`); для языка без клипов пулы
 * пустые — лучше тишина, чем русская фраза. ru (нет phrase_lang) — пулы прежние, русские.
 */
export function rolePools(lang: PhraseLang, sync: boolean): { role: VoiceRole; text: string }[] {
  const of = (prefix: string, role: VoiceRole) => group(prefix).map((p) => ({ role, text: lang === "ru" ? p.text.ru : p.text[lang] }));
  if (lang === "ru") {
    const out = [
      ...ACKS.map((text) => ({ role: "ack" as const, text })),
      ...FILLERS.map((text) => ({ role: "filler" as const, text })),
      ...NEUTRAL_BRIDGES.map((text) => ({ role: "neutral" as const, text })),
    ];
    return sync ? [...out, ...SYNC_FILLERS.map((text) => ({ role: "wait" as const, text }))] : out;
  }
  return [...of("ack", "ack"), ...of("filler", "filler"), ...of("neutral", "neutral"), ...(sync ? of("wait", "wait") : [])];
}

export async function upcomingLinks(
  familyId: string,
  sessionId: string | null,
  /** U2: семье с флагом voice_sync — ещё фразы-ожидания одной очереди звука (роль "wait"); без флага — как было */
  opts: { sync?: boolean } = {},
): Promise<{ text: string; url: string; role?: VoiceRole }[]> {
  return (await upcomingVoice(familyId, sessionId, opts)).items;
}

/** То же, что upcomingLinks, и язык фраз сессии (#1277: клиент меняет пулы, когда язык сменился). */
export async function upcomingVoice(
  familyId: string,
  sessionId: string | null,
  opts: { sync?: boolean } = {},
): Promise<{ items: { text: string; url: string; role?: VoiceRole }[]; lang: PhraseLang }> {
  let session: Session | null = null;
  if (sessionId) {
    try {
      const s = await sessionOf(sessionId);
      if (s && s.family_id === familyId && !s.ended_at && s.state) session = s;
    } catch (e) {
      console.warn("[voice] предзагрузка: сессия", (e as Error).message);
    }
  }
  const lang: PhraseLang = ((session?.state as SessionState | undefined)?.phrase_lang ?? "ru") as PhraseLang;
  // #593: отклики, фразы-ожидания и нейтральные мостики — всегда, их держим в памяти браузера с открытия экрана
  const pools = rolePools(lang, Boolean(opts.sync));
  const roles = new Map<string, VoiceRole>(pools.map((p) => [p.text, p.role] as const));
  // Ф2 (#1649): бережная приписка — и на языке сессии (раньше в частых мостиках была только русская)
  const common = lang === "ru" ? COMMON : [...(["saved", "skip", "later"] as const).map((n) => phrase(`engine:${n}`, lang)), phrase("gentle:skip", lang)];
  const ru = lang === "ru";
  // порядок прежний: отклики, частые мостики, фразы-ожидания, нейтральные; U2 — фразы одной очереди в конце
  const texts = [
    ...pools.filter((p) => p.role === "ack").map((p) => p.text),
    ...common,
    ...pools.filter((p) => p.role === "filler").map((p) => p.text),
    ...pools.filter((p) => p.role === "neutral").map((p) => p.text),
    ...pools.filter((p) => p.role === "wait").map((p) => p.text),
  ];
  if (!sessionId) texts.unshift(ENGINE_PHRASES.greeting!, ENGINE_PHRASES.welcomeBack!);
  // вопросы банка впереди — по-русски; на языке рассказа вопрос звучит своим клипом (QuestionView.kk), его не тянем
  else if (session && ru) texts.unshift(...upcomingTexts(session.state as unknown as SessionState));
  const items = (await libraryLinks(texts)).map((l) => {
    const role = roles.get(l.text);
    return role ? { ...l, role } : l;
  });
  return { items, lang };
}
