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

/** Языки голоса, кроме русского, — у каждого свой стиль на своём языке (Г1). */
export type StyleLang = "kk" | "ko" | "en" | "uk" | "tr";

/**
 * Г1 (баг 19.12): стиль — на языке фразы. Раньше русский DEFAULT_STYLE уходил в speech_metadata.style для ВСЕХ языков, а языка
 * фразы модель не получала: en / uk / ko звучали с сильным русским акцентом и местами переходили на русский. Здесь — тот же
 * смысл, что у DEFAULT_STYLE, написанный на самом языке, и первой фразой — на каком языке и с каким произношением говорить.
 * Русский путь не меняется: у ru — стиль выбора Данила (voice_settings), как раньше, и прежние хэши клипов.
 * Тексты — на утверждение Данилу (PR Г1); сторож — lib/voice/lang-style.test.ts (у каждого языка с голосом есть стиль, и он
 * на своём языке).
 */
export const LANG_STYLES: Readonly<Record<StyleLang, string>> = {
  kk:
    "Қазақ әдеби тілінде, қазақ тілі ана тілі болып табылатын адамның табиғи айтылымымен сөйлеңіз, орыс екпінінсіз. " +
    "Жылы әрі асықпай, 70–90 жастағы адаммен әңгімелесіп отырған мейірімді сұхбаттасыңыз сияқты: байсалды, анық, сөйлемдер арасында үзіліс жасап, әртістіксіз.",
  ko:
    "자연스러운 표준 한국어로, 한국어 원어민의 발음으로 말해 주세요. 러시아어 억양 없이. " +
    "70~90세 어르신과 이야기하는 다정한 대화 상대처럼 따뜻하고 천천히: 차분하고 또렷하게, 문장 사이에 쉼을 두고, 과장된 연기 없이 말해 주세요.",
  en:
    "Speak natural American English with native pronunciation and no foreign accent. " +
    "Warm and unhurried, like a kind companion talking with a person aged 70 to 90: calm, clear, with pauses between phrases, never theatrical.",
  uk:
    "Говоріть природною літературною українською мовою з рідною вимовою, без російського акценту. " +
    "Тепло й неквапливо, як добра співрозмовниця, що говорить з людиною 70–90 років: спокійно, чітко, з паузами між фразами, без театральності.",
  tr:
    "Doğal, standart Türkçeyle, anadili Türkçe olan birinin telaffuzuyla konuşun; yabancı aksan olmadan. " +
    "70-90 yaşındaki biriyle konuşan sevecen bir sohbet arkadaşı gibi sıcak ve acele etmeden: sakin, net, cümleler arasında duraklamalarla, abartılı oyunculuk olmadan.",
};

/** BCP-47 код языка фразы — для speechConfig.languageCode (Vertex), если модель его принимает (проба Г1). ru — не передаём. */
export const LANG_CODES: Readonly<Record<StyleLang, string>> = { kk: "kk-KZ", ko: "ko-KR", en: "en-US", uk: "uk-UA", tr: "tr-TR" };

export const isStyleLang = (l: string | null | undefined): l is StyleLang => Boolean(l) && Object.hasOwn(LANG_STYLES, l!);

/** Стиль фразы на языке lang: ru / без языка — стиль выбора (ruStyle) как есть; язык с голосом — свой стиль. */
export function styleFor(lang: string | null | undefined, ruStyle: string): string {
  return isStyleLang(lang) ? LANG_STYLES[lang] : ruStyle;
}

/** Спецификация голоса для фразы на языке lang: тот же голос и модель, стиль — на языке фразы (ru — тот же объект). */
export function specForLang<T extends VoiceSpec>(spec: T, lang: string | null | undefined): T {
  return isStyleLang(lang) ? { ...spec, style: LANG_STYLES[lang] } : spec;
}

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

/**
 * Хэш фразы: «текст (для синтеза) + голос + стиль + модель + дубль». Повтор — тот же файл, без денег.
 * Г3 (#1631, осознанно): у фразы не по-русски синтез идёт с speechConfig.languageCode — код языка входит в хэш (это другой
 * файл, чем дубль без кода). Без кода (ru и всё прежнее) — строка хэша байт в байт прежняя.
 */
export function clipHash(synthText: string, spec: VoiceSpec, take = 0, languageCode?: string): string {
  return sha(`tts|v1|${synthText}|${spec.voice}|${spec.style}|${spec.model}|${take}${languageCode ? `|lc:${languageCode}` : ""}`);
}

/** Г3 (#1631): код языка фразы для синтеза и хэша; ru / без языка — undefined (русский путь не меняется). */
export function langCodeOf(lang: string | null | undefined): string | undefined {
  return isStyleLang(lang) ? LANG_CODES[lang] : undefined;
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
