// Л1d (флаг lang_live): язык вопросов на экране записи — чистые функции без сервера (проверяются тестом).
// «Язык вопросов» = язык рассказа семьи (storytellers.spoken_langs): от него зависят язык вопроса, клипы голоса и подсказка
// языка для распознавания. Варианты — те же, что в листе «На каком языке рассказывает?» на /start (реестр языков + spoken_kk).
import { questionVoiceLang, SPOKEN_CHOICES, spokenChoicesV3, type SpokenOn } from "@/lib/interview/start-choices";
import type { SpokenLang } from "@/lib/types";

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
