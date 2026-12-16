// Л2f (#1177): статусы глав и веха книги (lib/book/view/record-status.ts) — подписи, которые видит семья. Раньше были
// русскими строками в коде; теперь ключи словаря, язык берёт вызывающий (getT().locale). Формы числа — x.one/few/many/other.
export const bookStatus = {
  "book.status.recorded": "записано",
  "book.status.skipped": "пропущено рассказчиком",
  "book.status.adding": "дополняется ({told} из {total})",
  "book.status.notStarted": "ещё не начато",
  "book.milestone.recorded": "Книга записана",
  "book.milestone.adding": "Книга записана · дополняется",
  "book.summary.recorded": "{n} записано",
  "book.summary.skipped": "{n} пропущено",
  "book.summary.adding": "{n} дополняется",
  "book.summary.line": "{chapters}: {parts}",
  "book.summary.chapters.one": "{n} глава",
  "book.summary.chapters.few": "{n} главы",
  "book.summary.chapters.many": "{n} глав",
  "book.summary.chapters.other": "{n} главы",
  "book.skippedButton.chapter": "Записать пропущенную главу",
  "book.skippedButton.questions": "Ответить на пропущенное",
} as const;
