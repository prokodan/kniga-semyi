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

/**
 * Ф2 (#1649): какие языки вопросов семье разрешены флагами рассказа — одно правило для интервью (lib/interview/index.ts) и для
 * экранов, которые показывают вопросы банка (петля записи, «Ответить на пропущенное»): экран не должен говорить на языке,
 * на котором интервью уже не звучит. `flagOn` — включён ли флаг у семьи; `koryo` — рассказ целиком на корё мар (ko — без флага).
 */
export function allowedQuestionLangs(flagOn: (flag: "spoken_kk" | "spoken_en" | "spoken_uk" | "spoken_ko" | "spoken_tr") => boolean, koryo = false): (lang: PhraseLang) => boolean {
  return (lang) =>
    lang === "kk"
      ? flagOn("spoken_kk")
      : lang === "en"
        ? flagOn("spoken_en")
        : lang === "uk"
          ? flagOn("spoken_uk")
          : lang === "ko"
            ? koryo || flagOn("spoken_ko") // Л9b (#1423): «По-корейски» — только с флагом spoken_ko; корё мар целиком → ko, как раньше
            : lang === "tr"
              ? flagOn("spoken_tr") // ТР2 (#1540)
              : true;
}
