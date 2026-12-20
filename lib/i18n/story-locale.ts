// З1 (решение Данила 20.12, флаг interview_lang_full): экраны РАССКАЗЧИКА — приветствие, запись, «Ответить на пропущенное» —
// на языке рассказа (язык, на котором движок задаёт вопросы); остальные экраны семьи — на языке интерфейса (cookie ui_locale).
// Чистая функция без server-only: её зовут страница записи, приветствие (lib/welcome/server.ts) и тесты.
//
// Язык рассказа → язык экранов: «По-русски», «ru,kk», «ru,koryo» — ru, как сейчас; kk / ko / en / uk / tr — словарь этого языка
// (lib/i18n/dict/<язык>); корё мар целиком — ko (так же спрашивает движок). Флаг выключен — null: язык интерфейса, как раньше.
import { isLocale, type Locale } from "./locales";

/** Язык экранов рассказчика по языку вопросов (`recordAskLang`); null — флаг выключен или словаря языка нет. */
export function storyLocale(askLang: string, fullOn: boolean): Locale | null {
  if (!fullOn) return null;
  return isLocale(askLang) ? askLang : "ru";
}
