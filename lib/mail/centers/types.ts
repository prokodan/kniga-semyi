// Ц2: письма центров — общий вид текста. Чистый модуль: его берут файлы чатов (team, apply, books, handover, money, desk).
export type Six = { ru: string; en: string; kk: string; ko: string; uk: string; tr: string };

export interface CenterText {
  subject: Six;
  /** Что случилось: первый абзац */
  lead: Six;
  /** Что сделать и до какого дня */
  next: Six;
  /** Кто платит и что будет, если ничего не делать */
  note: Six;
  /** Надпись на кнопке; нажатие ведёт по url письма */
  button: Six;
}
