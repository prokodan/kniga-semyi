import "server-only";
// Л1c (флаг start_v3): ▶ образец голоса в карточке /start — готовый клип студийной библиотеки (lib/voice, #572), первым
// вопросом банка. Только то, что уже есть: живого синтеза ради образца нет. Нет клипа на языке (или нет базы / голоса,
// ошибка хранилища) — образца нет, экран пишет «голос скоро». Ссылки — постоянные ссылки библиотеки (публичный бакет),
// без текстов семьи и без токенов.
import { libraryLinks } from "@/lib/voice/synth";
import { kkBankQuestions, kkSpeech, libraryTexts } from "@/lib/voice/library-texts";

export interface VoiceSamples {
  ru?: string;
  kk?: string;
  /** З1 (#5): и языки рассказа с голосом из реестра (ko, en, uk, tr…) — lib/voice/lang-voice.ts → langVoiceSamples */
  [lang: string]: string | undefined;
}

/** Сколько первых вопросов пробуем: первый с готовым клипом и станет образцом. */
const TRY = 5;
/** Сколько ждём хранилище голоса, мс. */
const WAIT_MS = 1_200;

export async function startVoiceSamples(): Promise<VoiceSamples> {
  try {
    const ru = libraryTexts()
      .filter((t) => t.kind === "question" && !t.lang)
      .slice(0, TRY)
      .map((t) => t.text);
    const kk = kkBankQuestions()
      .slice(0, TRY)
      .map((q) => kkSpeech(q.id, q.kk));
    // образец не должен задерживать форму: не успели за WAIT_MS — без образца
    const links = await Promise.race([libraryLinks([...ru, ...kk]), new Promise<never[]>((r) => setTimeout(() => r([]), WAIT_MS))]);
    const pick = (texts: string[]) => texts.map((t) => links.find((l) => l.text === t || t.startsWith(l.text))?.url).find(Boolean);
    return { ru: pick(ru), kk: pick(kk) };
  } catch {
    return {}; // образец — не повод ронять /start
  }
}
