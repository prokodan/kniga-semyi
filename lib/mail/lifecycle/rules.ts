// S4 (#1167, флаг mail_lifecycle): письма владельцу книги по пути семьи — правила «кому, что и когда». Чистый модуль: без окружения,
// базы и server-only (тесты — на фактах о книге). Факты собирает хранилище (lib/db/sql/lifecycle.ts), задание — lib/mail/lifecycle/run.ts.
// Приватность №1: в фактах — только метки времени и да / нет; ни текстов рассказов, ни имён, ни адресов.
import type { MailTemplate } from "../port";

export const LIFECYCLE_TYPES = ["book_created", "first_chapter", "inactive", "roots_ready", "book_ready"] as const;
export type LifecycleType = (typeof LIFECYCLE_TYPES)[number];

/** Шаблон письма каждого типа (имена идут в mail_log.template и в события аналитики — короткие, латиницей). */
export const TEMPLATE_OF: Record<LifecycleType, MailTemplate> = {
  book_created: "lc_welcome",
  first_chapter: "lc_first_chapter",
  inactive: "lc_inactive",
  roots_ready: "lc_roots_ready",
  book_ready: "lc_book_ready",
};

/** Напоминания: от них можно отписаться одним касанием. Остальное — «вехи» книги (спасибо, готово), они отписки не имеют. */
export const REMINDER_TYPES: ReadonlySet<LifecycleType> = new Set<LifecycleType>(["inactive", "roots_ready"]);

const HOUR = 3600_000;
const DAY = 24 * HOUR;

/** Все пороги в одном месте — менять здесь (и в docs/MAIL.md §8). */
export const LIFECYCLE_LIMITS = {
  /** «Книга создана»: письмо уходит, если книга стала книгой аккаунта не раньше, чем столько назад (при включении флага старым книгам не пишем). */
  welcomeWithinMs: 48 * HOUR,
  /** «Первая глава готова» — не позже, чем через столько после готовности главы. */
  firstChapterWithinMs: 72 * HOUR,
  /** «Давно не записывали»: столько без новых рассказов после первого. */
  inactiveAfterMs: 7 * DAY,
  /** Не чаще раза в столько. */
  inactiveGapMs: 14 * DAY,
  /** Первое напоминание не уходит, если последний рассказ был раньше (давно заброшенные книги не будим массово). */
  inactiveFirstMaxAgeMs: 60 * DAY,
  /** Не больше стольких напоминаний «давно не записывали» на книгу (спам и репутация домена; решение S4, DECISIONS). */
  inactiveMaxTimes: 3,
  /** «Корни готовы»: выждать после стены оплаты (человек мог оплатить сразу), и не писать, если стена давно. */
  rootsDelayMs: 1 * HOUR,
  rootsWithinMs: 7 * DAY,
  /** «Книга собрана — PDF готов»: не позже, чем через столько после сборки. */
  bookReadyWithinMs: 7 * DAY,
  /** Напоминания — только днём по Алматы (UTC+5, без перехода на летнее время): с 9:00 до 21:00. */
  quietFromHourLocal: 21,
  quietToHourLocal: 9,
  localOffsetHours: 5,
} as const;

export interface SentMark {
  /** ISO */
  at: string;
  times: number;
}

/** Что известно о книге владельца (аккаунт + книга). Метки времени — ISO, null — этого не было. */
export interface BookFacts {
  accountId: string;
  familyId: string;
  /** Когда книга стала книгой этого аккаунта (family_members.created_at владельца) */
  ownedAt: string;
  /** Человек отписался от напоминаний */
  remindersOff: boolean;
  /** Первая готовая глава (любой раздел) */
  firstChapterAt: string | null;
  /** Готова глава «Корни» */
  rootsReadyAt: string | null;
  /** Стена оплаты достигнута (как веха paywall воронки бота) */
  wallAt: string | null;
  /** Оплачено (заказ с paid_at или демо-оплата) */
  paid: boolean;
  /** Последний рассказ (не пропущенный, не уточнение) */
  lastStoryAt: string | null;
  /** PDF книги собран */
  pdfReadyAt: string | null;
  /** Книга записана (веха book_recorded) */
  recorded: boolean;
  /** Уже отправленное: тип → когда и сколько раз */
  sent: Partial<Record<LifecycleType, SentMark>>;
}

const ms = (iso: string | null): number | null => {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : null;
};

/** Сейчас «тихие часы» (ночь по Алматы)? */
export function isQuietHour(nowMs: number): boolean {
  const h = (new Date(nowMs).getUTCHours() + LIFECYCLE_LIMITS.localOffsetHours) % 24;
  return h >= LIFECYCLE_LIMITS.quietFromHourLocal || h < LIFECYCLE_LIMITS.quietToHourLocal;
}

/** «Книга завершена»: PDF собран или книга записана — после этого напоминаний «пора записывать» нет. */
export const isFinished = (f: BookFacts): boolean => f.pdfReadyAt !== null || f.recorded;

/**
 * Какое письмо отправить сейчас по этой книге: не больше одного за запуск. Порядок — от более позднего этапа к раннему,
 * чтобы «Книга создана» не пришла после «Первой главы», а «Первая глава» — после стены оплаты.
 * Идемпотентность — отдельно (таблица mail_lifecycle, первичный ключ), здесь только «пора ли».
 */
export function dueType(f: BookFacts, nowMs: number): LifecycleType | null {
  const L = LIFECYCLE_LIMITS;
  const quiet = isQuietHour(nowMs);

  // 5. Книга собрана — PDF готов
  const pdf = ms(f.pdfReadyAt);
  if (pdf !== null && !f.sent.book_ready && nowMs - pdf <= L.bookReadyWithinMs) return "book_ready";

  // 4. Корни готовы — дальше по тарифу: стена достигнута, не оплачено, один раз
  const roots = ms(f.rootsReadyAt);
  const wall = ms(f.wallAt);
  if (!f.remindersOff && !f.paid && !isFinished(f) && roots !== null && wall !== null && !f.sent.roots_ready && !quiet) {
    const since = Math.max(roots, wall);
    if (nowMs - since >= L.rootsDelayMs && nowMs - since <= L.rootsWithinMs) return "roots_ready";
  }

  // 2. Первая глава готова: пока человек не дошёл до стены оплаты (дальше — письмо 4)
  const first = ms(f.firstChapterAt);
  if (first !== null && wall === null && !isFinished(f) && !f.sent.first_chapter && nowMs - first <= L.firstChapterWithinMs) return "first_chapter";

  // 1. Книга создана — что дальше: пока нет ни одной готовой главы
  const owned = ms(f.ownedAt);
  if (owned !== null && first === null && !isFinished(f) && !f.sent.book_created && nowMs - owned <= L.welcomeWithinMs) return "book_created";

  // 3. Давно не записывали: 7 дней без новых рассказов после первого; не чаще раза в 14 дней; не после завершения книги
  const last = ms(f.lastStoryAt);
  if (!f.remindersOff && !isFinished(f) && last !== null && !quiet) {
    const idle = nowMs - last;
    const prev = f.sent.inactive;
    if (idle >= L.inactiveAfterMs) {
      if (!prev) return idle <= L.inactiveFirstMaxAgeMs ? "inactive" : null;
      const prevAt = ms(prev.at);
      if (prev.times < L.inactiveMaxTimes && prevAt !== null && nowMs - prevAt >= L.inactiveGapMs) return "inactive";
    }
  }
  return null;
}
