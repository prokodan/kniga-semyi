// ТР1 PR 2 (#1528): турецкий — перевод по ключам ru (тёплый тон, на «Siz»; бренд — «Aile Kitabı»). Не вычитан носителем.
import type { bookStatus as RU } from "../ru/book-status";

export const bookStatus: Record<keyof typeof RU, string> = {
  "book.status.recorded": "kaydedildi",
  "book.status.skipped": "anlatıcı atladı",
  "book.status.adding": "tamamlanıyor ({told} / {total})",
  "book.status.notStarted": "henüz başlanmadı",
  "book.milestone.recorded": "Kitap kaydedildi",
  "book.milestone.adding": "Kitap kaydedildi · tamamlanıyor",
  "book.summary.recorded": "{n} kaydedildi",
  "book.summary.skipped": "{n} atlandı",
  "book.summary.adding": "{n} tamamlanıyor",
  "book.summary.line": "{chapters}: {parts}",
  "book.summary.chapters.one": "{n} bölüm",
  "book.summary.chapters.few": "{n} bölüm",
  "book.summary.chapters.many": "{n} bölüm",
  "book.summary.chapters.other": "{n} bölüm",
  "book.skippedButton.chapter": "Atlanan bölümü kaydedin",
  "book.skippedButton.questions": "Atlanan soruları yanıtlayın",
};
