import type { langLive as RU } from "../ru/lang-live";

export const langLive: Record<keyof typeof RU, string> = {
  "lang.live.chip": "Questions: {lang}",
  "lang.live.chipAria": "Change the language of the questions. Now: {lang}",
  "lang.live.name.ru": "Russian",
  "lang.live.name.kk": "Kazakh",
  "lang.live.name.en": "English",
  "lang.live.name.uk": "Ukrainian",
  "lang.live.sheet.title": "Which language should we ask in?",
  "lang.live.sheet.lead": "It changes from the next question. What is already recorded stays as it is.",
  "lang.live.textOnly": "questions will be text only",
  "lang.live.saving": "Saving…",
  "lang.live.saved": "Done: from the next question — {lang}.",
  "lang.live.error": "We couldn't change the language. Please try again.",
  "lang.site.button": "Site language: {lang}",
  "lang.site.sheet.title": "Site language",
  "lang.site.sheet.lead": "It changes right away on this device. It doesn't affect the book or the voice of the questions.",
  "lang.site.error": "We couldn't change the language. Please try again.",
};
