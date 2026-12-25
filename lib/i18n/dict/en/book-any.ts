// Л2c (#1336): book in any language — interface labels around a chapter. Written by Claude, not yet reviewed by a native speaker.
import type { bookAny as RU } from "../ru/book-any";

export const bookAny: Record<keyof typeof RU, string> = {
  "bookAny.chapterN": "Chapter {n}",
  "bookAny.section": "Book section",
  "bookAny.byStories": "We are still checking the full chapter in “{lang}” — the text in this language is in every story of the chapter below.",
  "bookAny.check": "Your edit is saved — please check it: the story changed in this place.",
  "bookAny.edit.title": "Edit the chapter",
  "bookAny.edit.lead": "Found a mistake? Fix the paragraph — your edit stays even when the chapter is rebuilt.",
  "bookAny.edit.button": "Edit",
  "bookAny.edit.save": "Save",
  "bookAny.edit.cancel": "Cancel",
  "bookAny.edit.mine": "your edit",
  "bookAny.edit.saved": "Your edit is saved — please check it",
  "bookAny.edit.empty": "An empty paragraph brings back the book's text — that's fine too.",
  "bookAny.edit.error.forbidden": "The storyteller and co-authors can edit the book.",
  "bookAny.edit.error.bad": "The paragraph is too long — please split it in two.",
  "bookAny.edit.tooLong": "Too long: up to {max} characters, now {n}. Shorten it or split it into two paragraphs.",
  "bookAny.edit.error.missing": "The chapter in this language has changed — please refresh the page.",
  "bookAny.edit.error.error": "We couldn't save it — please try again.",
  "bookAny.sheet.title": "A book for the grandchildren",
  "bookAny.sheet.lead": "First tap — the book's main language (1), second tap — the second language (2). Tap again to remove.",
  "bookAny.sheet.one": "One language only is fine too. Another language later — {price}",
  "bookAny.sheet.preview": "This is how a chapter will look",
  "bookAny.sheet.main": "main",
  "bookAny.sheet.second": "second",
  "bookAny.sheet.none": "Choose at least one language",
};
