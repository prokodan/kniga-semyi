// Л1d (флаг lang_live): смена языка на лету — чип «Вопросы» на экране записи и лист «Язык сайта». Источник ключей; переводы — en · kk · ko · uk (Л2f, #1298).
export const langLive = {
  "lang.live.chip": "Вопросы: {lang}",
  "lang.live.chipAria": "Изменить язык вопросов. Сейчас: {lang}",
  "lang.live.name.ru": "русский",
  "lang.live.name.kk": "казахский",
  "lang.live.name.en": "английский",
  "lang.live.name.uk": "украинский",
  "lang.live.sheet.title": "На каком языке спрашивать?",
  "lang.live.sheet.lead": "Сменится со следующего вопроса. Записанное остаётся как есть.",
  "lang.live.textOnly": "вопросы будут текстом",
  "lang.live.saving": "Сохраняем…",
  "lang.live.saved": "Готово: со следующего вопроса — {lang}.",
  "lang.live.error": "Не получилось сменить язык. Попробуйте ещё раз.",
  "lang.site.button": "Язык сайта: {lang}",
  "lang.site.sheet.title": "Язык сайта",
  "lang.site.sheet.lead": "Меняется сразу на этом устройстве. На книгу и голос вопросов не влияет.",
  "lang.site.error": "Не получилось сменить язык. Попробуйте ещё раз.",
} as const;
