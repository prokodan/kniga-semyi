// #572: выбор голоса и стиля. Значения по умолчанию — до того, как Данил выберет голос в /admin/voice; сам выбор хранится в
// таблице voice_settings (key 'voice'), не в коде. Чистые функции: хэши «голос + стиль + модель», ключ спецификации.
import { createHash } from "node:crypto";

export type TtsProvider = "gemini" | "openai";

export interface VoiceChoice {
  /** Модель синтеза: голос библиотеки и живого синтеза — один, провайдеров не смешиваем (#593) */
  model: string;
  /** Готовый голос провайдера (Gemini: Sulafat…; OpenAI: marin…) */
  voice: string;
  /** Инструкция стиля (Gemini 3.8 — speech_metadata.style, 3.1 — фраза перед текстом, OpenAI — instructions) */
  style: string;
}

/** Выбор + модель, под которую считаем хэш (в режиме mock — «mock:<модель>»: у кандидатов разные хэши и без ключей). */
export type VoiceSpec = VoiceChoice;

export interface Candidate {
  /** Ключ кандидата в админке и в замерах: «модель/голос» */
  key: string;
  provider: TtsProvider;
  model: string;
  voice: string;
  note: string;
  /** Модель снимается провайдером — дата (выбирать такой голос — переезд через месяц) */
  shutdown?: string;
}

const cand = (provider: TtsProvider, model: string, voice: string, note: string, shutdown?: string): Candidate => ({
  key: `${model}/${voice}`,
  provider,
  model,
  voice,
  note,
  ...(shutdown ? { shutdown } : {}),
});

/**
 * Кандидаты для выбора в /admin/voice (#593: скорость — критерий выбора). Женские голоса (интервьюер в банке —
 * «Правильно ли я поняла»). Gemini — описания Google: Sulafat — Warm, Vindemiatrix — Gentle, Achernar — Soft, Gacrux —
 * Mature. Flash-Lite TTS — те же голоса, дешевле и, вероятно, быстрее.
 * Голоса OpenAI (gpt-4o-mini-tts: marin, coral, sage) убраны из выбора 03.12 по просьбе Данила: OpenAI снимает модель
 * 06.01.2027. Их пробы в базе остались, запись маршрута tts — тоже (lib/voice зовёт только модель выбранного голоса).
 */
export const CANDIDATES: readonly Candidate[] = [
  cand("gemini", "gemini-3.8-flash-tts", "Sulafat", "тёплый"),
  cand("gemini", "gemini-3.8-flash-tts", "Vindemiatrix", "мягкий, бережный"),
  cand("gemini", "gemini-3.8-flash-tts", "Achernar", "тихий, мягкий"),
  cand("gemini", "gemini-3.8-flash-tts", "Gacrux", "зрелый"),
  cand("gemini", "gemini-3.8-flash-lite-tts", "Sulafat", "тёплый · Flash-Lite"),
  cand("gemini", "gemini-3.8-flash-lite-tts", "Vindemiatrix", "мягкий · Flash-Lite"),
  cand("gemini", "gemini-3.8-flash-lite-tts", "Gacrux", "зрелый · Flash-Lite"),
];

/** Прежнее имя (до #593 — только голоса Gemini Flash) */
export const CANDIDATE_VOICES = CANDIDATES;

export const candidateOf = (model: string, voice: string) => CANDIDATES.find((c) => c.model === model && c.voice === voice) ?? null;
export const providerOf = (model: string): TtsProvider => (model.startsWith("gpt-") ? "openai" : "gemini");

/**
 * Пять фраз разной длины — их слушают и по ним замеряют скорость (медиана): короткая, вопрос из двух фраз, с местом,
 * бережная длинная, мостик. Первые три — те же, что в пробах до #593 (их файлы не синтезируются заново).
 */
export const SAMPLE_QUESTIONS: readonly string[] = [
  "Где вы родились? Где тогда жила ваша семья?",
  "Вы говорили, что выросли в Уштобе́. Расскажите, каким был ваш дом — кто жил с вами рядом?",
  "Спасибо, что поделились этим. Давайте немного передохнём — к этой теме можно вернуться позже, когда захотите.",
  "Как интересно.",
  "А кто в семье первым научил вас готовить — мама, бабушка или кто-то из соседей? Что вы готовили вместе чаще всего?",
];

export const DEFAULT_STYLE =
  "Тепло и неспешно, как добрая собеседница, которая говорит с человеком 70–90 лет: спокойно, чётко, с паузами между фразами, без театральности.";

export const DEFAULT_CHOICE: VoiceChoice = { model: CANDIDATES[0]!.model, voice: CANDIDATES[0]!.voice, style: DEFAULT_STYLE };

/** Из любого значения настройки — корректный выбор (пустое / битое / неизвестный кандидат → умолчание). */
export function parseChoice(v: unknown): VoiceChoice {
  const o = (v && typeof v === "object" ? v : {}) as Partial<VoiceChoice>;
  const style = typeof o.style === "string" ? o.style.trim().slice(0, 600) : DEFAULT_CHOICE.style;
  // до #593 в настройке не было модели — это голос Gemini Flash
  const model = typeof o.model === "string" && o.model.trim() ? o.model.trim() : DEFAULT_CHOICE.model;
  const voice = typeof o.voice === "string" ? o.voice.trim() : "";
  const c = candidateOf(model, voice);
  return c ? { model: c.model, voice: c.voice, style } : { ...DEFAULT_CHOICE, style };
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

/**
 * А4-2 (#1021, решение Данила): клип с голосом или текстом семьи — свой у каждой семьи (не делится между семьями: ключ одной
 * семьи сделал бы его нечитаемым для других после её удаления). Хэш = хэш фразы + семья.
 */
export function familyClipHash(baseHash: string, familyId: string): string {
  return sha(`tts-family|v1|${familyId.toLowerCase()}|${baseHash}`);
}

/** Дубли библиотеки: раунд r — дубли 3r, 3r+1, 3r+2 («синтезировать заново» — следующий раунд, новые хэши). */
export const TAKES = 3;
export function takeNumbers(round: number): number[] {
  return Array.from({ length: TAKES }, (_, i) => round * TAKES + i);
}
