// П0 (docs/v3/PRINT.md §6): переходы заказа печати — одна таблица на кабинет типографии, админку и задания. Чистый модуль. Записывает
// переход хранилище (lib/db/print/orders, move): сравнение по rev и ключ повтора — два нажатия сразу дают одно действие.
import { isWorkday } from "@/lib/centers/workdays";
import type { PrintOrderStatus, PrintSide } from "./types";

export const PRINT_MOVES = [
  "assign", // отдать партнёру: сразу после оплаты или из очереди
  "take", // печатаем сами, без партнёра
  "handover", // передать другому партнёру до печати
  "accept", // партнёр принял
  "decline", // партнёр отказался
  "file_ok", // файл проверен
  "file_problem", // с файлом что-то не так
  "file_fixed", // новый файл готов — партнёр проверяет заново
  "start_print", // в печати: дальше отмены и возврата нет
  "ready",
  "send", // отправлен: трек-номер
  "deliver",
  "defect", // брак
  "reprint", // перепечатываем: семья второй раз не платит
  "cancel", // отменён до печати
] as const;
export type PrintMove = (typeof PRINT_MOVES)[number];

export interface MoveRule {
  from: readonly PrintOrderStatus[];
  to: PrintOrderStatus;
  /** Команда («us») может сделать и шаг партнёра: он позвонил, кабинет не открылся */
  by: readonly PrintSide[];
  /** Причина обязательна */
  reason?: true;
}

const BEFORE_PRINT = ["new", "accepted", "file_ok", "file_problem"] as const satisfies readonly PrintOrderStatus[];

export const MOVES: Readonly<Record<PrintMove, MoveRule>> = {
  assign: { from: ["paid", "declined"], to: "new", by: ["us", "system"] },
  take: { from: ["paid", "declined"], to: "accepted", by: ["us"] },
  handover: { from: BEFORE_PRINT, to: "new", by: ["us"], reason: true },
  accept: { from: ["new"], to: "accepted", by: ["partner", "us"] },
  decline: { from: ["new", "accepted"], to: "declined", by: ["partner", "us"], reason: true },
  file_ok: { from: ["accepted", "file_problem"], to: "file_ok", by: ["partner", "us"] },
  file_problem: { from: ["accepted", "file_ok"], to: "file_problem", by: ["partner", "us"], reason: true },
  file_fixed: { from: ["file_problem"], to: "accepted", by: ["us", "system"] },
  start_print: { from: ["file_ok"], to: "printing", by: ["partner", "us"] },
  ready: { from: ["printing"], to: "ready", by: ["partner", "us"] },
  send: { from: ["ready"], to: "sent", by: ["partner", "us"] },
  deliver: { from: ["sent"], to: "delivered", by: ["partner", "us", "system"] },
  defect: { from: ["printing", "ready", "sent", "delivered"], to: "defect", by: ["partner", "us"], reason: true },
  reprint: { from: ["defect"], to: "printing", by: ["partner", "us"] },
  cancel: { from: ["paid", ...BEFORE_PRINT, "declined"], to: "cancelled", by: ["us", "system"], reason: true },
};

/** Партнёр отмечает брак, пока книга у него; пришла семье с браком — решаем мы. */
const PARTNER_DEFECT: readonly PrintOrderStatus[] = ["printing", "ready"];

export function canMove(move: PrintMove, from: PrintOrderStatus, side: PrintSide): boolean {
  const rule = MOVES[move];
  if (!rule.from.includes(from) || !rule.by.includes(side)) return false;
  return !(move === "defect" && side === "partner" && !PARTNER_DEFECT.includes(from));
}

/** Что можно нажать сейчас — в порядке таблицы. */
export const movesFor = (from: PrintOrderStatus, side: PrintSide): PrintMove[] => PRINT_MOVES.filter((m) => canMove(m, from, side));

/** Одна главная кнопка следующего шага у партнёра; null — ждём не его. */
export const NEXT_STEP: Readonly<Partial<Record<PrintOrderStatus, PrintMove>>> = {
  new: "accept",
  accepted: "file_ok",
  file_ok: "start_print",
  printing: "ready",
  ready: "send",
  sent: "deliver",
  defect: "reprint",
};

/** Возврат денег за печать и отмена — только до печати (совпадает с orders.print_stage = null). */
export const cancellable = (s: PrintOrderStatus): boolean => MOVES.cancel.from.includes(s);

/**
 * orders.print_stage, который ставит переход: «В печати» — sent_to_print (возврат и удаление книги закрыты), «Отправлен» — shipped.
 * Назад не возвращается никогда: брак и перепечатка его не трогают.
 */
export const stageOf = (m: PrintMove): "sent_to_print" | "shipped" | null => (m === "start_print" ? "sent_to_print" : m === "send" ? "shipped" : null);

/** Вкладки очереди (кабинет и админка). */
export const PRINT_TABS = {
  new: ["paid", "new"],
  work: ["accepted", "file_ok", "printing"],
  ready: ["ready"],
  sent: ["sent", "delivered"],
  problems: ["file_problem", "declined", "defect"],
} as const satisfies Record<string, readonly PrintOrderStatus[]>;
export type PrintTab = keyof typeof PRINT_TABS;

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Алматы: UTC+5 круглый год */
const ZONE = 5 * HOUR;
const dayOf = (ms: number): string => new Date(ms + ZONE).toISOString().slice(0, 10);
const nextMidnight = (ms: number): number => (Math.floor((ms + ZONE) / DAY) + 1) * DAY - ZONE;

/**
 * Момент через hours рабочих часов: часы идут круглые сутки, но только в рабочие дни. Партнёр принимает за 24 рабочих часа: заказ в
 * пятницу в 15:00 — срок в понедельник в 15:00.
 */
export function addWorkHours(from: Date, hours: number): Date {
  let at = from.getTime();
  let left = hours * HOUR;
  for (let i = 0; i < 800; i++) {
    const end = nextMidnight(at);
    if (isWorkday(dayOf(at))) {
      if (left <= end - at) return new Date(at + left);
      left -= end - at;
    }
    at = end;
  }
  return new Date(at);
}

/** Срок «N рабочих дней»: день принятия не считаем, конец последнего дня. */
export function dueAt(accepted: Date, leadDays: number): Date {
  let at = nextMidnight(accepted.getTime());
  for (let i = 0, left = leadDays; i < 800; i++) {
    if (isWorkday(dayOf(at)) && --left <= 0) return new Date(at + DAY - 1000);
    at += DAY;
  }
  return new Date(at);
}

/** Сроки предупреждений (задание — П7). */
export const PRINT_TERMS = { acceptWorkHours: 24, trackingDays: 2, fileKeepDays: 14 } as const;
