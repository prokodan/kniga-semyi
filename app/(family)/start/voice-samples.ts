import "server-only";
// Л1c (флаг start_v3): ▶ образец голоса в карточке /start — готовый клип студийной библиотеки (lib/voice, #572), первым
// вопросом банка. А2-доп (решение Данила 20.12): на каждом языке со слоем голоса (реестр lib/i18n/languages.ts), а не только
// ru / kk — тексты-кандидаты и выбор — lib/voice/start-samples.ts. Только то, что уже есть: живого синтеза ради образца нет.
// Нет клипа на языке (или нет базы / голоса, ошибка хранилища) — образца нет, экран пишет подпись. Ссылки — постоянные ссылки
// библиотеки (публичный бакет), без текстов семьи и без токенов.
import { libraryLinks } from "@/lib/voice/synth";
import { pickSamples, sampleCandidates, type VoiceSamples } from "@/lib/voice/start-samples";

export type { VoiceSamples };

/** Сколько ждём хранилище голоса, мс. */
const WAIT_MS = 1_200;

export async function startVoiceSamples(): Promise<VoiceSamples> {
  try {
    const cands = sampleCandidates();
    // образец не должен задерживать форму: не успели за WAIT_MS — без образца
    const links = await Promise.race([libraryLinks(Object.values(cands).flat()), new Promise<never[]>((r) => setTimeout(() => r([]), WAIT_MS))]);
    return pickSamples(cands, links);
  } catch {
    return {}; // образец — не повод ронять /start
  }
}
