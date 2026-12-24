// Ц1 (docs/v3/CENTERS.md §17): сроки и пределы центров. Одно место — «откатить» решение РД-NN значит поправить строку здесь.
// Чистый модуль без окружения.

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export const CENTER = {
  /** Приглашение сотрудника — 7 дней */
  inviteMs: 7 * DAY,
  /** Код подключения планшета — 10 минут */
  tabletCodeMs: 10 * MIN,
  /** Код волонтёра: 4 цифры; после стольких ошибок подряд — пауза */
  volunteerCodeLength: 4,
  badCodes: 5,
  badCodesPauseMs: 15 * MIN,
  /** Планшет давно не выходил на связь */
  tabletSilentMs: 24 * HOUR,
  /** Рабочий день закрывается ночью в это время по часам центра; идущую запись не обрываем (РД-13) */
  dayEndHour: 3,
  /** РД-03: открытый экран перечитывает согласия; без сети дольше — заставка без книг */
  showAliveMs: 20_000,
  showOfflineMs: MIN,
  /** Просьба о доступе — не чаще раза в столько дней на книгу */
  askAgainDays: 30,
  /** РД-06: сроки передачи книги семье */
  handover: { tabletMs: 15 * MIN, cardMs: 60 * DAY, linkMs: 14 * DAY, remindDays: 7, endDays: 30 },
  /** РД-01: старейшина не пришёл; контакт получателя подарка; имя выключенного волонтёра */
  elderDays: 90,
  recipientDays: 90,
  volunteerNameDays: 365,
  /** РД-08: уход центра и срок «передумать» */
  leavingDays: 90,
  leavingUndoDays: 30,
  /** РД-10: нет первой главы — освободить книгу киоска / отозвать начатый подарок */
  releaseKioskDays: 30,
  releaseGiftDays: 90,
  /** Админский режим сотрудника команды — 60 минут */
  supportMs: HOUR,
  /** Осталось книг — плашка и письмо руководителям */
  lowBalance: 3,
  /** АКНЦ при переходе на баланс получает столько книг (А2, §18) */
  startBooks: 10,
  /** Состав книги центра (§9) */
  bookSku: "book.standard",
} as const;

/** Версия вопросов о показе (org_show_consents.text_version): меняем текст вопросов — меняем версию. */
export const SHOW_TEXT_VERSION = "v1";
