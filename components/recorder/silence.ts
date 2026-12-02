"use client";
// Озвучка вопроса (speechSynthesis или, с флагом question_voice, аудио хорошим голосом — #572) не должна попадать в
// запись (#100). Любой старт записи: сначала глушим озвучку и ждём её фактической остановки, потом включаем микрофон.
// На iOS speechSynthesis.cancel() срабатывает с задержкой — поэтому проверяем speaking / pending и добавляем страховку
// 300 мс (у аудио — тоже: iOS доигрывает буфер). Пока идёт запись, озвучка заблокирована (speak() молчит).

let blocked = false;
const listeners = new Set<(blocked: boolean) => void>();

const synth = (): SpeechSynthesis | null =>
  typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;

/** #572: элемент, которым звучит вопрос хорошим голосом (один на страницу, его создаёт speak.ts). */
let voiceAudio: HTMLAudioElement | null = null;

export function setVoiceAudio(el: HTMLAudioElement | null): void {
  voiceAudio = el;
}

function audioPlaying(): boolean {
  return Boolean(voiceAudio && !voiceAudio.paused && !voiceAudio.ended);
}

function stopAudio(): void {
  try {
    voiceAudio?.pause();
  } catch {
    // элемент уже снят — нечего глушить
  }
}

/** Запись идёт (или включается) — озвучка запрещена. */
export function isSpeechBlocked(): boolean {
  return blocked;
}

export function setSpeechBlocked(value: boolean): void {
  if (blocked === value) return;
  blocked = value;
  if (value) {
    synth()?.cancel();
    stopAudio();
  }
  for (const l of listeners) l(value);
}

/** Подписка для кнопки «Прослушать вопрос»: во время записи она недоступна. */
export function onSpeechBlocked(listener: (blocked: boolean) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Страховка после остановки озвучки: iOS ещё доигрывает буфер. */
export const SPEECH_SAFETY_MS = 300;
/** Дольше не ждём: запись важнее, чем идеальная тишина. */
export const SPEECH_MAX_WAIT_MS = 1500;

/**
 * Остановить озвучку и дождаться, когда она действительно замолчит.
 * Если ничего не звучало — сразу (без задержки старта записи).
 */
export async function silenceSpeech(opts: { safetyMs?: number; maxWaitMs?: number } = {}): Promise<void> {
  const s = synth();
  const safety = opts.safetyMs ?? SPEECH_SAFETY_MS;
  const maxWait = opts.maxWaitMs ?? SPEECH_MAX_WAIT_MS;
  const wasAudio = audioPlaying();
  const wasSpeaking = Boolean(s && (s.speaking || s.pending));
  s?.cancel();
  stopAudio();
  if (!wasSpeaking && !wasAudio) return;
  const t0 = Date.now();
  while (s && (s.speaking || s.pending) && Date.now() - t0 < maxWait) {
    await sleep(50);
    s.cancel(); // iOS иногда «проглатывает» первый cancel
  }
  await sleep(safety);
}
