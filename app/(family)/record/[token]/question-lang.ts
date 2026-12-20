// Л1d (флаг lang_live): язык вопросов на экране записи — чистые функции без сервера (проверяются тестом).
// «Язык вопросов» = язык рассказа семьи (storytellers.spoken_langs): от него зависят язык вопроса, клипы голоса и подсказка
// языка для распознавания. Варианты — те же, что в листе «На каком языке рассказывает?» на /start (реестр языков + spoken_kk).
import { questionVoiceLang, SPOKEN_CHOICES, spokenChoicesV3, type SpokenOn } from "@/lib/interview/start-choices";
import type { SpokenLang } from "@/lib/types";
import type { FlagName } from "@/lib/flags/registry";
import { voicedSpokenLangs } from "@/lib/i18n/languages";
import { isPhraseLang, type PhraseLang } from "@/lib/interview/phrases/types";

/** Язык вопросов с клипами библиотеки (как LibraryLang в lib/voice/library-texts.ts, без server-only). */
export type LibraryVoiceLang = Exclude<PhraseLang, "ru" | "kk">;

/** Вариант списка, которому соответствует рассказ семьи сейчас; чего нет в списке — ближайший по смыслу, иначе «По-русски». */
export function spokenIdOf(langs: readonly string[] | null | undefined): string {
  const set = new Set(langs ?? []);
  const exact = SPOKEN_CHOICES.find((c) => c.langs.length === set.size && c.langs.every((l) => set.has(l)));
  if (exact) return exact.id;
  if (set.has("kk") && set.size === 1) return "kk";
  // Л2d: рассказ по-английски / по-украински
  if (set.has("en") && set.size === 1) return "en";
  if (set.has("uk") && set.size === 1) return "uk";
  // Л8d (spoken_ko): рассказ по-корейски
  if (set.has("ko") && set.size === 1) return "ko";
  // ТР2 (spoken_tr): рассказ по-турецки
  if (set.has("tr") && set.size === 1) return "tr";
  if (set.has("kk")) return "ru,kk";
  if (set.has("koryo")) return "ru,koryo";
  return "ru";
}

/** Языки рассказа по id варианта; нет такого варианта или он закрыт реестром / флагом spoken_kk — null. */
export function spokenLangsOf(id: string, spokenKkOn: SpokenOn): SpokenLang[] | null {
  if (!spokenChoicesV3(spokenKkOn).some((c) => c.id === id)) return null;
  const c = SPOKEN_CHOICES.find((x) => x.id === id);
  return c ? [...c.langs] : null;
}

/** Язык вопросов: ru | kk; Л2d — en | uk (только текстом, без голоса); Л8d — ko (spoken_ko); ТР2 — tr (spoken_tr; ТР4 — голосом, как en / uk). */
export const askLangOf = (spokenId: string): "ru" | "kk" | "en" | "uk" | "ko" | "tr" => questionVoiceLang(spokenId);

/**
 * З1 (#5): языки листа «Вопросы» с голосом — из реестра (voicedSpokenLangs: голос вопросов есть, флаг spoken_<язык> включён),
 * только те, что есть среди вариантов листа. ru и kk — свои образцы (startVoiceSamples) и прежнее правило пометки, здесь их нет.
 * Раньше — жёсткий ["en", "uk", "tr"]: у ko не было ▶ и стояла пометка «вопросы будут текстом», хотя клипы ko готовы.
 */
export function chipVoicedLangs(on: (flag: FlagName) => boolean, choices: readonly { id: string }[] | null): LibraryVoiceLang[] {
  if (!choices) return [];
  return voicedSpokenLangs(on).filter(
    (l): l is LibraryVoiceLang => l !== "kk" && isPhraseLang(l) && choices.some((c) => askLangOf(c.id) === l),
  );
}

/** Языки с голосом и без ▶ образца — языки рассказа с голосом, которые /start вправе предложить (кроме ru / kk). */
export const startVoicedLangs = (on: (flag: FlagName) => boolean): LibraryVoiceLang[] =>
  voicedSpokenLangs(on).filter((l): l is LibraryVoiceLang => l !== "kk" && isPhraseLang(l));

/**
 * З1 (#5): что стоит у варианта листа справа — ▶ образец (готовый клип библиотеки) или пометка «вопросы будут текстом».
 * Язык с голосом (`voiced`) без готового образца — без пометки: голос звучит на экране записи (клипы и живой синтез).
 */
export function chipNote(lang: string, voice: Partial<Record<string, string>>, voiced: readonly string[]): { sample?: string; textOnly: boolean } {
  const sample = voice[lang];
  if (sample) return { sample, textOnly: false };
  return { textOnly: !voiced.includes(lang) };
}
