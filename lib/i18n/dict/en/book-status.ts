import type { bookStatus as RU } from "../ru/book-status";

export const bookStatus: Record<keyof typeof RU, string> = {
  "book.status.recorded": "recorded",
  "book.status.skipped": "skipped by the storyteller",
  "book.status.adding": "being added to ({told} of {total})",
  "book.status.notStarted": "not started yet",
  "book.milestone.recorded": "The book is recorded",
  "book.milestone.adding": "The book is recorded · still being added to",
  "book.summary.recorded": "{n} recorded",
  "book.summary.skipped": "{n} skipped",
  "book.summary.adding": "{n} being added to",
  "book.summary.line": "{chapters} — {parts}",
  "book.summary.chapters.one": "{n} chapter",
  "book.summary.chapters.few": "{n} chapters",
  "book.summary.chapters.many": "{n} chapters",
  "book.summary.chapters.other": "{n} chapters",
  "book.skippedButton.chapter": "Record the skipped chapter",
  "book.skippedButton.questions": "Answer what was skipped",
};
