// Л1d (флаг lang_live): язык вопросов на экране записи — чистые функции без сервера (проверяются тестом).
// «Язык вопросов» = язык рассказа семьи (storytellers.spoken_langs): от него зависят язык вопроса, клипы голоса и подсказка
// языка для распознавания. Варианты — те же, что в листе «На каком языке рассказывает?» на /start (реестр языков + spoken_kk).
import { questionVoiceLang, SPOKEN_CHOICES, spokenChoicesV3 } from "@/lib/interview/start-choices";
import type { SpokenLang } from "@/lib/types";

/** Вариант списка, которому соответствует рассказ семьи сейчас; чего нет в списке — ближайший по смыслу, иначе «По-русски». */
export function spokenIdOf(langs: readonly string[] | null | undefined): string {
  const set = new Set(langs ?? []);
  const exact = SPOKEN_CHOICES.find((c) => c.langs.length === set.size && c.langs.every((l) => set.has(l)));
  if (exact) return exact.id;
  if (set.has("kk") && set.size === 1) return "kk";
  if (set.has("kk")) return "ru,kk";
  if (set.has("koryo")) return "ru,koryo";
  return "ru";
}

/** Языки рассказа по id варианта; нет такого варианта или он закрыт реестром / флагом spoken_kk — null. */
export function spokenLangsOf(id: string, spokenKkOn: boolean): SpokenLang[] | null {
  if (!spokenChoicesV3(spokenKkOn).some((c) => c.id === id)) return null;
  const c = SPOKEN_CHOICES.find((x) => x.id === id);
  return c ? [...c.langs] : null;
}

/** Язык, на котором звучат вопросы: ru | kk. */
export const askLangOf = (spokenId: string): "ru" | "kk" => questionVoiceLang(spokenId);
