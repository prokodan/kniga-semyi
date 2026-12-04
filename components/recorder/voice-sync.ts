// U2 (флаг voice_sync): «экран появляется под голос, без наложений». Чистые правила одной очереди звука — без DOM и
// без таймеров: их зовёт плеер (app/(family)/_ui/speak.ts), экраны интервью (RecordFlow, KioskSession) и тесты.
//
// Ход после «Отправить»:
//   отклик («Спасибо.») → [ждём текст и звук мостика] → не больше SYNC_MAX_FILLERS фраз-ожиданий: первая — через
//   SYNC_FIRST_FILLER_MS от нажатия, следующая — через 1,5–2 с тишины после прошлой; после второй — тишина и тихое
//   «Слушаю…». Новая фраза не начинается, если звук мостика уже готов.
//   Звук мостика готов → дождаться конца звучащей фразы → сменить экран → через SYNC_SCREEN_TO_BRIDGE_MS мостик →
//   сразу вопрос (одним MP3, если вопрос готов).
//   Страховка: звук мостика не готов через SYNC_FALLBACK_MS после прихода текста (или синтез упал) → сменить экран без
//   мостика, звучит вопрос (библиотека, если формулировка банка, иначе живой синтез).

/** Первая фраза-ожидание — столько после нажатия «Отправить», если звука мостика ещё нет (как PRE_TEXT_FILLER_MS) */
export const SYNC_FIRST_FILLER_MS = 3000;
/** Пауза между фразами-ожиданиями — 1,5–2 с (случайно: живее, чем ровный метроном) */
export const SYNC_FILLER_GAP_MIN_MS = 1500;
export const SYNC_FILLER_GAP_MAX_MS = 2000;
/** Фраз-ожиданий за одно ожидание — не больше */
export const SYNC_MAX_FILLERS = 2;
/** Страховка: звук мостика не готов через столько после прихода текста — экран меняется без мостика */
export const SYNC_FALLBACK_MS = 3000;
/** Экран сменился — столько тишины до мостика (глаз успевает увидеть новый вопрос) */
export const SYNC_SCREEN_TO_BRIDGE_MS = 400;

/** Пауза перед следующей фразой-ожиданием: 1,5–2 с. `rand` — для тестов. */
export function fillerGap(rand: () => number = Math.random): number {
  const r = Math.min(1, Math.max(0, rand()));
  return Math.round(SYNC_FILLER_GAP_MIN_MS + r * (SYNC_FILLER_GAP_MAX_MS - SYNC_FILLER_GAP_MIN_MS));
}

/**
 * Фраза-ожидание из пула: не звучавшая в этом ожидании (две одинаковые подряд — нельзя) и не звучавшая в прошлом
 * (одна и та же в соседних ожиданиях — нельзя). Всё занято (пул меньше четырёх фраз) — любая, кроме прозвучавшей в
 * этом ожидании; совсем нечего — null.
 */
export function pickFiller<T>(pool: readonly T[], thisWait: ReadonlySet<T>, prevWait: ReadonlySet<T>, rand: () => number = Math.random): T | null {
  const fresh = pool.filter((x) => !thisWait.has(x) && !prevWait.has(x));
  const rest = fresh.length ? fresh : pool.filter((x) => !thisWait.has(x));
  if (!rest.length) return null;
  return rest[Math.min(rest.length - 1, Math.floor(Math.min(0.999999, Math.max(0, rand())) * rest.length))]!;
}

/** Можно ли начать фразу-ожидание прямо сейчас. */
export function canStartFiller(s: { fillers: number; headReady: boolean; shown: boolean; playing: boolean }): boolean {
  return !s.shown && !s.playing && !s.headReady && s.fillers < SYNC_MAX_FILLERS;
}

/** Как сменился экран: ready — звук мостика (или вопроса без мостика) готов; fallback — не успел за 3 с; failed — синтез упал. */
export type GateOutcome = "ready" | "fallback" | "failed";

/**
 * Когда менять экран. `headReady` — звук того, что прозвучит первым (мостик; без мостика — вопрос), готов; `headFailed`
 * — его синтез упал / сеть; `sinceText` — мс с прихода текста; `playing` — звучит отклик или фраза-ожидание.
 * null — ещё ждать. Звучащую фразу всегда дослушиваем: наложений нет.
 */
export function gateDecision(s: { headReady: boolean; headFailed: boolean; sinceText: number; playing: boolean }): GateOutcome | null {
  const outcome: GateOutcome | null = s.headReady ? "ready" : s.headFailed ? "failed" : s.sinceText >= SYNC_FALLBACK_MS ? "fallback" : null;
  if (!outcome || s.playing) return null;
  return outcome;
}

/** Что прозвучит после ответа интервью: текст целиком (мостик + вопрос / уточнение) и мостик отдельно. null — вопроса нет. */
export interface Spoken {
  text: string;
  bridge: string | null;
}

type Q = { ru?: string } | null | undefined;
/** Ответ ручек интервью (answer / skip) — как AnswerResult экранов, только нужные поля. */
export type AnswerLike =
  | { type: "followup"; text: string }
  | { type: "nextQuestion"; question: Q; bridge?: string | null }
  | { type: "blockDone"; nextQuestion: Q; bridge?: string | null; paywall?: unknown }
  | { type: "finished" }
  | { type: string };

/** Тот же текст, что экран озвучит: `[bridge, prompt].filter(Boolean).join(" ")` (RecordFlow / KioskSession → questionText). */
export function spokenOfAnswer(r: AnswerLike): Spoken | null {
  const of = (bridge: string | null | undefined, prompt: string | null | undefined): Spoken | null => {
    if (!prompt) return null;
    const b = bridge || null;
    return { text: [b, prompt].filter(Boolean).join(" "), bridge: b };
  };
  switch (r.type) {
    case "followup":
      return of(null, (r as { text: string }).text);
    case "nextQuestion": {
      const x = r as { question: Q; bridge?: string | null };
      return of(x.bridge, x.question?.ru);
    }
    case "blockDone": {
      const x = r as { nextQuestion: Q; bridge?: string | null; paywall?: unknown };
      return x.paywall ? null : of(x.bridge, x.nextQuestion?.ru);
    }
    default:
      return null;
  }
}

/** Журнал хода (U2) — уходит в /api/voice/metric в составе этапов, мс / счётчики. */
export interface SyncLog {
  /** «Отправить» → первый звук следующего вопроса (мостик или сам вопрос) */
  voice?: number;
  /** текст пришёл → звук мостика готов (нет мостика — звук вопроса) */
  textBridge?: number;
  /** 1 — сработала страховка (мостик пропущен: не успел за 3 с или синтез упал), 0 — нет */
  fallback?: number;
  /** сколько фраз-ожиданий прозвучало за ход */
  fillers?: number;
}
