// Л2f (#1177): статуси розділів і віха книги — українською, на «ви». Переклад ще не вичитав носій (#1176).
import type { bookStatus as RU } from "../ru/book-status";

export const bookStatus: Record<keyof typeof RU, string> = {
  "book.status.recorded": "записано",
  "book.status.skipped": "розповідач пропустив",
  "book.status.adding": "доповнюється ({told} із {total})",
  "book.status.notStarted": "ще не розпочато",
  "book.milestone.recorded": "Книгу записано",
  "book.milestone.adding": "Книгу записано · доповнюється",
  "book.summary.recorded": "{n} записано",
  "book.summary.skipped": "{n} пропущено",
  "book.summary.adding": "{n} доповнюється",
  "book.summary.line": "{chapters}: {parts}",
  "book.summary.chapters.one": "{n} розділ",
  "book.summary.chapters.few": "{n} розділи",
  "book.summary.chapters.many": "{n} розділів",
  "book.summary.chapters.other": "{n} розділу",
  "book.skippedButton.chapter": "Записати пропущений розділ",
  "book.skippedButton.questions": "Відповісти на пропущене",
};
