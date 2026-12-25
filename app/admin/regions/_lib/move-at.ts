// Ф5 (#1717): день и час переезда из поля формы. Поле без пояса, админ вводит время Алматы (UTC+5, без перевода часов).
const DAY = 24 * 3_600_000;

/** «2027-02-10T21:00» → ISO; не дата, раньше чем через сутки (семья не успеет прочитать) или позже месяца — null. */
export function moveAt(local: string, now: number): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const t = Date.parse(`${local}:00+05:00`);
  return Number.isFinite(t) && t >= now + DAY && t <= now + 31 * DAY ? new Date(t).toISOString() : null;
}
