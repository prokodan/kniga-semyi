// Л1a: на каком языке звучат фразы движка для рассказчика — по языкам его рассказа (storytellers.spoken_langs).
import { isPhraseLang, type PhraseLang } from "./types";

/**
 * Язык вопросов рассказчика. Есть ru среди языков рассказа («по-русски, с казахскими словами», ru + корё мар) — ru, как
 * сейчас (вопросы звучат по-русски). Рассказ целиком на другом языке каталога — он (корё мар → ko). Иначе — ru.
 * `allowed` — языки, которые для семьи включены флагом языка рассказа (kk — spoken_kk); прочие — ru.
 */
export function questionLangOf(spoken: readonly string[] | null | undefined, allowed: (lang: PhraseLang) => boolean = () => true): PhraseLang {
  const s = (spoken ?? []).map((l) => (l === "koryo" ? "ko" : l));
  if (!s.length || s.includes("ru")) return "ru";
  const own = s.find(isPhraseLang);
  return own && own !== "ru" && allowed(own) ? own : "ru";
}
