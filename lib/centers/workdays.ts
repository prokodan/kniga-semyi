// #1855: рабочие дни команды (пн–пт, Казахстан). Праздник, который выпал на выходной, переносится на ближайший рабочий день; Рождество
// 7 января и Курбан-айт не переносятся. Даты — Закон о праздниках с правками 2026 года (День Конституции — 15 марта, 30 августа рабочий).
// Правительство может перенести выходные отдельным решением, а Курбан-айт каждый год в другой день: такие дни — в EXTRA. Чистый модуль.

export const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** Месяц-день; переносятся с выходного */
const MOVED = ["01-01", "01-02", "03-08", "03-15", "03-21", "03-22", "03-23", "05-01", "05-07", "05-09", "07-06", "10-25", "12-16"];
/** Месяц-день; не переносятся */
const FIXED = ["01-07"];
/** YYYY-MM-DD: Курбан-айт и разовые решения. 2027 — 16 мая, воскресенье */
const EXTRA: readonly string[] = ["2027-05-16"];

const weekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());
const cache = new Map<string, ReadonlySet<string>>();

function holidaysOf(year: string): ReadonlySet<string> {
  const known = cache.get(year);
  if (known) return known;
  const days = new Set([...MOVED, ...FIXED].map((d) => `${year}-${d}`).concat(EXTRA.filter((d) => d.startsWith(year))));
  for (const d of MOVED) {
    let day = `${year}-${d}`;
    if (!weekend(day)) continue;
    while (weekend(day) || days.has(day)) day = addDays(day, 1);
    days.add(day);
  }
  cache.set(year, days);
  return days;
}

/** День — YYYY-MM-DD */
export const isWorkday = (day: string): boolean => !weekend(day) && !holidaysOf(day.slice(0, 4)).has(day);
