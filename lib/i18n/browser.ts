// Л9c (#1177): язык интерфейса для обычных (не React) модулей в браузере — из <html lang> (корневой layout ставит туда язык
// интерфейса). Без документа (тесты, сервер) и при неизвестном языке — ru, как было.
import { isLocale } from "./locales";
import { makeT, type T } from "./translate";

export function browserT(): T {
  const lang = typeof document === "undefined" ? "ru" : document.documentElement.lang;
  return makeT(isLocale(lang) ? lang : "ru");
}
