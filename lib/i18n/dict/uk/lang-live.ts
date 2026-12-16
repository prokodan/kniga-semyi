// Л2f (#1298): смена языка на лету (Л1d) — перевод украинский, на «ви». Полный словарь по ключам ru.
// Перевод не вычитан носителем — слой ui в реестре beta; вычитка вместе с #1176.
import type { langLive as RU } from "../ru/lang-live";

export const langLive: Record<keyof typeof RU, string> = {
  "lang.live.chip": "Питання: {lang}",
  "lang.live.chipAria": "Змінити мову питань. Зараз: {lang}",
  "lang.live.name.ru": "російська",
  "lang.live.name.kk": "казахська",
  "lang.live.name.en": "англійська",
  "lang.live.name.uk": "українська",
  "lang.live.sheet.title": "Якою мовою питати?",
  "lang.live.sheet.lead": "Зміниться з наступного питання. Записане залишиться як є.",
  "lang.live.textOnly": "питання будуть текстом",
  "lang.live.saving": "Зберігаємо…",
  "lang.live.saved": "Готово: з наступного питання — {lang}.",
  "lang.live.error": "Не вдалося змінити мову. Спробуйте ще раз.",
  "lang.site.button": "Мова сайту: {lang}",
  "lang.site.sheet.title": "Мова сайту",
  "lang.site.sheet.lead": "Змінюється одразу на цьому пристрої. Не впливає на книгу та голос питань.",
  "lang.site.error": "Не вдалося змінити мову. Спробуйте ще раз.",
  // Л2d (флаг lang_add_sheet): «Добавить язык» на странице семьи — чипы и лист с поиском (макет LangAdd)
  "lang.add.title": "Мови книжки",
  "lang.add.lead": "Додана мова — ще одна версія всієї книжки: на екрані, у PDF і в друку.",
  "lang.add.open": "+ Додати мову",
  "lang.add.spokenMark": "розповідь",
  "lang.add.sheet": "Додати мову книжки",
  "lang.add.search": "Знайти мову",
  "lang.add.recommended": "Радимо вашій родині",
  "lang.add.all": "Усі мови",
  "lang.add.can": "можна додати",
  "lang.add.soon": "незабаром",
  "lang.add.why.spoken": "мова розповіді",
  "lang.add.why.culture": "традиції родини",
  "lang.add.none": "Такої мови поки немає",
  "lang.add.done": "Готово",
  "lang.add.close": "Закрити",
  "lang.add.add": "Додати {lang} за {price}",
};
