// S1в (#978): подписи «Моих сессий» — чистые функции (тест — sessions.test.ts). Как человек видит устройство:
// «iPhone · Safari — вошли 3 декабря, были сегодня». Полного User-Agent и IP в базе нет — только короткая метка и даты.
// Даты — по Алматы (аудитория сервиса — Казахстан; тот же пояс, что у остальных экранов кабинета).

const TZ = "Asia/Almaty";

const dayKey = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d); // 2026-12-10
const dayLabel = (d: Date) => new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, day: "numeric", month: "long" }).format(d); // 3 декабря

/** «сегодня» / «вчера» / «3 декабря»; для другого года — с годом. */
export function whenRu(iso: string, now: Date): string {
  const d = new Date(iso);
  const today = dayKey(now);
  if (dayKey(d) === today) return "сегодня";
  if (dayKey(d) === dayKey(new Date(now.getTime() - 24 * 3600_000))) return "вчера";
  return d.getUTCFullYear() === now.getUTCFullYear() ? dayLabel(d) : `${dayLabel(d)} ${d.getUTCFullYear()}`;
}

export interface SessionView {
  id: string;
  device: string | null;
  createdAt: string;
  lastSeenAt: string | null;
  current: boolean;
}

/** Название устройства: метка или нейтральное «Устройство». */
export const deviceRu = (device: string | null): string => device?.trim() || "Устройство";

/** «вошли 3 декабря, были сегодня» (если заходили позже входа — иначе только «вошли …»). */
export function sessionLine(s: Pick<SessionView, "createdAt" | "lastSeenAt">, now: Date): string {
  const joined = `вошли ${whenRu(s.createdAt, now)}`;
  if (!s.lastSeenAt) return joined;
  const last = whenRu(s.lastSeenAt, now);
  return last === whenRu(s.createdAt, now) ? joined : `${joined}, были ${last}`;
}
