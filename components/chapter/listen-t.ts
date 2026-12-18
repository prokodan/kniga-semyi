// Л9c (#1177): подписи плеера на языке книги для клиентских компонентов /listen. Серверная страница передаёт язык (строку),
// а не функцию `t` — функцию в клиентский компонент передать нельзя.
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT, type T } from "@/lib/i18n/translate";

export function listenTFor(lang: string | null | undefined): T {
  return makeT((LOCALES as readonly string[]).includes(lang ?? "") ? (lang as Locale) : "ru");
}
