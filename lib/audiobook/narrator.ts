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

/**
 * Г1 (баг 19.12): стиль диктора — на языке дорожки. Русская инструкция «Читайте на языке текста» для en / uk / ko давала русский
 * акцент; здесь тот же смысл на самом языке и первой фразой — язык и произношение. ru — NARRATOR_STYLE как есть (хэши абзацев
 * ru-дорожек не меняются). Тексты — на утверждение Данилу (PR Г1); сторож — lib/voice/lang-style.test.ts.
 */
export const NARRATOR_STYLES: Readonly<Record<string, string>> = {
  ru: NARRATOR_STYLE,
  kk:
    "Қазақ әдеби тілінде, қазақ тілі ана тілі болып табылатын адамның табиғи айтылымымен оқыңыз, орыс екпінінсіз. " +
    "Естеліктер аудиокітабының дикторы сияқты оқыңыз: байсалды, жылы әрі бірқалыпты, асықпай, сөйлемдер арасында табиғи үзіліс жасап, әртістіксіз.",
  ko:
    "자연스러운 표준 한국어로, 한국어 원어민의 발음으로 읽어 주세요. 러시아어 억양 없이. " +
    "회고록 오디오북 성우처럼 읽어 주세요: 차분하고 따뜻하고 고르게, 서두르지 않는 속도로, 문장 사이에 자연스러운 쉼을 두고, 과장된 연기 없이.",
  en:
    "Read in natural American English with native pronunciation and no foreign accent. " +
    "Read like the narrator of a memoir audiobook: calm, warm and even, at an unhurried pace, with natural pauses between sentences, never theatrical.",
  uk:
    "Читайте природною літературною українською мовою з рідною вимовою, без російського акценту. " +
    "Читайте як диктор аудіокниги спогадів: спокійно, тепло й рівно, неквапливим темпом, з природними паузами між реченнями, без театральності.",
  tr:
    "Doğal, standart Türkçeyle, anadili Türkçe olan birinin telaffuzuyla okuyun; yabancı aksan olmadan. " +
    "Bir anı sesli kitabının anlatıcısı gibi okuyun: sakin, sıcak ve dengeli, acele etmeden, cümleler arasında doğal duraklamalarla, abartılı oyunculuk olmadan.",
};

/** Стиль диктора дорожки на языке lang (язык без своего стиля — прежний NARRATOR_STYLE). */
export function narratorStyle(lang: string | null | undefined): string {
  return NARRATOR_STYLES[lang ?? "ru"] ?? NARRATOR_STYLE;
}

export type NarratorGender = "f" | "m" | null | undefined;

/** [А4] Кто читает аудиокниги: по полу рассказчика (как решено 18.12), всегда женский или всегда мужской голос. */
export const NARRATORS = ["auto", "f", "m"] as const;
export type Narrator = (typeof NARRATORS)[number];

/** Ключ настройки в voice_settings. */
export const AUDIOBOOK_SETTING = "audiobook";

export interface AudiobookVoiceSetting {
  /** [А4] Один диктор на все новые книги; нет — по полу рассказчика */
  narrator?: "f" | "m";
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
  const narrator = (o as { narrator?: unknown }).narrator;
  return { maleVoice: male, dailyUsd: usd, perMin, ...(narrator === "f" || narrator === "m" ? { narrator } : {}) };
}

/** Настройка с новым выбором диктора: мужской голос, бюджет и темп — как лежали в базе. */
export function withNarrator(v: unknown, pick: Narrator): Record<string, unknown> {
  const next: Record<string, unknown> = v && typeof v === "object" && !Array.isArray(v) ? { ...v } : {};
  delete next.narrator;
  return pick === "auto" ? next : { ...next, narrator: pick };
}

/** Голос диктора: выбран один на все книги — он, иначе по полу рассказчика (f / не указан — Gacrux, m — выбранный мужской). */
export function narratorVoiceFor(gender: NarratorGender, s: Pick<AudiobookVoiceSetting, "maleVoice" | "narrator"> = { maleVoice: DEFAULT_MALE_VOICE }): string {
  return (s.narrator ?? gender) === "m" ? s.maleVoice : FEMALE_VOICE;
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
