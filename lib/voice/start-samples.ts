// Л1c / А2-доп (флаг start_v3): какие тексты пробуем образцом ▶ на /start — первым вопросом банка на каждом языке со слоем голоса
// (реестр lib/i18n/languages.ts: hasVoice → voicedLangs) и по-русски. Чистые функции без базы и server-only: ссылки на клипы
// приходят снаружи (libraryLinks в app/(family)/start/voice-samples.ts). Живого синтеза ради образца нет.
import { bankQuestionsIn, kkBankQuestions, kkSpeech, libraryTexts, voicedLangs, type LibraryLang } from "./library-texts";

/** Язык образца: ru и языки с голосом вопросов. */
export type SampleLang = "ru" | LibraryLang;
export type VoiceSamples = Partial<Record<SampleLang, string>>;

/** Сколько первых вопросов пробуем: первый с готовым клипом и станет образцом. */
export const SAMPLE_TRY = 5;

/** Тексты-кандидаты по языкам: ru — вопросы библиотеки без языка, kk — как звучат по-казахски, остальные — банк на своём языке. */
export function sampleCandidates(): Record<SampleLang, string[]> {
  const out = {
    ru: libraryTexts()
      .filter((t) => t.kind === "question" && !t.lang)
      .slice(0, SAMPLE_TRY)
      .map((t) => t.text),
  } as Record<SampleLang, string[]>;
  for (const lang of voicedLangs()) {
    out[lang] =
      lang === "kk"
        ? kkBankQuestions()
            .slice(0, SAMPLE_TRY)
            .map((q) => kkSpeech(q.id, q.kk))
        : bankQuestionsIn(lang)
            .slice(0, SAMPLE_TRY)
            .map((q) => q.text);
  }
  return out;
}

/** Первый кандидат с готовым клипом на каждом языке; нет клипа — языка в ответе нет (экран покажет подпись вместо ▶). */
export function pickSamples(cands: Record<SampleLang, string[]>, links: readonly { text: string; url: string }[]): VoiceSamples {
  const pick = (texts: string[]) => texts.map((t) => links.find((l) => l.text === t || t.startsWith(l.text))?.url).find(Boolean);
  const out: VoiceSamples = {};
  for (const [lang, texts] of Object.entries(cands) as [SampleLang, string[]][]) {
    const url = pick(texts);
    if (url) out[lang] = url;
  }
  return out;
}
