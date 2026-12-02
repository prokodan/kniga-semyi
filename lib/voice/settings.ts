// #572: выбор голоса и стиля. Значения по умолчанию — до того, как Данил выберет голос в /admin/voice; сам выбор хранится в
// таблице voice_settings (key 'voice'), не в коде. Чистые функции: хэши «голос + стиль + модель», ключ спецификации.
import { createHash } from "node:crypto";

export interface VoiceChoice {
  /** Готовый голос Gemini TTS */
  voice: string;
  /** Инструкция стиля (speech_metadata.style у 3.8, фраза перед текстом у 3.1) */
  style: string;
}

/** Голос + стиль + модель, под которую считаем хэш (первая в маршруте tts; в режиме mock — "mock"). */
export interface VoiceSpec extends VoiceChoice {
  model: string;
}

/**
 * Кандидаты для выбора в /admin/voice: женские голоса (интервьюер в банке — «Правильно ли я поняла»), из описаний Google —
 * тёплые и мягкие: Sulafat — Warm, Vindemiatrix — Gentle, Achernar — Soft, Gacrux — Mature.
 */
export const CANDIDATE_VOICES: readonly { voice: string; note: string }[] = [
  { voice: "Sulafat", note: "тёплый" },
  { voice: "Vindemiatrix", note: "мягкий, бережный" },
  { voice: "Achernar", note: "тихий, мягкий" },
  { voice: "Gacrux", note: "зрелый" },
];

/** Три одинаковых вопроса для сравнения голосов: обычный, с именем и местом, бережный. */
export const SAMPLE_QUESTIONS: readonly string[] = [
  "Где вы родились? Где тогда жила ваша семья?",
  "Вы говорили, что выросли в Уштобе́. Расскажите, каким был ваш дом — кто жил с вами рядом?",
  "Спасибо, что поделились этим. Давайте немного передохнём — к этой теме можно вернуться позже, когда захотите.",
];

export const DEFAULT_STYLE =
  "Тепло и неспешно, как добрая собеседница, которая говорит с человеком 70–90 лет: спокойно, чётко, с паузами между фразами, без театральности.";

export const DEFAULT_CHOICE: VoiceChoice = { voice: CANDIDATE_VOICES[0]!.voice, style: DEFAULT_STYLE };

/** Из любого значения настройки — корректный выбор (пустое / битое → умолчание). */
export function parseChoice(v: unknown): VoiceChoice {
  const o = (v && typeof v === "object" ? v : {}) as Partial<VoiceChoice>;
  const voice = typeof o.voice === "string" && /^[A-Za-z][A-Za-z0-9_-]{1,59}$/.test(o.voice.trim()) ? o.voice.trim() : DEFAULT_CHOICE.voice;
  const style = typeof o.style === "string" ? o.style.trim().slice(0, 600) : DEFAULT_CHOICE.style;
  return { voice, style };
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** Ключ спецификации голоса: сменили голос, стиль или модель — своя библиотека. */
export function specKey(spec: VoiceSpec): string {
  return sha(`voice|${spec.voice}|${spec.style}|${spec.model}`).slice(0, 24);
}

/** Хэш фразы: «текст (для синтеза) + голос + стиль + модель + дубль». Повтор — тот же файл, без денег. */
export function clipHash(synthText: string, spec: VoiceSpec, take = 0): string {
  return sha(`tts|v1|${synthText}|${spec.voice}|${spec.style}|${spec.model}|${take}`);
}

/** Дубли библиотеки: раунд r — дубли 3r, 3r+1, 3r+2 («синтезировать заново» — следующий раунд, новые хэши). */
export const TAKES = 3;
export function takeNumbers(round: number): number[] {
  return Array.from({ length: TAKES }, (_, i) => round * TAKES + i);
}
