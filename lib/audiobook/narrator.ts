// А2 (#1553, флаг audiobook_v1): голос диктора дорожки A «Книга вслух» — чистые функции, без базы и сети.
//
// Решение Данила 18–19.12: голос диктора — по полу рассказчика. Рассказчица — Gacrux (тот же студийный голос, что вопросы
// библиотеки), рассказчик — мужской голос Gemini TTS (выбирает Данил из трёх образцов на staging: MALE_CANDIDATES), пол не
// указан — Gacrux. Голос фиксируется на книгу (audiobooks.voice = «<модель>:<голос>») при первом шаге сборки и посреди книги
// не меняется: ни сменой выбора в настройках, ни отказом провайдера (пауза, а не другой голос).
// Голос рассказчика не синтезируем и не клонируем: диктор — всегда готовый голос провайдера.

/** Модель синтеза аудиокниги по умолчанию (та же, что у голоса интервью; цена — lib/ai/config.ts PRICES). */
export const NARRATOR_MODEL = "gemini-3.8-flash-tts";
export const FEMALE_VOICE = "Gacrux";

/**
 * Три мужских голоса Gemini TTS на выбор Данилу (описания Google): Charon — Informative, Iapetus — Clear,
 * Algieba — Smooth. Спокойные, без «радийной» бодрости — для чтения воспоминаний. Образцы — workflow voice-vertex-probe,
 * mode=sample, narrator=<голос> на staging (заметки PR А2); выбор — настройка voice_settings key «audiobook» `{ "male_voice": "<голос>" }`.
 */
export const MALE_CANDIDATES = ["Charon", "Iapetus", "Algieba"] as const;
export const DEFAULT_MALE_VOICE: (typeof MALE_CANDIDATES)[number] = "Charon";

/** Инструкция стиля диктора (Gemini — speech_metadata.style): ровное чтение книги, без актёрства. */
export const NARRATOR_STYLE =
  "Читайте как диктор аудиокниги воспоминаний: спокойно, тепло и ровно, неспешным темпом, с естественными паузами между " +
  "предложениями, без театральности. Читайте на языке текста.";

export type NarratorGender = "f" | "m" | null | undefined;

export interface AudiobookVoiceSetting {
  /** Мужской голос диктора (из MALE_CANDIDATES) */
  maleVoice: string;
  /** Дневной бюджет синтеза аудиокниг, $ (lib/audiobook/budget.ts) */
  dailyUsd: number;
  /** Сколько вызовов TTS в минуту всего (интервью + аудиокнига) допускаем у провайдера; аудиокнига берёт только остаток сверх резерва */
  perMin: number;
}

/** Бюджет по умолчанию, $ в сутки (UTC): ≈ 10 Стандартных книг по ценам 2026 и ≈ 5 — с 01.01.2027 (верх оценки, живой замер #1557 — docs/v3/AUDIOBOOK.md). */
export const DEFAULT_DAILY_USD = 15;

/** Вызовов TTS в минуту у Vertex по умолчанию (всего; резерв живому интервью — lib/audiobook/budget.ts LIVE_RESERVE_PER_MIN). */
export const DEFAULT_PER_MIN = 30;

/** Настройка voice_settings key «audiobook» → значения (битое / пустое → умолчания). */
export function parseAudiobookSetting(v: unknown): AudiobookVoiceSetting {
  const o = (v && typeof v === "object" ? v : {}) as { male_voice?: unknown; daily_usd?: unknown; per_min?: unknown };
  const male = typeof o.male_voice === "string" && (MALE_CANDIDATES as readonly string[]).includes(o.male_voice) ? o.male_voice : DEFAULT_MALE_VOICE;
  const usd = typeof o.daily_usd === "number" && Number.isFinite(o.daily_usd) && o.daily_usd >= 0 ? o.daily_usd : DEFAULT_DAILY_USD;
  const perMin = typeof o.per_min === "number" && Number.isInteger(o.per_min) && o.per_min >= 1 && o.per_min <= 600 ? o.per_min : DEFAULT_PER_MIN;
  return { maleVoice: male, dailyUsd: usd, perMin };
}

/** Голос диктора по полу рассказчика: f / не указан — Gacrux, m — выбранный мужской. */
export function narratorVoiceFor(gender: NarratorGender, s: Pick<AudiobookVoiceSetting, "maleVoice"> = { maleVoice: DEFAULT_MALE_VOICE }): string {
  return gender === "m" ? s.maleVoice : FEMALE_VOICE;
}

/** Строка audiobooks.voice: «<модель>:<голос>». */
export const voiceString = (model: string, voice: string) => `${model}:${voice}`;

/** Разобрать audiobooks.voice; битое — null (сборка выберет голос и зафиксирует). */
export function parseVoice(v: string | null | undefined): { model: string; voice: string } | null {
  const m = /^([a-z0-9][a-z0-9.\-]{1,60}):([A-Za-z][A-Za-z0-9_-]{1,40})$/.exec(v?.trim() ?? "");
  return m ? { model: m[1]!, voice: m[2]! } : null;
}

/** «Текст читает диктор» на языке дорожки (заставка в начале дорожки A, решение Данила). ТР4 / носители — вычитка. */
const NARRATOR_NOTE: Readonly<Record<string, string>> = {
  ru: "Текст читает диктор.",
  kk: "Мәтінді диктор оқиды.",
  ko: "이 책은 성우가 읽습니다.",
  en: "This text is read by a narrator.",
  uk: "Текст читає диктор.",
  tr: "Metni bir seslendirmen okuyor.",
};

export function narratorNote(lang: string): string {
  return NARRATOR_NOTE[lang] ?? NARRATOR_NOTE.en!;
}

export const NARRATOR_NOTE_LANGS = Object.keys(NARRATOR_NOTE);
