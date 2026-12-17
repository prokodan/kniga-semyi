// Л2f (#1177): тарау күйлері мен кітап белесі — қазақша, «Сіз» нысаны. Аударманы ана тілінде сөйлейтін адам әлі тексерген жоқ (#1176).
import type { bookStatus as RU } from "../ru/book-status";

export const bookStatus: Record<keyof typeof RU, string> = {
  "book.status.recorded": "жазылды",
  "book.status.skipped": "әңгімелеуші өткізіп жіберді",
  "book.status.adding": "толықтырылуда ({total} сұрақтың {told}-і)",
  "book.status.notStarted": "әлі басталған жоқ",
  "book.milestone.recorded": "Кітап жазылды",
  "book.milestone.adding": "Кітап жазылды · толықтырылуда",
  "book.summary.recorded": "{n} жазылды",
  "book.summary.skipped": "{n} өткізілді",
  "book.summary.adding": "{n} толықтырылуда",
  "book.summary.line": "{chapters}: {parts}",
  "book.summary.chapters.one": "{n} тарау",
  "book.summary.chapters.few": "{n} тарау",
  "book.summary.chapters.many": "{n} тарау",
  "book.summary.chapters.other": "{n} тарау",
  "book.skippedButton.chapter": "Өткізілген тарауды жазу",
  "book.skippedButton.questions": "Өткізілген сұрақтарға жауап беру",
};
