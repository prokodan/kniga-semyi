// Р5а (docs/v3/ROD.md §8.4): пределы Рода — одно место. Меняются переменными без миграции; ошибка в переменной — значение по умолчанию.
import { env } from "@/lib/env";

const DEFAULTS = { ROD_MAX_FAMILIES: 12, ROD_MAX_BOOKS: 36, ROD_VIEW_MAX_PEOPLE: 600, ROD_TOTAL_MAX_PEOPLE: 4000 } as const;

export interface RodLimits {
  /** Семей (владельцев) в Роде */
  families: number;
  /** Книг в Роде */
  books: number;
  /** Людей в одном собранном показе — дальше ветви сворачиваются (Р5б) */
  viewPeople: number;
  /** Людей в Роде всего — выше новые книги не принимаем */
  totalPeople: number;
}

export function rodLimits(): RodLimits {
  const num = (name: keyof typeof DEFAULTS): number => {
    const raw = env.rodLimit(name);
    return raw && /^[1-9]\d{0,5}$/.test(raw) ? Number(raw) : DEFAULTS[name];
  };
  return { families: num("ROD_MAX_FAMILIES"), books: num("ROD_MAX_BOOKS"), viewPeople: num("ROD_VIEW_MAX_PEOPLE"), totalPeople: num("ROD_TOTAL_MAX_PEOPLE") };
}

const DAY = 86_400_000;
/** Ссылка-приглашение живёт 14 дней (§8.1); запрос без ответа гаснет через 14 дней (§8.3). */
export const INVITE_MS = 14 * DAY;
export const REQUEST_MS = 14 * DAY;
/** Напоминания пригласившему (§8.3) — шлёт Р5д. */
export const REMIND_HOURS = [24, 72] as const;

/** «Уберите меня» (§10.5). perBookDay — просьб о людях одной книги за сутки, от всех семей вместе (решение Данила, #1798). У владельца неделя, напоминание на пятый день; ответ просившему — 30 дней, пока юрист не назвал другой срок. */
export const PERSON_REQUEST = { ownerMs: 7 * DAY, remindMs: 5 * DAY, answerMs: 30 * DAY, perBookDay: 3 } as const;
