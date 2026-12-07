// P1b: окна отчётов по Алматы (UTC+5 круглый год, без перевода часов). Чистые функции: начало суток / недели (пн) /
// месяца / квартала / года по Алматы как Date в UTC. Окно — полуоткрытое [from, to).

export const ALMATY_OFFSET_MS = 5 * 3_600_000;
const DAY = 86_400_000;

export type Window = { from: Date; to: Date };

/** «Местное» время Алматы как Date, у которого UTC-поля = поля Алматы. */
const local = (d: Date) => new Date(d.getTime() + ALMATY_OFFSET_MS);
const fromLocal = (y: number, m: number, day = 1) => new Date(Date.UTC(y, m, day) - ALMATY_OFFSET_MS);

/** 00:00 по Алматы того дня, в который попадает now, со сдвигом на daysAgo дней назад. */
export function dayStart(now: Date, daysAgo = 0): Date {
  const l = local(now);
  return new Date(fromLocal(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate()).getTime() - daysAgo * DAY);
}

/** Понедельник 00:00 по Алматы текущей недели (weeksAgo — назад). */
export function weekStart(now: Date, weeksAgo = 0): Date {
  const d = dayStart(now);
  const dow = (local(d).getUTCDay() + 6) % 7; // пн = 0
  return new Date(d.getTime() - (dow + 7 * weeksAgo) * DAY);
}

export function monthStart(now: Date, monthsAgo = 0): Date {
  const l = local(now);
  return fromLocal(l.getUTCFullYear(), l.getUTCMonth() - monthsAgo);
}

export function quarterStart(now: Date): Date {
  const l = local(now);
  return fromLocal(l.getUTCFullYear(), Math.floor(l.getUTCMonth() / 3) * 3);
}

export function yearStart(now: Date): Date {
  return fromLocal(local(now).getUTCFullYear(), 0);
}

/** Сегодня с 00:00 Алматы до сейчас (to = завтра 00:00: всё, что уже есть). */
export const today = (now: Date): Window => ({ from: dayStart(now), to: dayStart(now, -1) });
/** Вчера — полные сутки по Алматы. */
export const yesterday = (now: Date): Window => ({ from: dayStart(now, 1), to: dayStart(now) });
/** Последние n полных суток (без сегодняшних): [сегодня − n, сегодня). */
export const lastDays = (now: Date, n: number): Window => ({ from: dayStart(now, n), to: dayStart(now) });
/** Прошлая полная неделя пн–вс (weeksAgo = 1) или раньше. */
export const fullWeek = (now: Date, weeksAgo = 1): Window => ({ from: weekStart(now, weeksAgo), to: weekStart(now, weeksAgo - 1) });

export type UnitPeriod = "day" | "week" | "month" | "quarter" | "year";
export const UNIT_PERIODS: readonly UnitPeriod[] = ["day", "week", "month", "quarter", "year"];

const UNIT_ALIASES: Record<string, UnitPeriod> = {
  day: "day", d: "day", день: "day", сегодня: "day",
  week: "week", w: "week", неделя: "week",
  month: "month", m: "month", месяц: "month",
  quarter: "quarter", q: "quarter", квартал: "quarter",
  year: "year", y: "year", год: "year",
};

/** Аргумент /unit: «week», «квартал», пусто → месяц. Непонятное — null. */
export function parseUnitPeriod(arg: string | undefined): UnitPeriod | null {
  const a = (arg ?? "").trim().toLowerCase();
  if (!a) return "month";
  return UNIT_ALIASES[a] ?? null;
}

export type Bucket = Window & { label: string };

const pad = (n: number) => String(n).padStart(2, "0");
/** «07.12» по Алматы. */
export const dm = (d: Date) => `${pad(local(d).getUTCDate())}.${pad(local(d).getUTCMonth() + 1)}`;
const MONTHS = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

/**
 * Период /unit — текущий календарный по Алматы до сейчас, с разбивкой: день — без разбивки, неделя — по дням,
 * месяц — по неделям (пн–вс, обрезанным месяцем), квартал и год — по месяцам.
 */
export function unitWindow(period: UnitPeriod, now: Date): { window: Window; buckets: Bucket[] } {
  const to = dayStart(now, -1);
  const from = { day: dayStart(now), week: weekStart(now), month: monthStart(now), quarter: quarterStart(now), year: yearStart(now) }[period];
  const buckets: Bucket[] = [];
  if (period === "week") {
    for (let t = from.getTime(); t < to.getTime(); t += DAY) buckets.push({ from: new Date(t), to: new Date(t + DAY), label: dm(new Date(t)) });
  } else if (period === "month") {
    let s = from;
    while (s < to) {
      const e = new Date(Math.min(weekStart(new Date(s.getTime() + 7 * DAY)).getTime(), to.getTime()));
      const last = new Date(e.getTime() - DAY);
      buckets.push({ from: s, to: e, label: dm(s) === dm(last) ? dm(s) : `${dm(s)}–${dm(last)}` });
      s = e;
    }
  } else if (period === "quarter" || period === "year") {
    let s = from;
    while (s < to) {
      const l = local(s);
      const e = new Date(Math.min(fromLocal(l.getUTCFullYear(), l.getUTCMonth() + 1).getTime(), to.getTime()));
      buckets.push({ from: s, to: e, label: MONTHS[l.getUTCMonth()]! });
      s = e;
    }
  }
  return { window: { from, to }, buckets };
}
